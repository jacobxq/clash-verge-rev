import { Box, Button, Paper, Stack, Typography } from '@mui/material'
import { useLockFn } from 'ahooks'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'

import { useSystemState } from '@/hooks/use-system-state'
import { useAppRefreshers } from '@/providers/app-data-context'
import { openLogsDir, restartCore } from '@/services/cmds'
import { mutate } from '@/services/mutate'
import { ProxyStatusIllustration } from '@/ui/icons/illustrations'

import type { ProxyEmptyStateReason } from './proxy-empty-state-model'

interface Props {
  reason: ProxyEmptyStateReason
}

export const ProxyEmptyState = ({ reason }: Props) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { refreshProxy } = useAppRefreshers()
  const { mutateSystemState } = useSystemState()
  const [isRestarting, setIsRestarting] = useState(false)

  const handleRestart = useLockFn(async () => {
    setIsRestarting(true)
    try {
      await mutate(() => restartCore(), { id: 'restart-core' })
      await Promise.all([refreshProxy(), mutateSystemState()])
    } catch {
      // the funnel already notified
    } finally {
      setIsRestarting(false)
    }
  })

  const title =
    reason === 'no-subscriptions'
      ? t('proxies.page.empty.noSubscriptions.title')
      : reason === 'inactive-subscription'
        ? t('proxies.page.empty.inactiveSubscription.title')
        : reason === 'core-unavailable'
          ? t('proxies.page.empty.coreUnavailable.title')
          : t('proxies.page.empty.noProxyInfo.title')
  const description =
    reason === 'no-subscriptions'
      ? t('proxies.page.empty.noSubscriptions.description')
      : reason === 'inactive-subscription'
        ? t('proxies.page.empty.inactiveSubscription.description')
        : reason === 'core-unavailable'
          ? t('proxies.page.empty.coreUnavailable.description')
          : t('proxies.page.empty.noProxyInfo.description')
  const showProfiles =
    reason === 'no-subscriptions' ||
    reason === 'inactive-subscription' ||
    reason === 'no-proxy-info'
  const showCoreActions =
    reason === 'core-unavailable' || reason === 'no-proxy-info'

  return (
    <Box
      sx={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 3,
      }}
    >
      <Paper
        elevation={0}
        sx={{
          width: '100%',
          maxWidth: 460,
          p: 3,
          borderRadius: '14px',
          bgcolor: 'background.paper',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 1.25,
        }}
      >
        <ProxyStatusIllustration />
        <Typography variant="subtitle1" sx={{ fontWeight: 700, mt: 0.5 }}>
          {title}
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ lineHeight: 1.55 }}
        >
          {description}
        </Typography>

        <Stack
          direction="row"
          spacing={1}
          useFlexGap
          sx={{ mt: 1.5, flexWrap: 'wrap', justifyContent: 'center' }}
        >
          {showProfiles && (
            <Button
              size="small"
              variant="contained"
              onClick={() => navigate('/profile')}
            >
              {t('proxies.page.empty.actions.openProfiles')}
            </Button>
          )}

          {showCoreActions && (
            <>
              <Button
                size="small"
                variant="contained"
                loading={isRestarting}
                onClick={() => void handleRestart()}
              >
                {t('proxies.page.empty.actions.restartCore')}
              </Button>
              <Button
                size="small"
                variant="outlined"
                disabled={isRestarting}
                onClick={() => void openLogsDir()}
              >
                {t('proxies.page.empty.actions.openLogs')}
              </Button>
            </>
          )}
        </Stack>
      </Paper>
    </Box>
  )
}
