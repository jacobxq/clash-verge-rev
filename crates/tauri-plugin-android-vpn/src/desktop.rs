use serde::de::DeserializeOwned;
use tauri::{AppHandle, Runtime, plugin::PluginApi};

use crate::models::{AndroidInstalledApp, StartVpnRequest, VpnStatus};

#[allow(
    clippy::unnecessary_wraps,
    reason = "matches mobile::init signature for conditional compilation"
)]
pub fn init<R: Runtime, C: DeserializeOwned>(
    app: &AppHandle<R>,
    _api: PluginApi<R, C>,
) -> crate::Result<AndroidVpn<R>> {
    Ok(AndroidVpn(app.clone()))
}

pub struct AndroidVpn<R: Runtime>(#[allow(dead_code)] AppHandle<R>);

impl<R: Runtime> AndroidVpn<R> {
    pub fn start_vpn(&self, _payload: StartVpnRequest) -> crate::Result<VpnStatus> {
        Err(crate::Error::Unsupported)
    }

    pub const fn stop_vpn(&self) -> crate::Result<VpnStatus> {
        Err(crate::Error::Unsupported)
    }

    pub fn reload_vpn(&self, _config_path: impl Into<String>) -> crate::Result<VpnStatus> {
        Err(crate::Error::Unsupported)
    }

    pub const fn get_vpn_status(&self) -> crate::Result<VpnStatus> {
        Err(crate::Error::Unsupported)
    }

    pub const fn get_installed_apps(&self) -> crate::Result<Vec<AndroidInstalledApp>> {
        Ok(Vec::new())
    }

    pub fn copy_geo_assets(&self, _dest_dir: impl Into<String>) -> crate::Result<()> {
        Ok(())
    }
}
