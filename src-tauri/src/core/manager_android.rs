use std::collections::HashSet;
use std::fmt;
use std::path::PathBuf;
use std::sync::{
    Arc,
    atomic::{AtomicBool, AtomicU64, Ordering},
};
use std::time::Instant;

use anyhow::{Context as _, Result};
use arc_swap::ArcSwapOption;
use clash_verge_draft::DraftTransaction;
use clash_verge_logging::{Type, logging};
use parking_lot::Mutex;
use tauri_plugin_android_vpn::{AndroidVpnExt as _, StartVpnRequest};
use tristr::alias::String;

use crate::config::{Config, IProfiles, runtime::IRuntime};
use crate::constants::files;
use crate::core::handle::Handle;
use crate::core::notify::NoticeStatus;
use crate::core::runstate::RUN_STATE;
use crate::core::validate::{CoreConfigValidator, ValidationOutcome};
use crate::singleton;
use crate::utils::{dirs, help};

#[derive(Clone, Copy, Debug, serde::Serialize, PartialEq, Eq, specta::Type)]
pub enum RunningMode {
    Service,
    Sidecar,
    NotRunning,
}

impl fmt::Display for RunningMode {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Service => write!(f, "Service"),
            Self::Sidecar => write!(f, "Sidecar"),
            Self::NotRunning => write!(f, "NotRunning"),
        }
    }
}

#[derive(Clone, Debug, serde::Serialize, PartialEq, Eq, specta::Type)]
#[serde(tag = "kind", content = "detail", rename_all = "camelCase")]
pub enum CoreFailure {
    StartFailed(std::string::String),
    ServiceCoreStopped(std::string::String),
}

#[derive(Clone, Debug, PartialEq, Eq)]
struct AndroidVpnSignature {
    enable_tun: bool,
    allowed_apps: Vec<std::string::String>,
    ipv6: bool,
}

pub(crate) struct ConfigUpdateGuard<'a>(&'a CoreManager);

impl Drop for ConfigUpdateGuard<'_> {
    fn drop(&mut self) {
        self.0.finish_config_update();
    }
}

#[derive(Debug)]
pub struct CoreManager {
    last_update: ArcSwapOption<Instant>,
    config_update_in_progress: AtomicBool,
    core_readiness_state: AtomicU64,
    startup_error: Mutex<Option<CoreFailure>>,
    active_signature: Mutex<Option<AndroidVpnSignature>>,
    clash_logs: Mutex<Vec<std::string::String>>,
    pub(crate) lifecycle_lock: tokio::sync::Mutex<()>,
}

impl Default for CoreManager {
    fn default() -> Self {
        Self {
            last_update: ArcSwapOption::new(None),
            config_update_in_progress: AtomicBool::new(false),
            core_readiness_state: AtomicU64::new(0),
            startup_error: Mutex::new(None),
            active_signature: Mutex::new(None),
            clash_logs: Mutex::new(Vec::new()),
            lifecycle_lock: tokio::sync::Mutex::new(()),
        }
    }
}

singleton!(CoreManager, INSTANCE);

impl CoreManager {
    fn new() -> Self {
        Self::default()
    }

    pub fn get_running_mode(&self) -> Arc<RunningMode> {
        RUN_STATE.mode_arc()
    }

    pub(crate) fn record_startup_error(&self, failure: CoreFailure) {
        let mut startup_error = self.startup_error.lock();
        if matches!(*self.get_running_mode(), RunningMode::NotRunning) {
            *startup_error = Some(failure);
        }
    }

    pub(crate) fn get_startup_error(&self) -> Option<CoreFailure> {
        self.startup_error.lock().clone()
    }

    pub fn get_last_update(&self) -> Option<Arc<Instant>> {
        self.last_update.load_full()
    }

    pub fn set_last_update(&self, time: Instant) {
        self.last_update.store(Some(Arc::new(time)));
    }

    pub fn core_started(&self, mode: RunningMode) {
        RUN_STATE.core_started(mode);
        *self.startup_error.lock() = None;
    }

