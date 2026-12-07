import {
  ArrowDownwardRounded,
  ArrowUpwardRounded,
  ComputerRounded,
  DarkModeRounded,
  HistoryEduOutlined,
  KeyboardArrowDownRounded,
  LightModeRounded,
  MemoryRounded,
  SearchRounded,
  SettingsOutlined,
  SwapHorizRounded,
  TroubleshootRounded,
} from '@mui/icons-material'
import {
  Box,
  Button,
  IconButton,
  Popover,
  Tooltip,
  Typography,
} from '@mui/material'
import { useLockFn } from 'ahooks'
import { useCallback, useMemo, useState, type MouseEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'

import { Switch } from '@/components/base'
import { useMemoryData } from '@/hooks/use-memory-data'
import { useSystemProxyState } from '@/hooks/use-system-proxy-state'
import { useSystemState } from '@/hooks/use-system-state'
import { useTrafficData } from '@/hooks/use-traffic-data'
import { useVerge } from '@/hooks/use-verge'
import { useVisibility } from '@/hooks/use-visibility'
import {
  useAppRefreshers,
  useClashConfigData,
} from '@/providers/app-data-context'
import { entry_lightweight_mode, patchClashMode } from '@/services/cmds'
import { mutate } from '@/services/mutate'
import { showNotice } from '@/services/notice-service'
import { requestService } from '@/services/service-request'
import { toggleUiShellMode } from '@/ui/console'
import { BrandMark, BrandWordmark } from '@/ui/icons/brand-icons'
import {
  SegmentedControl,
  StatusPill,
  type SegmentedOption,
} from '@/ui/workbench'
import getSystem from '@/utils/get-system'
import parseTraffic from '@/utils/parse-traffic'

import { LayoutTraffic } from './layout-traffic'
import { UpdateButton } from './update-button'
import { WindowControls } from './window-controller'

interface WorkbenchTopBarProps {
  isDark: boolean
  decorated: boolean | null
  onOpenCommandPalette: () => void
}

const OS = getSystem()
const QUICK_MODES = ['rule', 'global', 'direct'] as const
type QuickMode = (typeof QUICK_MODES)[number]

/**
 * Unified 44px draggable title & telemetry bar owning global proxy protection, mode, Cmd/Ctrl+K, and updates.
 */
export const WorkbenchTopBar = ({
  isDark,
  decorated,
  onOpenCommandPalette,
}: WorkbenchTopBarProps) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { verge, mutateVerge, patchVerge } = useVerge()
  const { clashConfig } = useClashConfigData()
  const { refreshClashConfig } = useAppRefreshers()
  const { indicator: systemProxyActive, toggleSystemProxy } =
    useSystemProxyState()
  const { runState, isTunModeAvailable, isLoading } = useSystemState()
  const pageVisible = useVisibility()

  const displayMemory = verge?.enable_memory_usage ?? true
  const {
    response: { data: traffic },
  } = useTrafficData({ enabled: pageVisible })
  const {
    response: { data: memory },
  } = useMemoryData({ enabled: displayMemory && pageVisible })

  const [protectionAnchor, setProtectionAnchor] = useState<HTMLElement | null>(
    null,
  )
  const [telemetryAnchor, setTelemetryAnchor] = useState<HTMLElement | null>(
    null,
  )

  const currentMode = (clashConfig?.mode?.toLowerCase() ?? 'rule') as QuickMode
  const normalizedMode: QuickMode = QUICK_MODES.includes(currentMode)
    ? currentMode
    : 'rule'
  const tunActive = Boolean(verge?.enable_tun_mode && isTunModeAvailable)
  const isProtected = tunActive || systemProxyActive

  const modeOptions: SegmentedOption<QuickMode>[] = useMemo(
    () =>
      QUICK_MODES.map((mode) => ({
        value: mode,
        label: t(`proxies.page.modes.${mode}`),
      })),
    [t],
  )

  const handleModeChange = useLockFn(async (mode: QuickMode) => {
    if (mode === normalizedMode) return
    try {
      await mutate(() => patchClashMode(mode), {
        id: 'patch-clash-mode',
        errorNotice: false,
      })
      await refreshClashConfig()
    } catch (error) {
      showNotice.error(error)
    }
  })

  const handleToggleSysproxy = useLockFn(async (nextValue?: boolean) => {
    const next = nextValue ?? !systemProxyActive
    if (next && !isLoading && runState.mode === 'NotRunning') {
      showNotice.error('settings.feedback.errors.sysproxy.coreNotReady')
      return
    }
    try {
      await toggleSystemProxy(next)
    } catch (error) {
      showNotice.error(error)
    }
  })

  const handleToggleTun = useLockFn(async (nextValue?: boolean) => {
    const next = nextValue ?? !(verge?.enable_tun_mode ?? false)
    if (next && !isTunModeAvailable) {
      setProtectionAnchor(null)
      requestService({
        reason: 'tunNeedsService',
        restore: { enable_tun_mode: next },
      })
      return
    }
    try {
      mutateVerge((prev) => ({ ...prev, enable_tun_mode: next }))
      await patchVerge({ enable_tun_mode: next })
    } catch (error) {
      showNotice.error(error)
    }
  })

  const handleToggleThemeMode = useCallback(() => {
    void patchVerge({ theme_mode: isDark ? 'light' : 'dark' })
  }, [isDark, patchVerge])

  const handleEnterLightweight = useLockFn(async () => {
    await mutate(() => entry_lightweight_mode(), {
      id: 'entry-lightweight-mode',
      errorNotice: false,
    })
  })

  const [up, upUnit] = parseTraffic(traffic?.up || 0)
  const [down, downUnit] = parseTraffic(traffic?.down || 0)
  const [inuse, inuseUnit] = parseTraffic(memory?.inuse || 0)

  const protectionLabel = tunActive
    ? t('settings.sections.system.toggles.tunMode')
    : systemProxyActive
      ? t('settings.sections.system.toggles.systemProxy')
      : t('shared.statuses.disabled')

  const shortcutHint = OS === 'macos' ? '⌘K' : 'Ctrl K'

  return (
    <header className="wb-topbar" data-tauri-drag-region="true">
      {/* Left zone: macOS window controls, compact brand mark, protection pill, global mode */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          minWidth: 0,
        }}
        data-tauri-drag-region="true"
      >
        {decorated === false && OS === 'macos' && (
          <Box data-tauri-drag-region="false" sx={{ display: 'flex', mr: 0.5 }}>
            <WindowControls />
          </Box>
        )}

        <Box
          className="wb-topbar__brand"
          data-tauri-drag-region="true"
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.75,
            pr: 0.5,
          }}
        >
          <BrandMark isDark={isDark} size={22} />
          <Box sx={{ display: { xs: 'none', md: 'flex' } }}>
            <BrandWordmark />
          </Box>
        </Box>

        <Box data-tauri-drag-region="false" sx={{ display: 'flex' }}>
          <StatusPill
            tone={isProtected ? 'success' : 'neutral'}
            liveDot={isProtected}
            size="xs"
            label={protectionLabel}
            trailing={<KeyboardArrowDownRounded sx={{ fontSize: 14 }} />}
            onClick={(event: MouseEvent<HTMLButtonElement>) =>
              setProtectionAnchor(event.currentTarget)
            }
          />
        </Box>

        <Box
          data-tauri-drag-region="false"
          sx={{ display: { xs: 'none', sm: 'flex' } }}
        >
          <SegmentedControl
            size="xs"
            options={modeOptions}
            value={normalizedMode}
            onChange={(mode) => void handleModeChange(mode)}
            ariaLabel={t('home.page.settings.cards.proxyMode')}
          />
        </Box>
      </Box>

      {/* Center command palette trigger flanked by drag regions */}
      <Box
        sx={{
          flex: '1 1 auto',
          minWidth: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          px: 1,
        }}
        data-tauri-drag-region="true"
      >
        <Box
          component="button"
          type="button"
          data-tauri-drag-region="false"
          onClick={onOpenCommandPalette}
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1.5,
            width: '100%',
            maxWidth: 300,
            minWidth: 110,
            height: 28,
            px: 1.25,
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-subtle)',
            backgroundColor: 'var(--surface-card)',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            fontFamily: 'var(--font-sans)',
            fontSize: 'var(--text-xs)',
            transition:
              'border-color var(--dur-fast) var(--ease-standard), background-color var(--dur-fast) var(--ease-standard)',
            '&:hover': {
              borderColor: 'var(--border-default)',
              color: 'var(--text-primary)',
            },
          }}
        >
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.75,
              minWidth: 0,
            }}
          >
            <SearchRounded sx={{ fontSize: 14, flexShrink: 0 }} />
            <Typography
              component="span"
              noWrap
              sx={{ fontSize: 'var(--text-xs)', fontWeight: 500 }}
            >
              {t('shared.placeholders.filter')}
            </Typography>
          </Box>
          <Box
            component="kbd"
            sx={{
              px: 0.65,
              py: 0.15,
              borderRadius: '4px',
              border: '1px solid var(--border-subtle)',
              backgroundColor: 'var(--surface-subtle)',
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              fontWeight: 600,
              color: 'var(--text-muted)',
              flexShrink: 0,
            }}
          >
            {shortcutHint}
          </Box>
        </Box>
      </Box>

      {/* Right zone: telemetry ticker, persistent update pill, theme, lightweight, Win/Linux controls */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.75,
          flexShrink: 0,
        }}
        data-tauri-drag-region="false"
      >
        {pageVisible && (
          <Box
            component="button"
            type="button"
            className="tabular-nums"
            onClick={(event: MouseEvent<HTMLButtonElement>) =>
              setTelemetryAnchor(event.currentTarget)
            }
            sx={{
              display: { xs: 'none', md: 'inline-flex' },
              alignItems: 'center',
              gap: 1,
              height: 26,
              px: 1,
              borderRadius: 'var(--radius-pill)',
              border: '1px solid var(--border-subtle)',
              backgroundColor: 'var(--surface-card)',
              color: 'var(--text-secondary)',
              fontFamily: 'var(--font-sans)',
              fontSize: 'var(--text-xs)',
              fontWeight: 600,
              cursor: 'pointer',
              '&:hover': {
                borderColor: 'var(--border-default)',
                color: 'var(--text-primary)',
              },
            }}
          >
            <Box
              component="span"
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.35,
                color:
                  (traffic?.up || 0) > 0
                    ? 'var(--secondary-main)'
                    : 'var(--text-muted)',
              }}
            >
              <ArrowUpwardRounded sx={{ fontSize: 12 }} />
              {up} {upUnit}/s
            </Box>
            <Box
              component="span"
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.35,
                color:
                  (traffic?.down || 0) > 0
                    ? 'var(--primary-main)'
                    : 'var(--text-muted)',
              }}
            >
              <ArrowDownwardRounded sx={{ fontSize: 12 }} />
              {down} {downUnit}/s
            </Box>
            {displayMemory && (
              <Box
                component="span"
                sx={{
                  display: { xs: 'none', lg: 'inline-flex' },
                  alignItems: 'center',
                  gap: 0.35,
                  color: 'var(--text-secondary)',
                  pl: 0.5,
                  borderLeft: '1px solid var(--border-subtle)',
                }}
              >
                <MemoryRounded sx={{ fontSize: 12 }} />
                {inuse} {inuseUnit}
              </Box>
            )}
          </Box>
        )}

        <UpdateButton />

        <Tooltip
          title={
            isDark
              ? t('settings.sections.appearance.light')
              : t('settings.sections.appearance.dark')
          }
        >
          <IconButton
            size="small"
            onClick={handleToggleThemeMode}
            aria-label={
              isDark
                ? t('settings.sections.appearance.light')
                : t('settings.sections.appearance.dark')
            }
            sx={{
              width: 28,
              height: 28,
              borderRadius: '8px',
              color: 'text.secondary',
              '&:hover': {
                color: 'primary.main',
                bgcolor: 'var(--surface-hover)',
              },
            }}
          >
            {isDark ? (
              <LightModeRounded sx={{ fontSize: 16 }} />
            ) : (
              <DarkModeRounded sx={{ fontSize: 16 }} />
            )}
          </IconButton>
        </Tooltip>

        <Tooltip title={t('home.page.tooltips.lightweightMode')}>
          <IconButton
            size="small"
            onClick={() => void handleEnterLightweight()}
            aria-label={t('home.page.tooltips.lightweightMode')}
            sx={{
              width: 28,
              height: 28,
              borderRadius: '8px',
              color: 'text.secondary',
              '&:hover': {
                color: 'primary.main',
                bgcolor: 'var(--surface-hover)',
              },
            }}
          >
            <HistoryEduOutlined sx={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>

        <Tooltip title={t('settings.components.verge.layout.title')}>
          <IconButton
            size="small"
            onClick={() => toggleUiShellMode()}
            aria-label="Switch shell layout"
            sx={{
              width: 28,
              height: 28,
              borderRadius: '8px',
              color: 'text.secondary',
              '&:hover': {
                color: 'primary.main',
                bgcolor: 'var(--surface-hover)',
              },
            }}
          >
            <SwapHorizRounded sx={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>

        {decorated === false && OS !== 'macos' && (
          <Box sx={{ display: 'flex', ml: 0.25 }}>
            <WindowControls />
          </Box>
        )}
      </Box>

      {/* Protection Quick Switcher Popover */}
      <Popover
        open={Boolean(protectionAnchor)}
        anchorEl={protectionAnchor}
        onClose={() => setProtectionAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        slotProps={{
          paper: {
            sx: {
              mt: 0.75,
              p: 1.5,
              width: 268,
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-default)',
              boxShadow: 'var(--shadow-popover)',
            },
          },
        }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <ComputerRounded
                sx={{
                  fontSize: 17,
                  color: systemProxyActive ? 'success.main' : 'text.secondary',
                }}
              />
              <Typography sx={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>
                {t('settings.sections.system.toggles.systemProxy')}
              </Typography>
            </Box>
            <Switch
              checked={systemProxyActive}
              onChange={(_, checked) => void handleToggleSysproxy(checked)}
            />
          </Box>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <TroubleshootRounded
                sx={{
                  fontSize: 17,
                  color: tunActive ? 'success.main' : 'text.secondary',
                }}
              />
              <Typography sx={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>
                {t('settings.sections.system.toggles.tunMode')}
              </Typography>
            </Box>
            <Switch
              checked={Boolean(verge?.enable_tun_mode)}
              onChange={(_, checked) => void handleToggleTun(checked)}
            />
          </Box>

          <Box
            sx={{
              display: { xs: 'block', sm: 'none' },
              pt: 0.5,
              borderTop: '1px solid var(--border-subtle)',
            }}
          >
            <SegmentedControl
              fullWidth
              size="xs"
              options={modeOptions}
              value={normalizedMode}
              onChange={(mode) => void handleModeChange(mode)}
            />
          </Box>

          <Button
            size="small"
            variant="outlined"
            startIcon={<SettingsOutlined sx={{ fontSize: 15 }} />}
            onClick={() => {
              setProtectionAnchor(null)
              void navigate('/settings')
            }}
          >
            {t('home.components.systemInfo.actions.settings')}
          </Button>
        </Box>
      </Popover>

      {/* Telemetry Popover hosting interactive LayoutTraffic graph */}
      <Popover
        open={Boolean(telemetryAnchor)}
        anchorEl={telemetryAnchor}
        onClose={() => setTelemetryAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            sx: {
              mt: 0.75,
              p: 1,
              width: 240,
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-default)',
              boxShadow: 'var(--shadow-popover)',
            },
          },
        }}
      >
        <LayoutTraffic />
      </Popover>
    </header>
  )
}
