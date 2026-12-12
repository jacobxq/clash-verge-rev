package main

/*
#include <stdlib.h>
#include <time.h>
#include "jni_bridge.h"
*/
import "C"

import (
	"fmt"
	"net"
	"net/netip"
	"os"
	"path/filepath"
	"sync"
	"sync/atomic"
	"syscall"
	"time"

	"github.com/metacubex/mihomo/component/dialer"
	"github.com/metacubex/mihomo/config"
	CConst "github.com/metacubex/mihomo/constant"
	"github.com/metacubex/mihomo/dns"
	"github.com/metacubex/mihomo/hub"
	"github.com/metacubex/mihomo/hub/executor"
	"github.com/metacubex/mihomo/hub/route"
	"github.com/metacubex/mihomo/log"
)

var (
	coreMu      sync.Mutex
	isRunning   atomic.Bool
	activeTunFd atomic.Int64
)

func init() {
	initAndroidTimezone()
	activeTunFd.Store(-1)
	// Avoid calling Go's default resolver against missing /etc/resolv.conf on Android.
	net.DefaultResolver.PreferGo = true
	// cmfa patch_android.go sets embedMode=true by default; keep controller PATCH/reload enabled.
	route.SetEmbedMode(false)
	dns.UpdateSystemDNS([]string{"223.5.5.5:53", "8.8.8.8:53", "1.1.1.1:53"})
}

func initAndroidTimezone() {
	var currentT C.time_t
	var currentTM C.struct_tm
	C.time(&currentT)
	C.localtime_r(&currentT, &currentTM)
	tzOffset := int(currentTM.tm_gmtoff)
	tz := C.GoString(currentTM.tm_zone)
	time.Local = time.FixedZone(tz, tzOffset)
}

func installSocketHook() {
	dialer.DefaultSocketHook = func(network, address string, conn syscall.RawConn) error {
		var protectErr error
		ctrlErr := conn.Control(func(fd uintptr) {
			if C.c_protect_socket(C.int(fd)) == 0 {
				protectErr = fmt.Errorf("VpnService.protect failed for fd=%d (%s %s)", fd, network, address)
			}
		})
		if ctrlErr != nil {
			return ctrlErr
		}
		return protectErr
	}
}

func prepareAndroidConfig(cfg *config.Config, tunFd int) {
	// Ensure unix socket controller directory exists and stale socket is removed.
	if cfg.Controller.ExternalControllerUnix != "" {
		sockPath := CConst.Path.Resolve(cfg.Controller.ExternalControllerUnix)
		_ = os.MkdirAll(filepath.Dir(sockPath), 0o755)
	}

	if tunFd >= 0 {
		cfg.General.Tun.Enable = true
		cfg.General.Tun.FileDescriptor = tunFd
		cfg.General.Tun.AutoRoute = false
		cfg.General.Tun.AutoDetectInterface = false
		cfg.General.Tun.AutoRedirect = false
		cfg.General.Tun.StrictRoute = false
		if cfg.General.Tun.Device == "" {
			cfg.General.Tun.Device = "tun0"
		}
		if cfg.General.Tun.MTU == 0 {
			cfg.General.Tun.MTU = 9000
		}
		if len(cfg.General.Tun.Inet4Address) == 0 {
			cfg.General.Tun.Inet4Address = []netip.Prefix{netip.MustParsePrefix("172.19.0.1/30")}
		}
		hasAny53 := false
		for _, d := range cfg.General.Tun.DNSHijack {
			if d == "any:53" || d == "udp://any:53" || d == "tcp://any:53" {
				hasAny53 = true
				break
			}
		}
		if !hasAny53 {
			cfg.General.Tun.DNSHijack = append(cfg.General.Tun.DNSHijack, "any:53")
		}
		// Ensure Mihomo DNS is enabled when TUN is active so DNS queries resolve inside core.
		if !cfg.DNS.Enable {
			cfg.DNS.Enable = true
			if cfg.DNS.Listen == "" {
				cfg.DNS.Listen = "0.0.0.0:1053"
			}
		}
	} else {
		cfg.General.Tun.Enable = false
		cfg.General.Tun.FileDescriptor = 0
		cfg.General.Tun.AutoRoute = false
		cfg.General.Tun.AutoDetectInterface = false
	}
}

func applyConfigPath(configPath string, tunFd int) error {
	if _, err := os.Stat(configPath); err != nil {
		return fmt.Errorf("config file not accessible %s: %w", configPath, err)
	}
	CConst.SetConfig(configPath)

	cfg, err := executor.ParseWithPath(configPath)
	if err != nil {
		return fmt.Errorf("parse config failed: %w", err)
	}

	prepareAndroidConfig(cfg, tunFd)
	hub.ApplyConfig(cfg)
	return nil
}

//export goStartMihomo
func goStartMihomo(homeDir *C.char, configPath *C.char, tunFd C.int) *C.char {
	coreMu.Lock()
	defer coreMu.Unlock()

	hDir := C.GoString(homeDir)
	cPath := C.GoString(configPath)
	fd := int(tunFd)

	if isRunning.Load() {
		log.Warnln("[Android] Mihomo already running, shutting down previous instance")
		executor.Shutdown()
		isRunning.Store(false)
		activeTunFd.Store(-1)
	}

	if fd >= 0 {
		installSocketHook()
	} else {
		dialer.DefaultSocketHook = nil
	}

	CConst.SetHomeDir(hDir)
	CConst.SetConfig(cPath)
	if err := config.Init(hDir); err != nil {
		return C.CString(fmt.Sprintf("config.Init failed: %v", err))
	}

	if err := applyConfigPath(cPath, fd); err != nil {
		dialer.DefaultSocketHook = nil
		return C.CString(err.Error())
	}

	activeTunFd.Store(int64(fd))
	isRunning.Store(true)
	log.Infoln("[Android] Mihomo started (tunFd=%d, home=%s)", fd, hDir)
	return C.CString("")
}

//export goReloadMihomo
func goReloadMihomo(configPath *C.char) *C.char {
	coreMu.Lock()
	defer coreMu.Unlock()

	if !isRunning.Load() {
		return C.CString("mihomo is not running")
	}

	cPath := C.GoString(configPath)
	fd := int(activeTunFd.Load())
	if err := applyConfigPath(cPath, fd); err != nil {
		return C.CString(err.Error())
	}

	log.Infoln("[Android] Mihomo reloaded config: %s", cPath)
	return C.CString("")
}

//export goStopMihomo
func goStopMihomo() {
	coreMu.Lock()
	defer coreMu.Unlock()

	if isRunning.Load() {
		executor.Shutdown()
		isRunning.Store(false)
	}
	activeTunFd.Store(-1)
	dialer.DefaultSocketHook = nil
	log.Infoln("[Android] Mihomo stopped")
}

//export goIsRunning
func goIsRunning() C.int {
	if isRunning.Load() {
		return 1
	}
	return 0
}

//export goGetVersion
func goGetVersion() *C.char {
	return C.CString(CConst.Version)
}

func main() {}
