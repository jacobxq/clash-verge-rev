import {
  CodeRounded,
  DeleteOutlineRounded,
  EditNoteRounded,
  EditOutlined,
  FolderOpenRounded,
  HomeOutlined,
  PlayArrowRounded,
  QrCode2Rounded,
  RefreshRounded,
  RuleRounded,
  SettingsEthernetRounded,
  StorageRounded,
  UpdateRounded,
} from '@mui/icons-material'
import { Box, Button, Divider, LinearProgress, Typography } from '@mui/material'
import { useLockFn } from 'ahooks'
import dayjs from 'dayjs'
import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { BaseEmpty } from '@/components/base'
import { getNextUpdateTime } from '@/services/cmds'
import { ConsoleBadge } from '@/ui/console'
import { isValidUrl } from '@/utils/network'
import parseTraffic from '@/utils/parse-traffic'

export type ProfileItemAction =
  | 'home'
  | 'select'
  | 'shareQr'
  | 'editInfo'
  | 'editFile'
  | 'editRules'
  | 'editProxies'
  | 'editGroups'
  | 'extendConfig'
  | 'extendScript'
  | 'openFile'
  | 'update'
  | 'updateViaProxy'
  | 'delete'

interface ProfileInspectorProps {
  item: IProfileItem | null
  isActive: boolean
  isUpdating: boolean
  timerUpdateRevision: number
  completedUpdateRevision: number
  onAction: (uid: string, action: ProfileItemAction) => void
}

const parseHost = (url?: string) => {
  if (!url) return ''
  return isValidUrl(url) ? new URL(url).host : 'local file'
}

const parseExpireDate = (expire?: number) => {
  if (!expire) return '-'
  return dayjs(expire * 1000).format('YYYY-MM-DD')
}

/**
 * Right-hand profile workbench inspector surfacing all 14 profile actions and live schedule status.
 */