    pub fn core_stopped(&self) {
        self.invalidate_core_readiness();
        *self.active_signature.lock() = None;
        RUN_STATE.core_stopped();
    }

    pub fn core_starting(&self) {
        RUN_STATE.core_starting();
    }

    pub fn core_start_settled(&self) {
        RUN_STATE.core_start_settled();
    }

    pub(crate) fn current_core_readiness_generation(&self) -> Option<u64> {
        let val = self.core_readiness_state.load(Ordering::Acquire);
        (val & 1 != 0).then_some(val)
    }

    pub(crate) fn invalidate_core_readiness(&self) {
        let prev = self.core_readiness_state.load(Ordering::Acquire);
        self.core_readiness_state
            .store(prev.wrapping_add(2) & !1, Ordering::Release);
    }

    fn mark_core_ready(&self) -> u64 {
        let prev = self.core_readiness_state.load(Ordering::Acquire);
        let next = (prev.wrapping_add(2) & !1) | 1;
        self.core_readiness_state.store(next, Ordering::Release);
        next
    }

    pub(crate) fn try_start_config_update(&self) -> bool {
        self.config_update_in_progress
            .compare_exchange(false, true, Ordering::AcqRel, Ordering::Acquire)
            .is_ok()
    }

    pub(crate) fn finish_config_update(&self) {
        self.config_update_in_progress.store(false, Ordering::Release);
    }

