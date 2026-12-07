import {
  ComputerRounded,
  DarkModeRounded,
  HistoryEduOutlined,
  LightModeRounded,
  RestartAltRounded,
  RouterRounded,
  SettingsRounded,
  TroubleshootRounded,
} from '@mui/icons-material'
import { useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'

import { getPlatformSettingsCatalog } from '@/components/setting/settings-catalog'
import { useSystemProxyState } from '@/hooks/use-system-proxy-state'
import { useSystemState } from '@/hooks/use-system-state'
import { useVerge } from '@/hooks/use-verge'
import { navItems } from '@/pages/_navigation'
import { useAppRefreshers } from '@/providers/app-data-context'
import {
  entry_lightweight_mode,
  patchClashMode,
  restartCore,
} from '@/services/cmds'
import { mutate } from '@/services/mutate'
import { showNotice } from '@/services/notice-service'
import { requestService } from '@/services/service-request'
import { useThemeMode } from '@/services/states'
import { ConsoleOmniPalette, type OmniItem } from '@/ui/console'
import getSystem from '@/utils/get-system'

interface ConsoleOmniPaletteProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const OS = getSystem()

const SECTION_KEY_TO_CATEGORY: Record<
  string,
  'system' | 'clash' | 'basic' | 'advanced'
> = {
  'settings.sections.system.title': 'system',
  'settings.sections.clash.title': 'clash',
  'settings.components.verge.basic.title': 'basic',
  'settings.components.verge.advanced.title': 'advanced',
}

/**
 * Global Cmd/Ctrl+K Omni-Palette unifying route navigation, core/proxy actions,
 * and deep links into every OS-applicable entry in settingsCatalog.
 */
export const AppConsoleOmniPalette = ({
  open,
  onOpenChange,
}: ConsoleOmniPaletteProps) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const mode = useThemeMode()
  const isDark = mode !== 'light'
  const { verge, mutateVerge, patchVerge } = useVerge()
  const { refreshClashConfig } = useAppRefreshers()
  const { indicator: systemProxyActive, toggleSystemProxy } =
    useSystemProxyState()
  const { runState, isTunModeAvailable, isLoading } = useSystemState()

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        !event.altKey &&
        event.key.toLowerCase() === 'k'
      ) {
        event.preventDefault()
        onOpenChange(!open)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, onOpenChange])

  const catalogEntries = useMemo(() => getPlatformSettingsCatalog(OS), [])

  const items = useMemo<OmniItem[]>(() => {
    const navGroup = t('layout.components.navigation.tabs.home')
    const navCommands: OmniItem[] = navItems.map((item) => ({
      id: `nav:${item.path}`,
      group: navGroup,
      title: t(item.label),
      subtitle: item.path,
      keywords: [item.path],
      icon: item.icon[0],
      onSelect: () => {
        void navigate(item.path)
      },
    }))

    const actionsGroup = t('proxies.page.title.default')
    const actionCommands: OmniItem[] = [
      {
        id: 'action:sysproxy',
        group: actionsGroup,
        title: t('settings.sections.system.toggles.systemProxy'),
        subtitle: systemProxyActive
          ? t('shared.statuses.enabled')
          : t('shared.statuses.disabled'),
        keywords: ['system proxy', 'sysproxy', '系统代理'],
        icon: <ComputerRounded fontSize="small" />,
        onSelect: () => {
          const next = !systemProxyActive
          if (next && !isLoading && runState.mode === 'NotRunning') {
            showNotice.error('settings.feedback.errors.sysproxy.coreNotReady')
            return
          }
          void toggleSystemProxy(next).catch(showNotice.error)
        },
      },
      {
        id: 'action:tun',
        group: actionsGroup,
        title: t('settings.sections.system.toggles.tunMode'),
        subtitle: verge?.enable_tun_mode
          ? t('shared.statuses.enabled')
          : t('shared.statuses.disabled'),
        keywords: ['tun', '虚拟网卡'],
        icon: <TroubleshootRounded fontSize="small" />,
        onSelect: () => {
          const next = !(verge?.enable_tun_mode ?? false)
          if (next && !isTunModeAvailable) {
            requestService({
              reason: 'tunNeedsService',
              restore: { enable_tun_mode: next },
            })
            return
          }
          mutateVerge((prev) => ({ ...prev, enable_tun_mode: next }))
          void patchVerge({ enable_tun_mode: next }).catch(showNotice.error)
        },
      },
      ...(['rule', 'global', 'direct'] as const).map((proxyMode) => ({
        id: `action:mode:${proxyMode}`,
        group: actionsGroup,
        title: t(`proxies.page.modes.${proxyMode}`),
        keywords: ['mode', proxyMode, '模式'],
        icon: <RouterRounded fontSize="small" />,
        onSelect: () => {
          void mutate(() => patchClashMode(proxyMode), {
            id: 'patch-clash-mode',
            errorNotice: false,
          })
            .then(() => refreshClashConfig())
            .catch(showNotice.error)
        },
      })),
      {
        id: 'action:theme',
        group: actionsGroup,
        title: isDark
          ? t('settings.sections.appearance.light')
          : t('settings.sections.appearance.dark'),
        keywords: ['theme', 'dark', 'light', '主题'],
        icon: isDark ? (
          <LightModeRounded fontSize="small" />
        ) : (
          <DarkModeRounded fontSize="small" />
        ),
        onSelect: () => {
          void patchVerge({ theme_mode: isDark ? 'light' : 'dark' })
        },
      },
      {
        id: 'action:lightweight',
        group: actionsGroup,
        title: t('home.page.tooltips.lightweightMode'),
        keywords: ['lightweight', 'lite', '轻量模式'],
        icon: <HistoryEduOutlined fontSize="small" />,
        onSelect: () => {
          void mutate(() => entry_lightweight_mode(), {
            id: 'entry-lightweight-mode',
            errorNotice: false,
          })
        },
      },
      {
        id: 'action:restart-core',
        group: actionsGroup,
        title: t('proxies.page.empty.actions.restartCore'),
        keywords: ['restart', 'core', 'mihomo', '重启'],
        icon: <RestartAltRounded fontSize="small" />,
        onSelect: () => {
          void mutate(() => restartCore(), { id: 'restart-core' })
        },
      },
    ]

    const settingsGroup = t('settings.page.title')
    const settingCommands: OmniItem[] = catalogEntries.map((entry) => ({
      id: `setting:${entry.id}`,
      group: settingsGroup,
      title: t(entry.name),
      subtitle: `${t(entry.section)} / ${t(entry.path)}`,
      keywords: [t(entry.name, { lng: 'en' }), entry.aliases],
      icon: <SettingsRounded fontSize="small" />,
      onSelect: () => {
        void navigate('/settings', {
          state: {
            section: SECTION_KEY_TO_CATEGORY[entry.section] ?? 'system',
            locateEntryId: entry.id,
          },
        })
      },
    }))

    return [...navCommands, ...actionCommands, ...settingCommands]
  }, [
    catalogEntries,
    isDark,
    isLoading,
    isTunModeAvailable,
    mutateVerge,
    navigate,
    patchVerge,
    refreshClashConfig,
    runState.mode,
    systemProxyActive,
    t,
    toggleSystemProxy,
    verge?.enable_tun_mode,
  ])

  const shortcutHint = OS === 'macos' ? '⌘K' : 'Ctrl+K'

  return (
    <ConsoleOmniPalette
      open={open}
      onClose={() => onOpenChange(false)}
      items={items}
      placeholder={`${t('shared.placeholders.filter')} (${shortcutHint})`}
      emptyText={t('settings.search.empty')}
    />
  )
}
