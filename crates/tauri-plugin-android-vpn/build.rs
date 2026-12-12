const COMMANDS: &[&str] = &[
    "start_vpn",
    "stop_vpn",
    "reload_vpn",
    "get_vpn_status",
    "get_installed_apps",
    "copy_geo_assets",
];

fn main() {
    tauri_plugin::Builder::new(COMMANDS).android_path("android").build();
}