    pub(crate) fn claim_config_update(
        &self,
        _config_write: &tokio::sync::MutexGuard<'_, ()>,
    ) -> Result<ConfigUpdateGuard<'_>> {
        if !self.try_start_config_update() {
            anyhow::bail!("configuration update is already running");
        }
        Ok(ConfigUpdateGuard(self))
    }

    pub async fn init(&self) -> Result<bool> {
        logging!(debug, Type::Core, "Initializing Android CoreManager");
        self.start_core().await?;
        Ok(true)
    }

    async fn build_runtime_file(&self) -> Result<PathBuf> {
        Config::generate().await?;
        let yaml = Config::runtime_config_yaml().await?;
        Config::write_runtime_file(&yaml).await
    }

    async fn current_vpn_signature() -> AndroidVpnSignature {
        let verge = Config::verge().await.latest_arc();
        let clash = Config::clash().await.latest_arc();

        let enable_tun = verge.enable_tun_mode.unwrap_or(false);
        let ipv6 = clash.0.get("ipv6").and_then(|v| v.as_bool()).unwrap_or(true);
        let allowed_apps = verge
            .app_proxy_apps
            .as_ref()
            .map(|apps| {
                apps.iter()
                    .filter(|app| app.enabled)
                    .filter_map(|app| {
                        let pkg = app.path.as_str().trim();
                        if !pkg.is_empty() {
                            Some(pkg.to_owned())
                        } else {
                            let proc_name = app.process.as_str().trim();
                            (!proc_name.is_empty()).then(|| proc_name.to_owned())
                        }
                    })
                    .collect()
            })
            .unwrap_or_default();

        AndroidVpnSignature {
            enable_tun,
            allowed_apps,
            ipv6,
        }
    }

    async fn start_core_with_config_path(&self, config_path: PathBuf) -> Result<()> {
        self.core_starting();
        let home_dir = dirs::app_home_dir()?;
        let sig = Self::current_vpn_signature().await;

        let req = StartVpnRequest {
            home_dir: home_dir.to_string_lossy().into_owned(),
            config_path: config_path.to_string_lossy().into_owned(),
            allowed_apps: sig.allowed_apps.clone(),
            disallowed_apps: Vec::new(),
            enable_tun: sig.enable_tun,
            ipv6: sig.ipv6,
        };

        let app_handle = Handle::app_handle().clone();
        let result = tokio::task::spawn_blocking(move || app_handle.android_vpn().start_vpn(req))
            .await
            .context("Android VPN start task failed")?;

        match result {
            Ok(status) if status.running => {
                *self.active_signature.lock() = Some(sig);
                self.core_started(RunningMode::Sidecar);
                self.mark_core_ready();
                self.set_last_update(Instant::now());
                Handle::refresh_clash();
                Ok(())
            }
            Ok(status) => {
                let detail = status
                    .error
                    .unwrap_or_else(|| "Mihomo core did not reach running state".to_owned());
                self.record_startup_error(CoreFailure::StartFailed(detail.clone()));
                self.core_start_settled();
                Err(anyhow::anyhow!(detail))
            }
            Err(err) => {
                let detail = err.to_string();
                self.record_startup_error(CoreFailure::StartFailed(detail.clone()));
                self.core_start_settled();
                Err(anyhow::anyhow!(detail))
            }
        }
    }

    async fn start_core_inner(&self) -> Result<()> {
        let config_path = self.build_runtime_file().await?;
        self.start_core_with_config_path(config_path).await
    }

    pub async fn start_core(&self) -> Result<()> {
        let _lifecycle = self.lifecycle_lock.lock().await;
        self.start_core_inner().await
    }

    pub(crate) async fn start_core_during_config_update(&self) -> Result<()> {
        self.start_core().await
    }

    pub async fn stop_core(&self) -> Result<()> {
        let _lifecycle = self.lifecycle_lock.lock().await;
        self.controlled_stop_core_inner().await
    }

    pub(crate) async fn controlled_stop_core_inner(&self) -> Result<()> {
        let app_handle = Handle::app_handle().clone();
        let _ = tokio::task::spawn_blocking(move || app_handle.android_vpn().stop_vpn()).await;
        self.core_stopped();
        Ok(())
    }

    pub async fn restart_core(&self) -> Result<()> {
        let _lifecycle = self.lifecycle_lock.lock().await;
        self.start_core_inner().await
    }

    pub(crate) async fn restart_core_during_config_update(&self) -> Result<()> {
        self.restart_core().await
    }

    pub async fn continue_with_sidecar(&self, _service_rejection: Option<&str>) -> Result<()> {
        self.start_core().await
    }

    pub async fn uninstall_service_and_start_sidecar(&self) -> Result<()> {
        self.start_core().await
    }

    #[allow(clippy::unused_async)]
    pub(crate) async fn apply_proxy_after_start(&self) -> Result<()> {
        Ok(())
    }

    #[allow(clippy::unused_async)]
    pub async fn change_core(&self, _clash_core: &String) -> Result<()> {
        self.restart_core().await
    }

    pub(crate) async fn update_config_in_patch(&self, _update: &ConfigUpdateGuard<'_>) -> Result<()> {
        Config::generate().await?;
        let outcome = self.validate_and_apply_draft().await?;
        if outcome.is_valid() {
            Ok(())
        } else {
            Err(anyhow::anyhow!("{outcome}"))
        }
    }

    async fn apply_runtime_path(&self, config_path: PathBuf) -> Result<()> {
        let new_sig = Self::current_vpn_signature().await;
        let needs_restart = {
            let active = self.active_signature.lock();
            match active.as_ref() {
                Some(prev) => prev != &new_sig,
                None => true,
            }
        };

        if needs_restart || matches!(*self.get_running_mode(), RunningMode::NotRunning) {
            let _lifecycle = self.lifecycle_lock.lock().await;
            return self.start_core_with_config_path(config_path).await;
        }

        let app_handle = Handle::app_handle().clone();
        let path_str = config_path.to_string_lossy().into_owned();
        let status = tokio::task::spawn_blocking(move || app_handle.android_vpn().reload_vpn(path_str))
            .await
            .context("Android VPN reload task failed")?
            .map_err(|err| anyhow::anyhow!(err.to_string()))?;

        if !status.running {
            let _lifecycle = self.lifecycle_lock.lock().await;
            return self.start_core_with_config_path(config_path).await;
        }
        self.set_last_update(Instant::now());
        Handle::refresh_clash();
        Ok(())
    }

    async fn validate_and_apply_draft(&self) -> Result<ValidationOutcome> {
        let yaml = Config::runtime_config_yaml().await?;
        let outcome = CoreConfigValidator::global()
            .validate_config_outcome_with(&yaml)
            .await?;
        if !outcome.is_valid() {
            return Ok(outcome);
        }
        let run_path = Config::write_runtime_file(&yaml).await?;
        self.apply_runtime_path(run_path).await?;
        Ok(ValidationOutcome::Valid)
    }

    pub async fn use_default_config(&self, status: NoticeStatus, message: &str) -> Result<()> {
        logging!(warn, Type::Config, "Using default config on Android: {message}");
        let runtime_path = dirs::app_home_dir()?.join(files::RUNTIME_CONFIG);
        let clash_config = &Config::clash().await.latest_arc().0;

        Config::runtime().await.edit_draft(|d| {
            *d = IRuntime {
                config: Some(clash_config.to_owned()),
                dns_override: None,
                exists_keys: HashSet::new(),
                chain_logs: Default::default(),
            };
        });

        help::save_yaml(&runtime_path, &clash_config, Some("# Clash Verge Runtime")).await?;
        Handle::notice(status, message);
        self.apply_runtime_path(runtime_path).await
    }

    pub async fn update_config_forced(&self) -> Result<ValidationOutcome> {
        self.update_config_with_force(true).await
    }

    pub async fn update_config_with_force(&self, _force: bool) -> Result<ValidationOutcome> {
        if !self.try_start_config_update() {
            return Ok(ValidationOutcome::Busy);
        }
        let _guard = ConfigUpdateGuard(self);
        self.set_last_update(Instant::now());

        let runtime = Config::runtime().await;
        let transaction = DraftTransaction::begin(vec![&runtime])?;
        Config::generate().await?;
        let outcome = self.validate_and_apply_draft().await?;
        if outcome.is_valid() {
            transaction.commit();
        }
        Ok(outcome)
    }

    pub(crate) async fn update_config_forced_with_profiles(
        &self,
        candidate: &IProfiles,
        rollback: &IProfiles,
    ) -> Result<std::result::Result<ConfigUpdateGuard<'_>, ValidationOutcome>> {
        if !self.try_start_config_update() {
            return Ok(Err(ValidationOutcome::Busy));
        }
        let guard = ConfigUpdateGuard(self);
        self.set_last_update(Instant::now());

        let runtime = Config::runtime().await;
        let transaction = DraftTransaction::begin(vec![&runtime])?;
        if let Err(err) = Config::generate_with_profiles(candidate).await {
            let _ = Config::generate_with_profiles(rollback).await;
            return Err(err);
        }
        let outcome = match self.validate_and_apply_draft().await {
            Ok(outcome) => outcome,
            Err(err) => {
                let _ = Config::generate_with_profiles(rollback).await;
                return Err(err);
            }
        };
        if !outcome.is_valid() {
            let _ = Config::generate_with_profiles(rollback).await;
            return Ok(Err(outcome));
        }
        transaction.commit();
        candidate.save_file().await?;
        Ok(Ok(guard))
    }

    pub async fn update_config_checked(&self) -> Result<()> {
        let outcome = self.update_config_forced().await?;
        if !outcome.is_valid() {
            anyhow::bail!("configuration validation failed: {outcome}");
        }
        Ok(())
    }

    pub(crate) async fn update_runtime_config<F>(&self, f: F) -> Result<ValidationOutcome>
    where
        F: FnOnce(&mut IRuntime),
    {
        if !self.try_start_config_update() {
            return Ok(ValidationOutcome::Busy);
        }
        let _guard = ConfigUpdateGuard(self);
        let runtime = Config::runtime().await;
        let transaction = DraftTransaction::begin(vec![&runtime])?;
        runtime.edit_draft(f);
        let outcome = self.validate_and_apply_draft().await?;
        if outcome.is_valid() {
            transaction.commit();
        }
        Ok(outcome)
    }

    #[allow(clippy::unused_async)]
    pub async fn get_clash_logs(&self) -> Result<Vec<std::string::String>> {
        Ok(self.clash_logs.lock().clone())
    }
}
