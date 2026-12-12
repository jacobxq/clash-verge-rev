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

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, specta::Type)]
#[serde(rename_all = "kebab-case")]
pub enum ProcessEntryKind {
    CliTool,
    SharedProcess,
}

/// A selectable process that is not an application bundle: a command-line tool the
/// selected apps spawn, or a system process that makes requests on their behalf.
#[derive(Debug, Clone, Serialize, Deserialize, specta::Type)]
pub struct ProcessEntry {
    /// Stable identifier; the frontend resolves localized text from it.
    pub id: std::string::String,
    /// Matched by `PROCESS-NAME-REGEX` as a prefix, so `git` also covers `git-remote-https`.
    pub process: std::string::String,
    pub kind: ProcessEntryKind,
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
        let mut directories = vec![PathBuf::from("/Applications"), PathBuf::from("/System/Applications")];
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
                let canonical_path = std::fs::canonicalize(&path).unwrap_or_else(|_| path.clone());
                let info_plist = canonical_path.join("Contents/Info.plist");
                let process = if info_plist.is_file() {
                    bundle_executable(&info_plist).await.unwrap_or_else(|| name.to_owned())
                } else {
                    name.to_owned()
                };
                apps.push(InstalledApp {
                    name: name.to_owned(),
                    process,
                    path: canonical_path.to_string_lossy().into_owned(),
                });
            }
        }
        apps.sort_by(|left, right| left.name.cmp(&right.name));
        Ok(apps)
    }

    #[cfg(target_os = "android")]
    {
        use crate::cmd::StringifyErr as _;
        use tauri_plugin_android_vpn::AndroidVpnExt as _;

        let app_handle = crate::core::handle::Handle::app_handle().clone();
        let list = tokio::task::spawn_blocking(move || app_handle.android_vpn().get_installed_apps())
            .await
            .stringify_err()?
            .stringify_err()?;
        Ok(list
            .into_iter()
            .map(|app| InstalledApp {
                name: app.name,
                process: app.package_name.clone(),
                path: app.package_name,
            })
            .collect())
    }

    #[cfg(not(any(target_os = "macos", target_os = "android")))]
    {
        Ok(Vec::new())
    }
}

#[tauri::command]
#[specta::specta]
pub fn get_default_proxy_domains() -> Vec<std::string::String> {
    crate::config::DEFAULT_PROXY_DOMAINS
        .iter()
        .map(|domain| (*domain).to_owned())
        .collect()
}

/// Processes that selected apps reach the network through without running inside their
/// own bundle, so a bundle path rule alone leaves those requests direct.
#[tauri::command]
#[specta::specta]
pub fn get_process_catalog() -> Vec<ProcessEntry> {
    #[cfg(target_os = "android")]
    {
        Vec::new()
    }
    #[cfg(not(target_os = "android"))]
    {
        #[cfg_attr(not(target_os = "macos"), allow(unused_mut))]
        let mut entries: Vec<ProcessEntry> = ["git", "node", "python", "brew", "curl"]
            .iter()
            .map(|process| ProcessEntry {
                id: (*process).to_owned(),
                process: (*process).to_owned(),
                kind: ProcessEntryKind::CliTool,
            })
            .collect();

        // WebKit performs networking in its own process, outside every app bundle.
        #[cfg(target_os = "macos")]
        entries.push(ProcessEntry {
            id: "webkit".to_owned(),
            process: "com.apple.WebKit.Networking".to_owned(),
            kind: ProcessEntryKind::SharedProcess,
        });

        entries
    }
}
