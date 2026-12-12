use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct StartVpnRequest {
    pub home_dir: String,
    pub config_path: String,
    #[serde(default)]
    pub allowed_apps: Vec<String>,
    #[serde(default)]
    pub disallowed_apps: Vec<String>,
    #[serde(default = "default_true")]
    pub enable_tun: bool,
    #[serde(default = "default_true")]
    pub ipv6: bool,
}

const fn default_true() -> bool {
    true
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ReloadVpnRequest {
    pub config_path: String,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CopyGeoAssetsRequest {
    pub dest_dir: String,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct VpnStatus {
    pub running: bool,
    pub tun_active: bool,
    #[serde(default)]
    pub error: Option<String>,
    #[serde(default)]
    pub core_version: Option<String>,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AndroidInstalledApp {
    pub name: String,
    pub package_name: String,
}

#[derive(Debug, Clone, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct InstalledAppsResponse {
    #[serde(default)]
    pub apps: Vec<AndroidInstalledApp>,
}
