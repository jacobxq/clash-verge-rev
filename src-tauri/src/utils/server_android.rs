use anyhow::{Result, bail};
use std::sync::atomic::{AtomicBool, Ordering};

static COMMANDS_READY: AtomicBool = AtomicBool::new(false);

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum SingletonDisposition {
    Primary,
    Secondary,
}

#[allow(clippy::unused_async)]
pub async fn check_singleton() -> Result<SingletonDisposition> {
    Ok(SingletonDisposition::Primary)
}

pub const fn set_pac_available(_available: bool) {}

pub fn set_commands_ready() {
    COMMANDS_READY.store(true, Ordering::Release);
}

pub const fn embed_server() {}

pub fn embedded_server_port() -> Result<u16> {
    bail!("embedded server is not used on Android")
}

pub const fn shutdown_embedded_server() {}
