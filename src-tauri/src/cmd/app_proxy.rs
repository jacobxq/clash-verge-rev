use super::CmdResult;
use serde::{Deserialize, Serialize};
#[cfg(target_os = "macos")]
use std::path::{Path, PathBuf};

#[derive(Debug, Clone, Serialize, Deserialize, specta::Type)]
pub struct InstalledApp {
    pub name: std::string::String,
    pub process: std::string::String,
    pub path: std::string::String,
}

#[cfg(target_os = "macos")]
async fn bundle_executable(info_plist: &Path) -> Option<std::string::String> {
    let output = tokio::process::Command::new("/usr/libexec/PlistBuddy")
        .args(["-c", "Print :CFBundleExecutable"])
        .arg(info_plist)
        .output()
        .await
        .ok()?;
    if !output.status.success() {
        return None;
    }
    let process = std::string::String::from_utf8(output.stdout).ok()?;
    let process = process.trim().to_owned();
    (!process.is_empty()).then_some(process)
}

#[tauri::command]
#[specta::specta]
pub async fn get_installed_apps() -> CmdResult<Vec<InstalledApp>> {
    #[cfg(target_os = "macos")]
    {
        let mut directories = vec![PathBuf::from("/Applications")];
        if let Ok(home) = std::env::var("HOME") {
            directories.push(Path::new(&home).join("Applications"));
        }

        let mut apps = Vec::new();
        for directory in directories {
            let Ok(entries) = std::fs::read_dir(directory) else {
                continue;
            };
            for entry in entries.flatten() {
                let path = entry.path();
                if path.extension().and_then(|ext| ext.to_str()) != Some("app") {
                    continue;
                }
                let Some(name) = path.file_stem().and_then(|stem| stem.to_str()) else {
                    continue;
                };
                if name.is_empty() || apps.iter().any(|app: &InstalledApp| app.name == name) {
                    continue;
                }
                let info_plist = path.join("Contents/Info.plist");
                let process = if info_plist.is_file() {
                    bundle_executable(&info_plist).await.unwrap_or_else(|| name.to_owned())
                } else {
                    name.to_owned()
                };
                apps.push(InstalledApp {
                    name: name.to_owned(),
                    process,
                    path: path.to_string_lossy().into_owned(),
                });
            }
        }
        apps.sort_by(|left, right| left.name.cmp(&right.name));
        Ok(apps)
    }

    #[cfg(not(target_os = "macos"))]
    {
        Ok(Vec::new())
    }
}
