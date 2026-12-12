package com.clashflow.android.vpn

import android.app.Activity
import android.content.Intent
import android.content.pm.ApplicationInfo
import android.content.pm.PackageManager
import android.net.VpnService
import android.os.Build
import androidx.activity.result.ActivityResult
import androidx.core.content.ContextCompat
import app.tauri.annotation.ActivityCallback
import app.tauri.annotation.Command
import app.tauri.annotation.InvokeArg
import app.tauri.annotation.TauriPlugin
import app.tauri.plugin.Invoke
import app.tauri.plugin.JSArray
import app.tauri.plugin.JSObject
import app.tauri.plugin.Plugin
import java.io.File
import java.util.concurrent.CompletableFuture
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit

@InvokeArg
class StartVpnArgs {
    var homeDir: String = ""
    var configPath: String = ""
    var allowedApps: List<String> = emptyList()
    var disallowedApps: List<String> = emptyList()
    var enableTun: Boolean = true
    var ipv6: Boolean = true
}

@InvokeArg
class ReloadVpnArgs {
    var configPath: String = ""
}

@InvokeArg
class CopyGeoAssetsArgs {
    var destDir: String = ""
}

@TauriPlugin
class AndroidVpnPlugin(private val activity: Activity) : Plugin(activity) {
    private val ioExecutor = Executors.newSingleThreadExecutor()

    @Volatile
    private var pendingArgs: StartVpnArgs? = null

    private fun statusObject(errorOverride: String? = null): JSObject {
        val obj = JSObject()
        val running = try {
            MihomoBridge.nativeIsRunning()
        } catch (_: Throwable) {
            false
        }
        val version = try {
            MihomoBridge.nativeGetVersion()
        } catch (_: Throwable) {
            ""
        }
        obj.put("running", running)
        obj.put("tunActive", ClashFlowVpnService.tunActive.get())
        val err = errorOverride ?: ClashFlowVpnService.lastError
        if (!err.isNullOrEmpty()) {
            obj.put("error", err)
        }
        if (version.isNotEmpty()) {
            obj.put("coreVersion", version)
        }
        return obj
    }

    @Command
    fun startVpn(invoke: Invoke) {
        val args = invoke.parseArgs(StartVpnArgs::class.java)
        if (args.homeDir.isBlank() || args.configPath.isBlank()) {
            invoke.reject("homeDir and configPath are required")
            return
        }

        if (!args.enableTun) {
            ioExecutor.execute {
                try {
                    ClashFlowVpnService.stopActiveService()
                    ClashFlowVpnService.tunActive.set(false)
                    ClashFlowVpnService.lastError = null
                    val err = MihomoBridge.nativeStart(args.homeDir, args.configPath, -1, null)
                    if (err.isNotEmpty()) {
                        ClashFlowVpnService.lastError = err
                        invoke.reject(err)
                    } else {
                        invoke.resolve(statusObject())
                    }
                } catch (t: Throwable) {
                    val msg = t.message ?: "Failed to start local core"
                    ClashFlowVpnService.lastError = msg
                    invoke.reject(msg)
                }
            }
            return
        }

        val prepareIntent = VpnService.prepare(activity)
        if (prepareIntent != null) {
            pendingArgs = args
            startActivityForResult(invoke, prepareIntent, "onVpnPermissionResult")
        } else {
            launchVpnService(invoke, args)
        }
    }

    @ActivityCallback
    fun onVpnPermissionResult(invoke: Invoke, result: ActivityResult) {
        val args = pendingArgs
        pendingArgs = null
        if (result.resultCode != Activity.RESULT_OK) {
            ClashFlowVpnService.lastError = "VPN permission denied by user"
            invoke.reject("VPN permission denied")
            return
        }
        if (args == null) {
            invoke.reject("Missing pending VPN arguments")
            return
        }
        launchVpnService(invoke, args)
    }

