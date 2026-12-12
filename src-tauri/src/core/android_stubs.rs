pub mod autostart {
    use anyhow::Result;

    #[allow(clippy::unused_async)]
    pub async fn update_launch() -> Result<()> {
        Ok(())
    }
}

pub mod hotkey {
    use anyhow::Result;
    use tristr::alias::String;

    pub struct Hotkey;

    static INSTANCE: Hotkey = Hotkey;

    impl Hotkey {
        pub const fn global() -> &'static Self {
            &INSTANCE
        }

        #[allow(clippy::unused_async)]
        pub async fn init(&self, _skip: bool) -> Result<()> {
            Ok(())
        }

        pub const fn reset(&self) -> Result<()> {
            Ok(())
        }

        #[allow(clippy::unused_async)]
        pub async fn update(&self, _new_hotkeys: Vec<String>) -> Result<()> {
            Ok(())
        }
    }
}

pub mod lightweight {
    use anyhow::Result;

    pub const fn is_in_lightweight_mode() -> bool {
        false
    }

    #[allow(clippy::unused_async)]
    pub async fn auto_lightweight_boot() -> Result<()> {
        Ok(())
    }

    #[allow(clippy::unused_async)]
    pub async fn enable_auto_light_weight_mode() {}

    pub const fn disable_auto_light_weight_mode() {}

    #[allow(clippy::unused_async)]
    pub async fn entry_lightweight_mode() -> bool {
        false
    }

    #[allow(clippy::unused_async)]
    pub async fn exit_lightweight_mode() -> bool {
        false
    }

    #[allow(clippy::unused_async)]
    pub async fn add_light_weight_timer() {}
}

pub mod owner_identity {}

pub mod proxy_control {
    use anyhow::Result;

    #[derive(Debug, Clone, PartialEq, Eq)]
    pub enum SysproxyFailure {
        PrivilegeRequired,
        DirectFallback { detail: String },
        SidecarWhileServiceReady,
        GuardStopped { detail: String },
        CoreNotReady,
        SystemCallFailed,
    }

    impl SysproxyFailure {
        pub const fn code(&self) -> &'static str {
            match self {
                Self::PrivilegeRequired => "SYSPROXY_PRIVILEGE_REQUIRED",
                Self::DirectFallback { .. } => "SYSPROXY_DIRECT_FALLBACK",
                Self::SidecarWhileServiceReady => "SYSPROXY_SIDECAR_WHILE_SERVICE_READY",
                Self::GuardStopped { .. } => "SYSPROXY_GUARD_STOPPED",
                Self::CoreNotReady => "SYSPROXY_CORE_NOT_READY",
                Self::SystemCallFailed => "SYSPROXY_SYSTEM_CALL_FAILED",
            }
        }

        pub fn from_chain(error: &anyhow::Error) -> Option<&Self> {
            error.downcast_ref::<Self>()
        }
    }

    impl std::fmt::Display for SysproxyFailure {
        fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
            f.write_str(self.code())
        }
    }

    impl std::error::Error for SysproxyFailure {}

    #[derive(Debug, Clone, Copy, PartialEq, Eq)]
    pub struct SystemProxyStateUnknown;

    impl SystemProxyStateUnknown {
        pub fn is_in(error: &anyhow::Error) -> bool {
            error.downcast_ref::<Self>().is_some()
        }
    }

    impl std::fmt::Display for SystemProxyStateUnknown {
        fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
            f.write_str("system proxy state unknown")
        }
    }

    impl std::error::Error for SystemProxyStateUnknown {}

    pub fn rollback_failure(caused_by: anyhow::Error, _rollback: anyhow::Error) -> anyhow::Error {
        caused_by
    }

    pub const fn is_reportable(_error: &anyhow::Error) -> bool {
        false
    }

    pub fn report_failure(_operation: crate::core::notification::FailedOperation, _error: &anyhow::Error) -> bool {
        false
    }

    #[allow(clippy::unused_async)]
    pub async fn apply() -> Result<()> {
        Ok(())
    }

    #[allow(clippy::unused_async)]
    pub async fn clear() -> Result<()> {
        Ok(())
    }

    #[allow(clippy::unused_async)]
    pub async fn refresh_guard() -> Result<()> {
        Ok(())
    }

    #[allow(clippy::unused_async)]
    pub async fn stop_guard() -> bool {
        true
    }
}