export const ProfileInspector = ({
  item,
  isActive,
  isUpdating,
  timerUpdateRevision,
  completedUpdateRevision,
  onAction,
}: ProfileInspectorProps) => {
  const { t } = useTranslation()
  const [showNextUpdate, setShowNextUpdate] = useState(false)
  const [nextUpdateText, setNextUpdateText] = useState('')

  const fetchNextUpdate = useCallback(async () => {
    if (!item?.uid) return
    if (
      item.option?.update_interval &&
      Number(item.option.update_interval) > 0
    ) {
      try {
        const nextTs = await getNextUpdateTime(item.uid)
        if (!nextTs) {
          setNextUpdateText(
            t('profiles.components.profileItem.status.noSchedule'),
          )
          return
        }
        const nextDate = dayjs(nextTs * 1000)
        const now = dayjs()
        if (nextDate.isBefore(now)) {
          setNextUpdateText(
            t('profiles.components.profileItem.status.lastUpdateFailed'),
          )
          return
        }
        const diffMins = nextDate.diff(now, 'minute')
        if (diffMins < 60) {
          setNextUpdateText(
            diffMins <= 0
              ? `${t('profiles.components.profileItem.status.nextUp')} <1m`
              : `${t('profiles.components.profileItem.status.nextUp')} ${diffMins}m`,
          )
        } else {
          const hours = Math.floor(diffMins / 60)
          const mins = diffMins % 60
          setNextUpdateText(
            `${t('profiles.components.profileItem.status.nextUp')} ${hours}h ${mins}m`,
          )
        }
      } catch {
        setNextUpdateText(t('profiles.components.profileItem.status.unknown'))
      }
    } else {
      setNextUpdateText(
        t('profiles.components.profileItem.status.autoUpdateDisabled'),
      )
    }
  }, [item?.option?.update_interval, item?.uid, t])

  const loadNextUpdate = useLockFn(fetchNextUpdate)

  useEffect(() => {
    if (showNextUpdate && item?.url) {
      void loadNextUpdate()
    }
  }, [
    completedUpdateRevision,
    item?.url,
    loadNextUpdate,
    showNextUpdate,
    timerUpdateRevision,
  ])

  if (!item || !item.uid) {
    return <BaseEmpty compact />
  }

  const uid = item.uid
  const hasUrl = Boolean(item.url)
  const hasHome = Boolean(item.home)
  const option = item.option
  const extra = item.extra
  const used = (extra?.upload ?? 0) + (extra?.download ?? 0)
  const total = extra?.total ?? 0
  const progress =
    total > 0 ? Math.min(Math.round((used * 100) / (total + 0.01)) + 1, 100) : 0

  const renderActionBtn = (
    action: ProfileItemAction,
    label: string,
    icon: React.ReactNode,
    opts?: {
      disabled?: boolean
      color?: 'primary' | 'error' | 'inherit'
      variant?: 'outlined' | 'contained'
    },
  ) => (
    <Button
      size="small"
      variant={opts?.variant ?? 'outlined'}
      color={opts?.color ?? 'inherit'}
      disabled={opts?.disabled}
      startIcon={icon}
      onClick={() => onAction(uid, action)}
      sx={{
        justifyContent: 'flex-start',
        px: 1.25,
        py: 0.7,
        fontSize: 'var(--text-sm)',
        fontWeight: 600,
        borderColor: 'var(--border-subtle)',
      }}
    >
      {label}
    </Button>
  )

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {/* Profile identity summary */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <ConsoleBadge
            size="xs"
            tone={isActive ? 'success' : 'neutral'}
            liveDot={isActive}
            label={
              isActive
                ? t('shared.statuses.enabled')
                : t('shared.statuses.disabled')
            }
          />
          {item.type && (
            <ConsoleBadge
              size="xs"
              tone="info"
              label={item.type.toUpperCase()}
            />
          )}
        </Box>

        <Typography
          sx={{
            fontSize: 'var(--text-base)',
            fontWeight: 700,
            color: 'var(--text-primary)',
            wordBreak: 'break-word',
          }}
        >
          {item.name}
        </Typography>

        <Typography
          sx={{
            fontSize: 'var(--text-xs)',
            color: 'var(--text-secondary)',
            wordBreak: 'break-word',
          }}
        >
          {item.desc || (hasUrl ? parseHost(item.url) : 'local file')}
        </Typography>

        {hasUrl && (
          <Box sx={{ mt: 0.5 }}>
            <ConsoleBadge
              size="xs"
              tone="neutral"
              icon={<UpdateRounded sx={{ fontSize: 13 }} />}
              label={
                showNextUpdate
                  ? nextUpdateText || '...'
                  : item.updated && item.updated > 0
                    ? `${t('shared.labels.updateTime')}: ${dayjs(item.updated * 1000).fromNow()}`
                    : '-'
              }
              title={
                showNextUpdate
                  ? t('profiles.components.profileItem.tooltips.showLast')
                  : t('profiles.components.profileItem.tooltips.showNext')
              }
              onClick={() => {
                if (!showNextUpdate) {
                  void loadNextUpdate()
                }
                setShowNextUpdate((prev) => !prev)
              }}
            />
          </Box>
        )}

        {extra && (
          <Box sx={{ mt: 0.75 }}>
            <Box
              className="tabular-nums"
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 'var(--text-xs)',
                color: 'var(--text-secondary)',
                mb: 0.5,
              }}
            >
              <span>
                {parseTraffic(used)} / {parseTraffic(total)}
              </span>
              <span>{parseExpireDate(extra.expire)}</span>
            </Box>
            <LinearProgress
              variant="determinate"
              value={progress}
              color={
                progress >= 90
                  ? 'error'
                  : progress >= 75
                    ? 'warning'
                    : 'primary'
              }
              sx={{
                height: 6,
                borderRadius: 9999,
                opacity: total > 0 ? 1 : 0,
              }}
            />
          </Box>
        )}
      </Box>

      <Divider />

      {/* Activation & Sync */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
        <Typography
          sx={{
            fontSize: 'var(--text-2xs)',
            fontWeight: 700,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            color: 'var(--text-muted)',
          }}
        >
          {t('profiles.components.menu.select')} &amp;{' '}
          {t('shared.actions.refresh')}
        </Typography>

        <Box
          sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0.75 }}
        >
          {renderActionBtn(
            'select',
            t('profiles.components.menu.select'),
            <PlayArrowRounded fontSize="small" />,
            { color: 'primary', variant: isActive ? 'outlined' : 'contained' },
          )}
          {renderActionBtn(
            'editInfo',
            t('profiles.components.menu.editInfo'),
            <EditOutlined fontSize="small" />,
          )}
          {hasUrl &&
            renderActionBtn(
              'update',
              t('profiles.components.menu.update'),
              <RefreshRounded fontSize="small" />,
              { disabled: isUpdating },
            )}
          {hasUrl &&
            renderActionBtn(
              'updateViaProxy',
              t('profiles.components.menu.updateViaProxy'),
              <RefreshRounded fontSize="small" />,
              { disabled: isUpdating },
            )}
          {hasUrl &&
            renderActionBtn(
              'shareQr',
              t('profiles.components.menu.shareQrCode'),
              <QrCode2Rounded fontSize="small" />,
            )}
          {hasUrl &&
            hasHome &&
            renderActionBtn(
              'home',
              t('profiles.components.menu.home'),
              <HomeOutlined fontSize="small" />,
            )}
        </Box>
      </Box>

      <Divider />

      {/* Configuration Layers Pipeline */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
        <Typography
          sx={{
            fontSize: 'var(--text-2xs)',
            fontWeight: 700,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            color: 'var(--text-muted)',
          }}
        >
          {t('profiles.components.menu.editFile')}
        </Typography>

        <Box
          sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0.75 }}
        >
          {renderActionBtn(
            'editFile',
            t('profiles.components.menu.editFile'),
            <EditNoteRounded fontSize="small" />,
          )}
          {renderActionBtn(
            'openFile',
            t('profiles.components.menu.openFile'),
            <FolderOpenRounded fontSize="small" />,
          )}
          {renderActionBtn(
            'editRules',
            t('profiles.components.menu.editRules'),
            <RuleRounded fontSize="small" />,
            { disabled: !option?.rules },
          )}
          {renderActionBtn(
            'editProxies',
            t('profiles.components.menu.editProxies'),
            <SettingsEthernetRounded fontSize="small" />,
            { disabled: !option?.proxies },
          )}
          {renderActionBtn(
            'editGroups',
            t('profiles.components.menu.editGroups'),
            <StorageRounded fontSize="small" />,
            { disabled: !option?.groups },
          )}
          {renderActionBtn(
            'extendConfig',
            t('profiles.components.menu.extendConfig'),
            <EditNoteRounded fontSize="small" />,
            { disabled: !option?.merge },
          )}
          {renderActionBtn(
            'extendScript',
            t('profiles.components.menu.extendScript'),
            <CodeRounded fontSize="small" />,
            { disabled: !option?.script },
          )}
        </Box>
      </Box>

      <Divider />

      {/* Danger action */}
      {renderActionBtn(
        'delete',
        t('shared.actions.delete'),
        <DeleteOutlineRounded fontSize="small" />,
        { color: 'error' },
      )}
    </Box>
  )
}
