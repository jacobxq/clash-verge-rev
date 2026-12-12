use crate::{core::handle, utils::resolve::window::build_new_window};
use clash_verge_logging::{Type, logging};
use std::future::Future;
use std::pin::Pin;
use tauri::{Manager as _, WebviewWindow, Wry};

#[derive(Debug, Clone, Copy, PartialEq)]
pub enum WindowOperationResult {
    Shown,
    Hidden,
    Created,
    Destroyed,
    Failed,
    NoAction,
}

#[derive(Debug, Clone, Copy, PartialEq)]
pub enum WindowState {
    VisibleFocused,
    VisibleUnfocused,
    Minimized,
    Hidden,
    NotExist,
}

pub struct WindowManager;

impl WindowManager {
    pub fn get_main_window() -> Option<WebviewWindow<Wry>> {
        handle::Handle::app_handle().get_webview_window("main")
    }

    pub fn get_main_window_state() -> WindowState {
        if Self::get_main_window().is_some() {
            WindowState::VisibleFocused
        } else {
            WindowState::NotExist
        }
    }

    #[allow(clippy::unused_async)]
    pub async fn show_main_window() -> WindowOperationResult {
        if Self::get_main_window().is_some() {
            WindowOperationResult::NoAction
        } else if Self::create_window(true).await {
            WindowOperationResult::Created
        } else {
            WindowOperationResult::Failed
        }
    }

    #[allow(clippy::unused_async)]
    pub async fn toggle_main_window() -> WindowOperationResult {
        Self::show_main_window().await
    }

    pub const fn is_main_window_visible(window: Option<&WebviewWindow<Wry>>) -> bool {
        window.is_some()
    }

    pub const fn is_main_window_focused(window: Option<&WebviewWindow<Wry>>) -> bool {
        window.is_some()
    }

    pub fn create_window(should_create: bool) -> Pin<Box<dyn Future<Output = bool> + Send>> {
        Box::pin(async move {
            if !should_create {
                return false;
            }
            if Self::get_main_window().is_some() {
                return true;
            }
            match build_new_window().await {
                Ok(_) => {
                    logging!(info, Type::Window, "Android main webview created");
                    true
                }
                Err(e) => {
                    logging!(error, Type::Window, "Failed to create Android main webview: {e}");
                    false
                }
            }
        })
    }

    pub fn destroy_main_window() -> WindowOperationResult {
        if let Some(window) = Self::get_main_window() {
            let _ = window.destroy();
            return WindowOperationResult::Destroyed;
        }
        WindowOperationResult::Failed
    }
}
