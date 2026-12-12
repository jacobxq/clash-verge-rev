pub mod auto_backup;
#[cfg(not(target_os = "android"))]
pub mod autostart;
pub mod backup;
#[cfg(not(target_os = "android"))]
pub mod hotkey;
#[cfg(not(target_os = "android"))]
pub mod lightweight;
pub mod listener;
pub mod logger;
#[cfg(not(target_os = "android"))]
pub mod manager;
#[cfg(target_os = "android")]
#[path = "manager_android.rs"]
pub mod manager;
#[cfg(target_os = "macos")]
pub mod network_watch;
pub mod notify;
#[cfg(not(target_os = "android"))]
pub(crate) mod owner_identity;
#[cfg(not(target_os = "android"))]
pub mod proxy_control;
pub mod proxy_view;
#[cfg(not(target_os = "android"))]
pub mod runstate;
#[cfg(target_os = "android")]
#[path = "runstate_android.rs"]
pub mod runstate;
pub(crate) mod runtime_bundle;
#[cfg(not(target_os = "android"))]
pub mod service;
#[cfg(not(target_os = "android"))]
pub mod sysopt;
pub mod timer;
#[cfg(not(target_os = "android"))]
pub mod tray;
#[cfg(not(target_os = "android"))]
pub mod updater;
#[cfg(not(target_os = "android"))]
pub mod validate;
pub mod win_uwp;

#[cfg(target_os = "android")]
mod android_stubs;
#[cfg(target_os = "android")]
#[allow(unused_imports)]
pub use android_stubs::{
    autostart, hotkey, lightweight, owner_identity, proxy_control, service, sysopt, tray, updater, validate,
};

pub use self::{manager::CoreManager, timer::Timer, updater::SilentUpdater};
pub use notify::{handle, notification};
