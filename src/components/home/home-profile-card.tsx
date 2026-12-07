import {
  CloudUploadOutlined,
  DnsOutlined,
  EventOutlined,
  LaunchOutlined,
  SpeedOutlined,
  StorageOutlined,
  UpdateOutlined,
} from '@mui/icons-material'
import {
  Box,
  Button,
  LinearProgress,
  Link,
  Stack,
  Typography,
  alpha,
  keyframes,
  useTheme,
} from '@mui/material'
import { useLockFn } from 'ahooks'
import dayjs from 'dayjs'
import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'

import { useAppRefreshers } from '@/providers/app-data-context'
import { updateProfile } from '@/services/cmds'
import { mutate } from '@/services/mutate'
import { showNotice } from '@/services/notice-service'
import { ConsoleBadge } from '@/ui/console'
import { isValidUrl } from '@/utils/network'
import { openExternalUrl } from '@/utils/open-external-url'
import parseTraffic from '@/utils/parse-traffic'

import { EnhancedCard } from './enhanced-card'

// 定义旋转动画
const round = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
`

// 辅助函数解析URL和过期时间
const parseUrl = (url?: string) => {
  if (!url) return '-'
  if (isValidUrl(url)) return new URL(url).host
  return 'local'
}

const parseExpire = (expire?: number) => {
  if (!expire) return '-'
  return dayjs(expire * 1000).format('YYYY-MM-DD')
}

const openProfileHome = (url: string) => {
  void openExternalUrl(url).catch(showNotice.error)
}

type ProfileItem = IProfileItem

interface HomeProfileCardProps {
  current: ProfileItem | null | undefined
  onProfileUpdated?: () => void
}

// 提取独立组件减少主组件复杂度
const ProfileDetails = ({
  current,
  onUpdateProfile,
  updating,
}: {
  current: ProfileItem
  onUpdateProfile: () => void
  updating: boolean
}) => {
  const { t } = useTranslation()
  const theme = useTheme()

  const usedTraffic = useMemo(() => {
    if (!current.extra) return 0
    return current.extra.upload + current.extra.download
  }, [current.extra])

  const trafficPercentage = useMemo(() => {
    if (!current.extra || !current.extra.total || current.extra.total <= 0)
      return 0
    return Math.min(Math.round((usedTraffic / current.extra.total) * 100), 100)
  }, [current.extra, usedTraffic])

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: '1fr',
          md: current.extra
            ? 'minmax(0, 1.1fr) minmax(0, 1.3fr) auto'
            : 'minmax(0, 1fr) auto',
        },
        alignItems: 'center',
        gap: 1.5,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          flexWrap: 'wrap',
          minWidth: 0,
        }}
      >
        {current.url && (
          <Stack
            direction="row"
            spacing={0.75}
            sx={{ alignItems: 'center', minWidth: 0 }}
          >
            <DnsOutlined
              sx={{ fontSize: 16, color: 'text.secondary', flexShrink: 0 }}
            />
            <Typography
              variant="body2"
              color="text.secondary"
              noWrap
              sx={{
                display: 'flex',
                alignItems: 'center',
                fontSize: 'var(--text-sm)',
              }}
            >
              <span style={{ flexShrink: 0 }}>{t('shared.labels.from')}: </span>
              {current.home ? (
                <Link
                  component="button"
                  onClick={() => current.home && openProfileHome(current.home)}
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    minWidth: 0,
                    maxWidth: 220,
                    ml: 0.5,
                    fontWeight: 600,
                  }}
                  title={parseUrl(current.url)}
                >
                  <Typography
                    component="span"
                    sx={{
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      minWidth: 0,
                      fontSize: 'inherit',
                    }}
                  >
                    {parseUrl(current.url)}
                  </Typography>
                  <LaunchOutlined
                    fontSize="inherit"
                    sx={{
                      ml: 0.4,
                      fontSize: '0.8rem',
                      opacity: 0.7,
                      flexShrink: 0,
                    }}
                  />
                </Link>
              ) : (
                <Typography
                  component="span"
                  sx={{
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    minWidth: 0,
                    ml: 0.5,
                    fontWeight: 600,
                    fontSize: 'inherit',
                  }}
                  title={parseUrl(current.url)}
                >
                  {parseUrl(current.url)}
                </Typography>
              )}
            </Typography>
          </Stack>
        )}

        {current.extra && current.extra.expire > 0 && (
          <Stack direction="row" spacing={0.6} sx={{ alignItems: 'center' }}>
            <EventOutlined sx={{ fontSize: 16, color: 'text.secondary' }} />
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ fontSize: 'var(--text-sm)' }}
            >
              {t('shared.labels.expireTime')}:{' '}
              <Box
                component="span"
                className="tabular-nums"
                sx={{ fontWeight: 600, color: 'text.primary' }}
              >
                {parseExpire(current.extra.expire)}
              </Box>
            </Typography>
          </Stack>
        )}
      </Box>

      {current.extra && (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 0.5,
            minWidth: 0,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1,
            }}
          >
            <Stack
              direction="row"
              spacing={0.6}
              sx={{ alignItems: 'center', minWidth: 0 }}
            >
              <SpeedOutlined sx={{ fontSize: 16, color: 'text.secondary' }} />
              <Typography
                variant="body2"
                color="text.secondary"
                noWrap
                sx={{ fontSize: 'var(--text-sm)' }}
              >
                {t('shared.labels.usedTotal')}:{' '}
                <Box
                  component="span"
                  className="tabular-nums"
                  sx={{ fontWeight: 600, color: 'text.primary' }}
                >
                  {parseTraffic(usedTraffic)} /{' '}
                  {parseTraffic(current.extra.total)}
                </Box>
              </Typography>
            </Stack>
            <Typography
              variant="caption"
              className="tabular-nums"
              color="text.secondary"
              sx={{ fontWeight: 700, flexShrink: 0 }}
            >
              {trafficPercentage}%
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={trafficPercentage}
            sx={{
              height: 6,
              borderRadius: 9999,
              backgroundColor: alpha(theme.palette.primary.main, 0.12),
            }}
          />
        </Box>
      )}

      {current.updated && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: { xs: 'flex-start', md: 'flex-end' },
          }}
        >
          <ConsoleBadge
            tone="neutral"
            size="xs"
            icon={
              <UpdateOutlined
                sx={{
                  fontSize: 14,
                  animation: updating
                    ? `${round} 1.5s linear infinite`
                    : 'none',
                }}
              />
            }
            label={t('shared.labels.updateTime')}
            value={dayjs(current.updated * 1000).format('YYYY-MM-DD HH:mm')}
            onClick={onUpdateProfile}
          />
        </Box>
      )}
    </Box>
  )
}

// 提取空配置组件
const EmptyProfile = ({ onClick }: { onClick: () => void }) => {
  const { t } = useTranslation()

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1.5,
        py: 1.5,
        px: 2,
        cursor: 'pointer',
        '&:hover': { bgcolor: 'var(--cs-hover)' },
        borderRadius: 'var(--cs-radius-sm)',
      }}
      onClick={onClick}
    >
      <CloudUploadOutlined
        sx={{ fontSize: 32, color: 'primary.main', flexShrink: 0 }}
      />
      <Box>
        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
          {t('profiles.page.actions.import')} {t('profiles.page.title')}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t('profiles.components.card.labels.clickToImport')}
        </Typography>
      </Box>
    </Box>
  )
}

export const HomeProfileCard = ({
  current,
  onProfileUpdated,
}: HomeProfileCardProps) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { refreshAll } = useAppRefreshers()

  // 更新当前订阅
  const [updating, setUpdating] = useState(false)

  const onUpdateProfile = useLockFn(async () => {
    if (!current?.uid) return

    setUpdating(true)
    try {
      await mutate(
        () => updateProfile(current.uid!, current.option ?? undefined),
        {
          id: `update-profile:${current.uid}`,
          errorNotice: false,
        },
      )
      onProfileUpdated?.()

      // 刷新首页数据
      refreshAll()
    } catch (err) {
      showNotice.error(err, 3000)
    } finally {
      setUpdating(false)
    }
  })

  // 导航到订阅页面
  const goToProfiles = useCallback(() => {
    navigate('/profile')
  }, [navigate])

  // 卡片标题
  const cardTitle = useMemo(() => {
    if (!current) return t('profiles.page.title')

    if (!current.home) return current.name

    return (
      <Link
        component="button"
        variant="h6"
        onClick={() => current.home && openProfileHome(current.home)}
        sx={{
          color: 'inherit',
          textDecoration: 'none',
          display: 'flex',
          alignItems: 'center',
          minWidth: 0,
          maxWidth: '100%',
          fontWeight: 'medium',
          fontSize: 18,
          '& > span': {
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            flex: 1,
          },
        }}
        title={current.name!}
      >
        <span>{current.name}</span>
        <LaunchOutlined
          fontSize="inherit"
          sx={{
            ml: 0.5,
            fontSize: '0.8rem',
            opacity: 0.7,
            flexShrink: 0,
          }}
        />
      </Link>
    )
  }, [current, t])

  // 卡片操作按钮
  const cardAction = useMemo(() => {
    if (!current) return null

    return (
      <Button
        variant="outlined"
        size="small"
        onClick={goToProfiles}
        endIcon={<StorageOutlined fontSize="small" />}
        sx={{ borderRadius: 1.5 }}
      >
        {t('layout.components.navigation.tabs.profiles')}
      </Button>
    )
  }, [current, goToProfiles, t])

  return (
    <EnhancedCard
      title={cardTitle}
      icon={<CloudUploadOutlined />}
      iconColor="info"
      action={cardAction}
    >
      {current ? (
        <ProfileDetails
          current={current}
          onUpdateProfile={onUpdateProfile}
          updating={updating}
        />
      ) : (
        <EmptyProfile onClick={goToProfiles} />
      )}
    </EnhancedCard>
  )
}