pub mod service {
    use anyhow::{Result, bail};
    use std::time::Duration;

    #[derive(Debug, Clone, PartialEq, Eq, serde::Serialize, specta::Type)]
    #[serde(tag = "kind", content = "reason", rename_all = "camelCase")]
    pub enum ServiceFallbackNotice {
        Unavailable,
        CoreRejected(String),
        NotAutoStarted,
    }

    #[derive(Debug, Clone, PartialEq, Eq)]
    pub enum ServiceStatus {
        Checking,
        Ready,
        NotInstalled,
        NeedsReinstall,
        InstallRequired,
        UninstallRequired,
        ReinstallRequired,
        ForceReinstallRequired,
        SidecarAllowed,
        Unavailable(String),
    }

    pub struct ServiceManager;
    pub static SERVICE_MANAGER: ServiceManager = ServiceManager;

    impl ServiceManager {
        #[allow(clippy::unused_async)]
        pub async fn current(&self) -> ServiceStatus {
            ServiceStatus::NotInstalled
        }

        #[allow(clippy::unused_async)]
        pub async fn detect_startup_status(&self) {}

        #[allow(clippy::unused_async)]
        pub async fn refresh(&self) -> Result<()> {
            Ok(())
        }

        #[allow(clippy::unused_async)]
        pub async fn handle_service_status(&self, _status: ServiceStatus) -> Result<()> {
            bail!("Service mode is not supported on Android")
        }
    }

    pub const fn take_service_fallback_notice() -> Option<ServiceFallbackNotice> {
        None
    }

    pub const fn take_service_repair_notice() -> bool {
        false
    }

    pub const fn take_service_owner_notice() -> Option<String> {
        None
    }

    pub const fn request_runtime_provider_sync(_delay: Duration) {}
}

pub mod sysopt {
    pub struct Sysopt;
    static INSTANCE: Sysopt = Sysopt;

    impl Sysopt {
        pub const fn global() -> &'static Self {
            &INSTANCE
        }

        #[allow(clippy::unused_async)]
        pub async fn wait_idle(&self) {}
    }
}

pub mod tray {
    use crate::config::IVerge;
    use anyhow::Result;

    pub struct Tray;
    static INSTANCE: Tray = Tray;

    impl Tray {
        pub const fn global() -> &'static Self {
            &INSTANCE
        }

        #[allow(clippy::unused_async)]
        pub async fn init(&self) -> Result<()> {
            Ok(())
        }

        #[allow(clippy::unused_async)]
        pub async fn update_click_behavior(&self) -> Result<()> {
            Ok(())
        }

        #[allow(clippy::unused_async)]
        pub async fn update_menu(&self) -> Result<()> {
            Ok(())
        }

        #[allow(clippy::unused_async)]
        pub async fn update_icon(&self, _verge: &IVerge) -> Result<()> {
            Ok(())
        }

        #[allow(clippy::unused_async)]
        pub async fn update_tooltip(&self) -> Result<()> {
            Ok(())
        }

        #[allow(clippy::unused_async)]
        pub async fn update_part(&self) -> Result<()> {
            Ok(())
        }

        #[allow(clippy::unused_async)]
        pub async fn update_menu_and_icon(&self) {}
    }
}

pub mod updater {
    use anyhow::{Result, bail};
    use serde::Serialize;

    pub struct SilentUpdater;
    static INSTANCE: SilentUpdater = SilentUpdater;

    #[derive(Serialize, specta::Type)]
    #[serde(rename_all = "snake_case")]
    pub enum InstallUpdateOutcome {
        Installed,
        Cancelled,
        UpdateChanged,
    }

    #[derive(Clone, Serialize, specta::Type)]
    #[serde(tag = "event", content = "data")]
    pub enum DownloadEvent {
        #[serde(rename_all = "camelCase")]
        Started {
            content_length: Option<u64>,
        },
        #[serde(rename_all = "camelCase")]
        Progress {
            chunk_length: usize,
        },
        Finished,
        Installing,
    }

    impl SilentUpdater {
        pub const fn global() -> &'static Self {
            &INSTANCE
        }

        #[allow(clippy::unused_async)]
        pub async fn install_update(
            &self,
            _app_handle: &tauri::AppHandle,
            _version: &str,
            _on_event: impl Fn(DownloadEvent) + Sync,
        ) -> Result<InstallUpdateOutcome> {
            bail!("In-app desktop updater is not supported on Android")
        }

