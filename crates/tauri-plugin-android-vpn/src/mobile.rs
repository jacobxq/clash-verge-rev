use serde::de::DeserializeOwned;
use tauri::{
    AppHandle, Runtime,
    plugin::{PluginApi, PluginHandle},
};

use crate::models::{
    AndroidInstalledApp, CopyGeoAssetsRequest, InstalledAppsResponse, ReloadVpnRequest, StartVpnRequest, VpnStatus,
};

#[cfg(target_os = "android")]
const PLUGIN_IDENTIFIER: &str = "com.clashflow.android.vpn";

pub fn init<R: Runtime, C: DeserializeOwned>(
    _app: &AppHandle<R>,
    api: PluginApi<R, C>,
) -> crate::Result<AndroidVpn<R>> {
    #[cfg(target_os = "android")]
    let handle = api.register_android_plugin(PLUGIN_IDENTIFIER, "AndroidVpnPlugin")?;
    #[cfg(target_os = "ios")]
    return Err(crate::Error::Unsupported);

    #[cfg(target_os = "android")]
    Ok(AndroidVpn(handle))
}

pub struct AndroidVpn<R: Runtime>(PluginHandle<R>);

impl<R: Runtime> AndroidVpn<R> {
    pub fn start_vpn(&self, payload: StartVpnRequest) -> crate::Result<VpnStatus> {
        self.0.run_mobile_plugin("startVpn", payload).map_err(Into::into)
    }

    pub fn stop_vpn(&self) -> crate::Result<VpnStatus> {
        self.0.run_mobile_plugin("stopVpn", ()).map_err(Into::into)
    }

    pub fn reload_vpn(&self, config_path: impl Into<String>) -> crate::Result<VpnStatus> {
        self.0
            .run_mobile_plugin(
                "reloadVpn",
                ReloadVpnRequest {
                    config_path: config_path.into(),
                },
            )
            .map_err(Into::into)
    }

    pub fn get_vpn_status(&self) -> crate::Result<VpnStatus> {
        self.0.run_mobile_plugin("getVpnStatus", ()).map_err(Into::into)
    }

    pub fn get_installed_apps(&self) -> crate::Result<Vec<AndroidInstalledApp>> {
        let resp: InstalledAppsResponse = self.0.run_mobile_plugin("getInstalledApps", ())?;
        Ok(resp.apps)
    }

    pub fn copy_geo_assets(&self, dest_dir: impl Into<String>) -> crate::Result<()> {
        let _: serde_json::Value = self.0.run_mobile_plugin(
            "copyGeoAssets",
            CopyGeoAssetsRequest {
                dest_dir: dest_dir.into(),
            },
        )?;
        Ok(())
    }
}
