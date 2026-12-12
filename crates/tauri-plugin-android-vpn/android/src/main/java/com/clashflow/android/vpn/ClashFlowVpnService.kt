package com.clashflow.android.vpn

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Intent
import android.content.pm.PackageManager
import android.content.pm.ServiceInfo
import android.net.VpnService
import android.os.Build
import android.os.ParcelFileDescriptor
import android.util.Log
import androidx.core.app.NotificationCompat
import java.util.concurrent.CompletableFuture
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicBoolean

class ClashFlowVpnService : VpnService(), MihomoBridge.ProtectCallback {

    companion object {
        private const val TAG = "ClashFlowVpnService"
        private const val CHANNEL_ID = "clashflow_vpn_channel"
        private const val NOTIFICATION_ID = 1001

        const val ACTION_START = "com.clashflow.android.vpn.START"
        const val ACTION_STOP = "com.clashflow.android.vpn.STOP"

        const val EXTRA_HOME_DIR = "homeDir"
        const val EXTRA_CONFIG_PATH = "configPath"
        const val EXTRA_ALLOWED_APPS = "allowedApps"
        const val EXTRA_DISALLOWED_APPS = "disallowedApps"
        const val EXTRA_IPV6 = "ipv6"

        val tunActive = AtomicBoolean(false)

        @Volatile
        var lastError: String? = null

        @Volatile
        var pendingStartFuture: CompletableFuture<String?>? = null

        @Volatile
        private var instance: ClashFlowVpnService? = null

        fun stopActiveService() {
            instance?.stopVpnInternal()
        }
    }

    private val worker = Executors.newSingleThreadExecutor()
    private var tunInterface: ParcelFileDescriptor? = null