    private fun launchVpnService(invoke: Invoke, args: StartVpnArgs) {
        val future = CompletableFuture<String?>()
        ClashFlowVpnService.pendingStartFuture = future

        val intent = Intent(activity, ClashFlowVpnService::class.java).apply {
            action = ClashFlowVpnService.ACTION_START
            putExtra(ClashFlowVpnService.EXTRA_HOME_DIR, args.homeDir)
            putExtra(ClashFlowVpnService.EXTRA_CONFIG_PATH, args.configPath)
            putStringArrayListExtra(ClashFlowVpnService.EXTRA_ALLOWED_APPS, ArrayList(args.allowedApps))
            putStringArrayListExtra(ClashFlowVpnService.EXTRA_DISALLOWED_APPS, ArrayList(args.disallowedApps))
            putExtra(ClashFlowVpnService.EXTRA_IPV6, args.ipv6)
        }
        ContextCompat.startForegroundService(activity, intent)

        ioExecutor.execute {
            try {
                val err = future.get(20, TimeUnit.SECONDS)
                if (!err.isNullOrEmpty()) {
                    invoke.reject(err)
                } else {
                    invoke.resolve(statusObject())
                }
            } catch (t: Throwable) {
                ClashFlowVpnService.pendingStartFuture = null
                val msg = t.message ?: "Timed out starting VPN service"
                ClashFlowVpnService.lastError = msg
                invoke.reject(msg)
            }
        }
    }

    @Command
    fun stopVpn(invoke: Invoke) {
        ioExecutor.execute {
            try {
                ClashFlowVpnService.stopActiveService()
                MihomoBridge.nativeStop()
                ClashFlowVpnService.tunActive.set(false)
                ClashFlowVpnService.lastError = null
                invoke.resolve(statusObject())
            } catch (t: Throwable) {
                invoke.reject(t.message ?: "Failed to stop VPN")
            }
        }
    }

    @Command
    fun reloadVpn(invoke: Invoke) {
        val args = invoke.parseArgs(ReloadVpnArgs::class.java)
        ioExecutor.execute {
            try {
                val err = MihomoBridge.nativeReload(args.configPath)
                if (err.isNotEmpty()) {
                    ClashFlowVpnService.lastError = err
                    invoke.reject(err)
                } else {
                    ClashFlowVpnService.lastError = null
                    invoke.resolve(statusObject())
                }
            } catch (t: Throwable) {
                invoke.reject(t.message ?: "Failed to reload Mihomo config")
            }
        }
    }

    @Command
    fun getVpnStatus(invoke: Invoke) {
        invoke.resolve(statusObject())
    }

    @Command
    fun getInstalledApps(invoke: Invoke) {
        ioExecutor.execute {
            try {
                val pm = activity.packageManager
                val selfPkg = activity.packageName
                val packages = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    pm.getInstalledApplications(PackageManager.ApplicationInfoFlags.of(0))
                } else {
                    @Suppress("DEPRECATION")
                    pm.getInstalledApplications(0)
                }

                val list = mutableListOf<Pair<String, String>>()
                for (appInfo in packages) {
                    val pkg = appInfo.packageName
                    if (pkg == selfPkg) continue
                    val isSystem = (appInfo.flags and ApplicationInfo.FLAG_SYSTEM) != 0
                    val hasLauncher = pm.getLaunchIntentForPackage(pkg) != null
                    if (isSystem && !hasLauncher) continue
                    val label = pm.getApplicationLabel(appInfo).toString().ifBlank { pkg }
                    list.add(label to pkg)
                }
                list.sortBy { it.first.lowercase() }

                val array = JSArray()
                for ((name, pkg) in list) {
                    val item = JSObject()
                    item.put("name", name)
                    item.put("packageName", pkg)
                    array.put(item)
                }
                val result = JSObject()
                result.put("apps", array)
                invoke.resolve(result)
            } catch (t: Throwable) {
                invoke.reject(t.message ?: "Failed to list installed apps")
            }
        }
    }

    @Command
    fun copyGeoAssets(invoke: Invoke) {
        val args = invoke.parseArgs(CopyGeoAssetsArgs::class.java)
        if (args.destDir.isBlank()) {
            invoke.reject("destDir is required")
            return
        }
        ioExecutor.execute {
            try {
                val destRoot = File(args.destDir)
                if (!destRoot.exists()) {
                    destRoot.mkdirs()
                }
                val assetManager = activity.assets
                val files = assetManager.list("geo") ?: emptyArray()
                for (fileName in files) {
                    val outFile = File(destRoot, fileName)
                    if (!outFile.exists() || outFile.length() == 0L) {
                        assetManager.open("geo/$fileName").use { input ->
                            outFile.outputStream().use { output ->
                                input.copyTo(output)
                            }
                        }
                    }
                }
                invoke.resolve(JSObject())
            } catch (t: Throwable) {
                invoke.reject(t.message ?: "Failed to copy geo assets")
            }
        }
    }
}
