use std::sync::{Arc, LazyLock};

use arc_swap::ArcSwap;
use parking_lot::Mutex;

use crate::core::handle::Handle;
use crate::core::manager::RunningMode;

#[derive(Debug, Clone, Copy, PartialEq, Eq, serde::Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub enum PendingAction {
    Install,
    Uninstall,
    Reinstall,
    ForceReinstall,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, serde::Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub enum ServiceHealthKind {
    Unknown,
    Ready,
    NotInstalled,
    VersionMismatch,
    Unavailable,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct RunState {
    pub mode: RunningMode,
    pub is_admin: bool,
    pub op_in_flight: bool,
}

impl RunState {
    #[must_use]
    pub const fn service_usable(&self) -> bool {
        false
    }

    #[must_use]
    pub const fn tun_capable(&self) -> bool {
        true
    }

    #[must_use]
    pub const fn service_needs_attention(&self) -> bool {
        false
    }

    #[must_use]
    pub const fn tun_should_be_disabled(&self, _tun_enabled: bool) -> bool {
        false
    }

    #[must_use]
    pub const fn startup_tun_should_be_disabled(&self, _tun_enabled: bool) -> bool {
        false
    }

    #[must_use]
    pub const fn to_view(&self) -> RunStateView {
        RunStateView {
            mode: self.mode,
            service: ServiceHealthKind::NotInstalled,
            service_unavailable_reason: None,
            pending_action: None,
            sidecar_allowed: true,
            is_admin: self.is_admin,
            op_in_flight: self.op_in_flight,
            service_usable: false,
            tun_capable: true,
            service_needs_attention: false,
        }
    }
}

#[derive(Debug, Clone, serde::Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct RunStateView {
    pub mode: RunningMode,
    pub service: ServiceHealthKind,
    pub service_unavailable_reason: Option<String>,
    pub pending_action: Option<PendingAction>,
    pub sidecar_allowed: bool,
    pub is_admin: bool,
    pub op_in_flight: bool,
    pub service_usable: bool,
    pub tun_capable: bool,
    pub service_needs_attention: bool,
}

#[derive(Debug)]
pub struct RunStateStore {
    mode: ArcSwap<RunningMode>,
    in_flight: Mutex<bool>,
}

pub static RUN_STATE: LazyLock<RunStateStore> = LazyLock::new(|| RunStateStore {
    mode: ArcSwap::new(Arc::new(RunningMode::NotRunning)),
    in_flight: Mutex::new(false),
});

impl RunStateStore {
    pub fn state(&self) -> RunState {
        RunState {
            mode: *self.mode.load().as_ref(),
            is_admin: true,
            op_in_flight: *self.in_flight.lock(),
        }
    }

    #[allow(clippy::unused_async)]
    pub async fn settled(&self) -> RunState {
        self.state()
    }

    pub fn mode_arc(&self) -> Arc<RunningMode> {
        self.mode.load_full()
    }

    pub fn core_started(&self, mode: RunningMode) {
        self.mode.store(Arc::new(mode));
        *self.in_flight.lock() = false;
        Handle::notify_run_state(&self.state().to_view());
    }

    pub fn core_stopped(&self) {
        self.mode.store(Arc::new(RunningMode::NotRunning));
        *self.in_flight.lock() = false;
        Handle::notify_run_state(&self.state().to_view());
    }

    pub fn core_starting(&self) {
        *self.in_flight.lock() = true;
        Handle::notify_run_state(&self.state().to_view());
    }

    pub fn core_start_settled(&self) {
        *self.in_flight.lock() = false;
        Handle::notify_run_state(&self.state().to_view());
    }
}