    override fun onCreate() {
        super.onCreate()
        instance = this
        ensureNotificationChannel()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_STOP -> {
                stopVpnInternal()
                return START_NOT_STICKY
            }
            ACTION_START, null -> {
                val homeDir = intent?.getStringExtra(EXTRA_HOME_DIR)
                val configPath = intent?.getStringExtra(EXTRA_CONFIG_PATH)
                if (homeDir.isNullOrEmpty() || configPath.isNullOrEmpty()) {
                    completePending("Missing homeDir or configPath")
                    stopSelf()
                    return START_NOT_STICKY
                }
                val allowedApps = intent.getStringArrayListExtra(EXTRA_ALLOWED_APPS) ?: arrayListOf()
                val disallowedApps = intent.getStringArrayListExtra(EXTRA_DISALLOWED_APPS) ?: arrayListOf()
                val ipv6 = intent.getBooleanExtra(EXTRA_IPV6, true)

                startForegroundNotification()
                worker.execute {
                    startVpnInternal(homeDir, configPath, allowedApps, disallowedApps, ipv6)
                }
                return START_STICKY
            }
            else -> return START_NOT_STICKY
        }
    }

    private fun startForegroundNotification() {
        val launchIntent = packageManager.getLaunchIntentForPackage(packageName)
        val pendingFlags = PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        val pendingIntent = launchIntent?.let {
            PendingIntent.getActivity(this, 0, it, pendingFlags)
        }

        val notification: Notification = NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("ClashFlow")
            .setContentText("Proxy VPN is active")
            .setSmallIcon(applicationInfo.icon)
            .setOngoing(true)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .apply {
                if (pendingIntent != null) {
                    setContentIntent(pendingIntent)
                }
            }
            .build()

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            startForeground(
                NOTIFICATION_ID,
                notification,
                ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE
            )
        } else {
            startForeground(NOTIFICATION_ID, notification)
        }
    }

    private fun ensureNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val manager = getSystemService(NotificationManager::class.java)
            if (manager != null && manager.getNotificationChannel(CHANNEL_ID) == null) {
                val channel = NotificationChannel(
                    CHANNEL_ID,
                    "ClashFlow VPN",
                    NotificationManager.IMPORTANCE_LOW
                ).apply {
                    description = "Active VPN tunnel status"
                    setShowBadge(false)
                }
                manager.createNotificationChannel(channel)
            }
        }
    }

    private fun startVpnInternal(
        homeDir: String,
        configPath: String,
        allowedApps: List<String>,
        disallowedApps: List<String>,
        ipv6: Boolean
    ) {
        try {
            MihomoBridge.nativeStop()
            closeTunInterface()
            tunActive.set(false)
            lastError = null

            val builder = Builder()
                .setSession("ClashFlow")
                .setMtu(9000)
                .addAddress("172.19.0.1", 30)
                .addRoute("0.0.0.0", 0)
                .addDnsServer("172.19.0.2")

            if (ipv6) {
                builder.addAddress("fdfe:dcba:9876::1", 126)
                builder.addRoute("::", 0)
                builder.addDnsServer("fdfe:dcba:9876::2")
            }

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                builder.setMetered(false)
            }

            val cleanAllowed = allowedApps.filter { it.isNotBlank() && it != packageName }
            if (cleanAllowed.isNotEmpty()) {
                for (pkg in cleanAllowed) {
                    try {
                        builder.addAllowedApplication(pkg)
                    } catch (e: PackageManager.NameNotFoundException) {
                        Log.w(TAG, "Allowed package not found: $pkg")
                    }
                }
            } else {
                try {
                    builder.addDisallowedApplication(packageName)
                } catch (_: PackageManager.NameNotFoundException) {
                }
                for (pkg in disallowedApps) {
                    if (pkg.isBlank() || pkg == packageName) continue
                    try {
                        builder.addDisallowedApplication(pkg)
                    } catch (e: PackageManager.NameNotFoundException) {
                        Log.w(TAG, "Disallowed package not found: $pkg")
                    }
                }
            }

            val pfd = builder.establish()
            if (pfd == null) {
                val err = "VpnService.Builder.establish() returned null (VPN permission missing or revoked)"
                lastError = err
                completePending(err)
                stopForegroundCompat()
                stopSelf()
                return
            }

            tunInterface = pfd
            // Duplicate or detach FD: Mihomo's sing-tun closes the FD on Shutdown().
            // detaching transfers ownership cleanly so it is closed once.
            val tunFd = pfd.detachFd()
            tunInterface = null

            val err = MihomoBridge.nativeStart(homeDir, configPath, tunFd, this)
            if (err.isNotEmpty()) {
                lastError = err
                tunActive.set(false)
                try {
                    ParcelFileDescriptor.adoptFd(tunFd).close()
                } catch (_: Exception) {
                }
                completePending(err)
                stopForegroundCompat()
                stopSelf()
                return
            }

            tunActive.set(true)
            lastError = null
            completePending(null)
        } catch (t: Throwable) {
            val err = t.message ?: t.javaClass.simpleName
            Log.e(TAG, "Failed to start VPN", t)
            lastError = err
            tunActive.set(false)
            closeTunInterface()
            completePending(err)
            stopForegroundCompat()
            stopSelf()
        }
    }

    private fun stopVpnInternal() {
        worker.execute {
            try {
                MihomoBridge.nativeStop()
            } catch (t: Throwable) {
                Log.w(TAG, "nativeStop error", t)
            }
            closeTunInterface()
            tunActive.set(false)
            stopForegroundCompat()
            stopSelf()
        }
    }

    private fun closeTunInterface() {
        try {
            tunInterface?.close()
        } catch (_: Exception) {
        }
        tunInterface = null
    }

    private fun stopForegroundCompat() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            stopForeground(STOP_FOREGROUND_REMOVE)
        } else {
            @Suppress("DEPRECATION")
            stopForeground(true)
        }
    }

    private fun completePending(err: String?) {
        val future = pendingStartFuture
        pendingStartFuture = null
        future?.complete(err)
    }

    override fun protectSocket(fd: Int): Boolean {
        return protect(fd)
    }

    override fun onRevoke() {
        Log.i(TAG, "VPN permission revoked by system")
        stopVpnInternal()
        super.onRevoke()
    }

    override fun onDestroy() {
        if (instance === this) {
            instance = null
        }
        if (tunActive.getAndSet(false)) {
            try {
                MihomoBridge.nativeStop()
            } catch (_: Throwable) {
            }
        }
        closeTunInterface()
        worker.shutdownNow()
        super.onDestroy()
    }
}
