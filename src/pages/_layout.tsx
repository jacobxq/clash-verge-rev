import { Paper, ThemeProvider } from '@mui/material'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router'

import { BaseErrorBoundary } from '@/components/base'
import { AppConsoleOmniPalette } from '@/components/layout/console-omni-palette'
import { ConsoleStatusDock } from '@/components/layout/console-status-dock'
import { ConsoleTopNav } from '@/components/layout/console-top-nav'
import { NoticeManager } from '@/components/layout/notice-manager'
import { ServiceMigrationDialog } from '@/components/layout/service-migration-dialog'
import { SysproxyPrivilegeDialog } from '@/components/layout/sysproxy-privilege-dialog'
import { WindowResizeHandles } from '@/components/layout/window-controller'
import { WorkbenchCommandPalette } from '@/components/layout/workbench-command-palette'
import { WorkbenchRail } from '@/components/layout/workbench-rail'
import { WorkbenchTopBar } from '@/components/layout/workbench-topbar'
import { useI18n } from '@/hooks/use-i18n'
import { useVerge } from '@/hooks/use-verge'
import { useWindowDecorations } from '@/hooks/use-window'
import { useEventBus } from '@/services/bus'
import { handleNoticeMessage } from '@/services/notice-handlers'
import { useThemeMode } from '@/services/states'
import { useUiShellMode } from '@/ui/console'
import getSystem from '@/utils/get-system'

import {
  useCustomTheme,
  useLoadingOverlay,
  usePendingFailures,
} from './_layout/hooks'

import 'dayjs/locale/ru'
import 'dayjs/locale/zh-cn'

dayjs.extend(relativeTime)

const OS = getSystem()

const Layout = () => {
  const mode = useThemeMode()
  const isDark = mode !== 'light'
  const { theme } = useCustomTheme()
  const { verge } = useVerge()
  const { language } = verge ?? {}
  const navCollapsed = verge?.collapse_navbar ?? false
  const { switchLanguage } = useI18n()
  const navigate = useNavigate()
  const location = useLocation()
  const themeReady = useMemo(() => Boolean(theme), [theme])
  const { decorated } = useWindowDecorations()
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false)
  const shellMode = useUiShellMode()
  const isConsoleShell = OS === 'android' || shellMode === 'console'

  useLoadingOverlay(themeReady)

  const handleNotice = useCallback(
    (payload: [string, string]) => {
      const [status, msg] = payload
      try {
        handleNoticeMessage(status, msg, navigate)
      } catch (error) {
        console.error('[通知处理] 失败:', error)
      }
    },
    [navigate],
  )

  useEventBus(handleNotice)
  usePendingFailures()

  useEffect(() => {
    if (language) {
      dayjs.locale(language === 'zh' ? 'zh-cn' : language)
      switchLanguage(language)
    }
  }, [language, switchLanguage])

  if (!themeReady) {
    return (
      <div
        style={{
          width: '100vw',
          height: '100vh',
          background: mode === 'light' ? '#F6F6F3' : '#0E1014',
          transition: 'background 0.2s',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: mode === 'light' ? '#14181F' : '#F1F5F9',
        }}
      />
    )
  }

  return (
    <ThemeProvider theme={theme}>
      <NoticeManager position={verge?.notice_position} />
      {OS !== 'android' && <ServiceMigrationDialog />}
      {OS !== 'android' && <SysproxyPrivilegeDialog />}
      <Paper
        square
        elevation={0}
        className={
          isConsoleShell
            ? `${OS} layout layout--console${navCollapsed ? ' layout--nav-collapsed' : ''}`
            : `${OS} layout layout--workbench${navCollapsed ? ' layout--nav-collapsed' : ''}`
        }
        style={{
          borderTopLeftRadius: '0px',
          borderTopRightRadius: '0px',
        }}
        onContextMenu={(e) => {
          if (
            OS === 'windows' &&
            !['input', 'textarea'].includes(
              e.currentTarget.tagName.toLowerCase(),
            ) &&
            !e.currentTarget.isContentEditable
          ) {
            e.preventDefault()
          }
        }}
        sx={[
          {
            bgcolor: isConsoleShell
              ? 'var(--cs-chrome)'
              : 'var(--surface-sidebar)',
          },
          OS === 'linux'
            ? {
                borderRadius: '10px',
                width: '100vw',
                height: '100vh',
              }
            : OS === 'android'
              ? {
                  width: '100vw',
                  height: '100%',
                  boxSizing: 'border-box',
                }
              : {},
        ]}
      >
        {OS !== 'android' && decorated === false && <WindowResizeHandles />}

        {isConsoleShell ? (
          <>
            <ConsoleTopNav
              isDark={isDark}
              isCollapsed={navCollapsed}
              decorated={decorated}
              onOpenCommandPalette={() => setCommandPaletteOpen(true)}
            />
            <AppConsoleOmniPalette
              open={commandPaletteOpen}
              onOpenChange={setCommandPaletteOpen}
            />

            <main className="cs-stage">
              <BaseErrorBoundary>
                <div key={location.pathname} className="cv-route-stage">
                  <Outlet />
                </div>
              </BaseErrorBoundary>
            </main>

            <ConsoleStatusDock />
          </>
        ) : (
          <>
            <WorkbenchTopBar
              isDark={isDark}
              decorated={decorated}
              onOpenCommandPalette={() => setCommandPaletteOpen(true)}
            />
            <WorkbenchCommandPalette
              open={commandPaletteOpen}
              onOpenChange={setCommandPaletteOpen}
            />

            <div className="layout-content">
              <WorkbenchRail isCollapsed={navCollapsed} />

              <div className="layout-content__right">
                <div className="the-bar" />
                <div className="the-content">
                  <BaseErrorBoundary>
                    <div key={location.pathname} className="cv-route-stage">
                      <Outlet />
                    </div>
                  </BaseErrorBoundary>
                </div>
              </div>
            </div>
          </>
        )}
      </Paper>
    </ThemeProvider>
  )
}

export default Layout
