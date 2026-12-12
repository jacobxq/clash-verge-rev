import {
  ArrowDownwardRounded,
  ArrowUpwardRounded,
  ComputerRounded,
  MemoryRounded,
  SettingsOutlined,
  TroubleshootRounded,
} from '@mui/icons-material'
import { Box, IconButton, Popover, Tooltip, Typography } from '@mui/material'
import { useLockFn } from 'ahooks'
import { useMemo, useState, type MouseEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'

import { useDisplayedMixedPort } from '@/hooks/use-displayed-mixed-port'
import { useMemoryData } from '@/hooks/use-memory-data'
import { useProfiles } from '@/hooks/use-profiles'
import { useSystemProxyState } from '@/hooks/use-system-proxy-state'
import { useSystemState } from '@/hooks/use-system-state'
import { useTrafficData } from '@/hooks/use-traffic-data'
import { useVerge } from '@/hooks/use-verge'
import { useVisibility } from '@/hooks/use-visibility'
import {
  useAppRefreshers,
  useClashConfigData,
} from '@/providers/app-data-context'
import { patchClashMode } from '@/services/cmds'
import { mutate } from '@/services/mutate'
import { showNotice } from '@/services/notice-service'
import { requestService } from '@/services/service-request'
import { ConsoleBadge, ConsoleTabs, type ConsoleTabOption } from '@/ui/console'
import getSystem from '@/utils/get-system'
import parseTraffic from '@/utils/parse-traffic'

import { LayoutTraffic } from './layout-traffic'

const OS = getSystem()
const QUICK_MODES = ['rule', 'global', 'direct'] as const
type QuickMode = (typeof QUICK_MODES)[number]

/**
 * Persistent 36px bottom telemetry & control dock providing 1-click System Proxy
 * and TUN toggles, global proxy mode switching, active profile/core anchor,
 * and live throughput popover.
 */
export const ConsoleStatusDock = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { verge, mutateVerge, patchVerge } = useVerge()
  const { clashConfig } = useClashConfigData()
  const { refreshClashConfig } = useAppRefreshers()
  const { indicator: systemProxyActive, toggleSystemProxy } =
    useSystemProxyState()
  const { runState, isTunModeAvailable, isLoading } = useSystemState()
  const { current: currentProfile } = useProfiles()
  const displayedMixedPort = useDisplayedMixedPort()
  const pageVisible = useVisibility()

  const displayMemory = verge?.enable_memory_usage ?? true
  const {
    response: { data: traffic },
  } = useTrafficData({ enabled: pageVisible })
  const {
    response: { data: memory },
  } = useMemoryData({ enabled: displayMemory && pageVisible })

  const [telemetryAnchor, setTelemetryAnchor] = useState<HTMLElement | null>(
    null,
  )

  const currentMode = (clashConfig?.mode?.toLowerCase() ?? 'rule') as QuickMode
  const normalizedMode: QuickMode = QUICK_MODES.includes(currentMode)
    ? currentMode
    : 'rule'

  const tunEnabled = Boolean(verge?.enable_tun_mode)
  const tunActive = Boolean(tunEnabled && isTunModeAvailable)
  const coreRunning = runState.mode !== 'NotRunning'

  const modeOptions: ConsoleTabOption<QuickMode>[] = useMemo(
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

  const handleToggleSysproxy = useLockFn(async () => {
    const next = !systemProxyActive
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

  const handleToggleTun = useLockFn(async () => {
    const next = !tunEnabled
    if (next && !isTunModeAvailable) {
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

  const [up, upUnit] = parseTraffic(traffic?.up || 0)
  const [down, downUnit] = parseTraffic(traffic?.down || 0)
  const [inuse, inuseUnit] = parseTraffic(memory?.inuse || 0)

  return (
    <footer className="cs-dock">
      <div className="cs-dock__left">
        {OS !== 'android' && (
          <ConsoleBadge
            size="xs"
            tone={systemProxyActive ? 'success' : 'neutral'}
            liveDot={systemProxyActive}
            active={systemProxyActive}
            icon={<ComputerRounded sx={{ fontSize: 13 }} />}
            label={t('settings.sections.system.toggles.systemProxy')}
            title={t('settings.sections.proxyControl.tooltips.systemProxy')}
            onClick={() => void handleToggleSysproxy()}
          />
        )}

        <ConsoleBadge
          size="xs"
          tone={
            tunActive
              ? 'success'
              : tunEnabled && !isTunModeAvailable
                ? 'warning'
                : 'neutral'
          }
          liveDot={tunActive}
          active={tunActive}
          icon={<TroubleshootRounded sx={{ fontSize: 13 }} />}
          label={t('settings.sections.system.toggles.tunMode')}
          title={t('settings.sections.proxyControl.tooltips.tunMode')}
          onClick={() => void handleToggleTun()}
        />

        <Tooltip title={t('home.components.systemInfo.actions.settings')}>
          <IconButton
            size="small"
            aria-label={t('home.components.systemInfo.actions.settings')}
            onClick={() => void navigate('/settings')}
            sx={{ width: 24, height: 24, color: 'text.secondary' }}
          >
            <SettingsOutlined sx={{ fontSize: 14 }} />
          </IconButton>
        </Tooltip>

        <Box sx={{ display: { xs: 'none', sm: 'inline-flex' }, ml: 0.5 }}>
          <ConsoleTabs
            size="xs"
            options={modeOptions}
            value={normalizedMode}
            onChange={(mode) => void handleModeChange(mode)}
            ariaLabel={t('home.page.settings.cards.proxyMode')}
          />
        </Box>
      </div>

      <div className="cs-dock__center">
        <Box
          component="button"
          type="button"
          onClick={() => void navigate('/profile')}
          sx={{
            display: { xs: 'none', md: 'inline-flex' },
            alignItems: 'center',
            gap: 0.75,
            maxWidth: 320,
            px: 1.1,
            py: 0.25,
            borderRadius: 'var(--cs-radius-pill)',
            border: '1px solid var(--cs-border-subtle)',
            backgroundColor: 'var(--cs-surface)',
            cursor: 'pointer',
            '&:hover': {
              borderColor: 'var(--cs-border-default)',
            },
          }}
        >
          <Box
            component="span"
            className={coreRunning ? 'cv-live-dot' : undefined}
            sx={{
              width: 6.5,
              height: 6.5,
              borderRadius: '50%',
              bgcolor: coreRunning
                ? 'var(--success-main)'
                : 'var(--error-main)',
              flexShrink: 0,
            }}
          />
          <Typography
            component="span"
            noWrap
            sx={{
              fontSize: 'var(--text-xs)',
              fontWeight: 600,
              color: 'var(--cs-text-primary)',
            }}
          >
            {currentProfile?.name ?? t('home.page.settings.cards.profile')}
          </Typography>
          <Typography
            component="span"
            className="tabular-nums"
            noWrap
            sx={{
              fontSize: '10.5px',
              fontFamily: 'var(--font-mono)',
              color: 'var(--cs-text-muted)',
              flexShrink: 0,
            }}
          >
            {runState.mode} · :{displayedMixedPort}
          </Typography>
        </Box>
      </div>

      <div className="cs-dock__right">
        {pageVisible && (
          <Box
            component="button"
            type="button"
            className="tabular-nums"
            onClick={(event: MouseEvent<HTMLButtonElement>) =>
              setTelemetryAnchor(event.currentTarget)
            }
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.9,
              height: 24,
              px: 1,
              borderRadius: 'var(--cs-radius-pill)',
              border: '1px solid var(--cs-border-subtle)',
              backgroundColor: 'var(--cs-surface)',
              color: 'var(--cs-text-secondary)',
              fontFamily: 'var(--font-sans)',
              fontSize: 'var(--text-xs)',
              fontWeight: 600,
              cursor: 'pointer',
              '&:hover': {
                borderColor: 'var(--cs-border-default)',
                color: 'var(--cs-text-primary)',
              },
            }}
          >
            <Box
              component="span"
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.25,
                color:
                  (traffic?.up || 0) > 0
                    ? 'var(--secondary-main)'
                    : 'var(--cs-text-muted)',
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
                gap: 0.25,
                color:
                  (traffic?.down || 0) > 0
                    ? 'var(--cs-accent)'
                    : 'var(--cs-text-muted)',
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
                  gap: 0.3,
                  pl: 0.5,
                  borderLeft: '1px solid var(--cs-border-subtle)',
                  color: 'var(--cs-text-secondary)',
                }}
              >
                <MemoryRounded sx={{ fontSize: 12 }} />
                {inuse} {inuseUnit}
              </Box>
            )}
          </Box>
        )}
      </div>

      <Popover
        open={Boolean(telemetryAnchor)}
        anchorEl={telemetryAnchor}
        onClose={() => setTelemetryAnchor(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        slotProps={{
          paper: {
            sx: {
              mb: 0.75,
              p: 1,
              width: 240,
              borderRadius: 'var(--cs-radius-md)',
              border: '1px solid var(--cs-border-default)',
              boxShadow: 'var(--cs-shadow-popover)',
            },
          },
        }}
      >
        <LayoutTraffic />
      </Popover>
    </footer>
  )
}