        pub const fn cancel_download(&self) {}

        #[allow(clippy::unused_async)]
        pub async fn discard_pending(&self) {}

        #[allow(clippy::unused_async)]
        pub async fn start_background_check(&self, _app_handle: tauri::AppHandle) {}
    }
}

pub mod validate {
    use anyhow::Result;
    use serde::Serialize;
    use std::fmt;
    use tristr::alias::String;

    #[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, specta::Type)]
    #[serde(rename_all = "camelCase")]
    pub enum ValidationErrorKind {
        FileMissing,
        FileRead,
        YamlSyntax,
        YamlMapping,
        ScriptSyntax,
        ScriptMissingMain,
        CoreRejected,
        ProcessTerminated,
        Timeout,
    }

    impl ValidationErrorKind {
        pub fn from_message(message: &str) -> Self {
            let lower = message.to_ascii_lowercase();
            if lower.contains("file not found") {
                Self::FileMissing
            } else if lower.contains("yaml") {
                Self::YamlSyntax
            } else {
                Self::CoreRejected
            }
        }
    }

    #[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, specta::Type)]
    #[serde(rename_all = "camelCase")]
    pub enum ValidationSkipReason {
        Exiting,
        Debounced,
    }

    impl fmt::Display for ValidationSkipReason {
        fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
            match self {
                Self::Exiting => write!(f, "application is exiting"),
                Self::Debounced => write!(f, "debounced"),
            }
        }
    }

    #[derive(Debug, Clone, PartialEq, Eq, Serialize, specta::Type)]
    #[serde(tag = "status", rename_all = "camelCase")]
    pub enum ValidationOutcome {
        Valid,
        Invalid { kind: ValidationErrorKind, message: String },
        Skipped { reason: ValidationSkipReason },
        Busy,
    }

    impl ValidationOutcome {
        pub fn invalid(kind: ValidationErrorKind, message: impl Into<String>) -> Self {
            Self::Invalid {
                kind,
                message: message.into(),
            }
        }

        pub fn invalid_from_message(message: impl Into<String>) -> Self {
            let message = message.into();
            Self::Invalid {
                kind: ValidationErrorKind::from_message(message.as_str()),
                message,
            }
        }

        pub const fn is_valid(&self) -> bool {
            matches!(self, Self::Valid)
        }
    }

    impl fmt::Display for ValidationOutcome {
        fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
            match self {
                Self::Valid => write!(f, "Configuration is valid"),
                Self::Invalid { message, .. } => write!(f, "{message}"),
                Self::Skipped { reason } => write!(f, "Configuration validation skipped: {reason}"),
                Self::Busy => write!(f, "Configuration validation is busy"),
            }
        }
    }

    pub struct CoreConfigValidator;
    static INSTANCE: CoreConfigValidator = CoreConfigValidator;

    impl CoreConfigValidator {
        pub const fn global() -> &'static Self {
            &INSTANCE
        }

        #[allow(clippy::unused_async)]
        pub async fn validate_config_file_outcome(
            config_path: &str,
            _is_merge_file: Option<bool>,
        ) -> Result<ValidationOutcome> {
            match tokio::fs::read_to_string(config_path).await {
                Ok(yaml) => Self::global().validate_config_outcome_with(&yaml).await,
                Err(err) => Ok(ValidationOutcome::invalid(
                    ValidationErrorKind::FileRead,
                    format!("failed to read config file: {err}"),
                )),
            }
        }

        #[allow(clippy::unused_async)]
        pub async fn validate_config_outcome_with(&self, yaml: &str) -> Result<ValidationOutcome> {
            match serde_yaml_ng::from_str::<serde_yaml_ng::Value>(yaml) {
                Ok(serde_yaml_ng::Value::Mapping(_)) => Ok(ValidationOutcome::Valid),
                Ok(_) => Ok(ValidationOutcome::invalid(
                    ValidationErrorKind::YamlMapping,
                    "config root must be a YAML mapping",
                )),
                Err(err) => Ok(ValidationOutcome::invalid(
                    ValidationErrorKind::YamlSyntax,
                    format!("YAML syntax error: {err}"),
                )),
            }
        }
    }
}
