package com.clashflow.android.vpn

object MihomoBridge {
    init {
        System.loadLibrary("mihomo_android")
    }

    interface ProtectCallback {
        fun protectSocket(fd: Int): Boolean
    }

    @JvmStatic
    external fun nativeStart(
        homeDir: String,
        configPath: String,
        tunFd: Int,
        callback: ProtectCallback?
    ): String

    @JvmStatic
    external fun nativeReload(configPath: String): String

    @JvmStatic
    external fun nativeStop()

    @JvmStatic
    external fun nativeIsRunning(): Boolean

    @JvmStatic
    external fun nativeGetVersion(): String
}
