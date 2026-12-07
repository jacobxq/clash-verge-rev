import {
  HelpOutlineRounded,
  SettingsOutlined,
  SpeedOutlined,
} from '@mui/icons-material'
import {
  Box,
  Checkbox,
  FormControlLabel,
  FormGroup,
  IconButton,
  Skeleton,
  Tooltip,
} from '@mui/material'
import { useLockFn } from 'ahooks'
import { Suspense, lazy, useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { BaseDialog, BasePage } from '@/components/base'
import { CurrentProxyCard } from '@/components/home/current-proxy-card'
import { EnhancedCard } from '@/components/home/enhanced-card'
import { EnhancedTrafficStats } from '@/components/home/enhanced-traffic-stats'
import { HomeProfileCard } from '@/components/home/home-profile-card'
import { useProfiles } from '@/hooks/use-profiles'
import { useVerge } from '@/hooks/use-verge'
import { showNotice } from '@/services/notice-service'
import { ConsoleTabs, type ConsoleTabOption } from '@/ui/console'
import { openExternalUrl } from '@/utils/open-external-url'

const preloadIpInfoCard = () =>
  import('@/components/home/ip-info-card').then((module) => ({
    default: module.IpInfoCard,
  }))
const preloadClashInfoCard = () =>
  import('@/components/home/clash-info-card').then((module) => ({
    default: module.ClashInfoCard,
  }))
const preloadSystemInfoCard = () =>
  import('@/components/home/system-info-card').then((module) => ({
    default: module.SystemInfoCard,
  }))

const LazyIpInfoCard = lazy(preloadIpInfoCard)
const LazyClashInfoCard = lazy(preloadClashInfoCard)
const LazySystemInfoCard = lazy(preloadSystemInfoCard)

// Used by bootstrap to initiate optional card imports without blocking render.
// eslint-disable-next-line react-refresh/only-export-components
export const preloadHomePageCards = () =>
  Promise.all([
    preloadIpInfoCard().catch(() => {}),
    preloadClashInfoCard().catch(() => {}),
    preloadSystemInfoCard().catch(() => {}),
  ])

// 定义首页卡片设置接口
interface HomeCardsSettings {
  profile: boolean
  proxy: boolean
  traffic: boolean
  info: boolean
  clashinfo: boolean
  systeminfo: boolean
  ip: boolean
  [key: string]: boolean
}

const DEFAULT_HOME_CARDS: HomeCardsSettings = {
  info: false,
  profile: true,
  proxy: true,
  traffic: true,
  clashinfo: true,
  systeminfo: true,
  ip: true,
}

const serializeCardFlags = (cards: HomeCardsSettings) =>
  Object.keys(cards)
    .sort()
    .map((key) => `${key}:${cards[key] ? 1 : 0}`)
    .join('|')

interface HomeSettingsDialogProps {
  onClose: () => void
  homeCards: HomeCardsSettings
}

const HomeSettingsDialog = ({
  onClose,
  homeCards,
}: HomeSettingsDialogProps) => {
  const { t } = useTranslation()
  const [cards, setCards] = useState<HomeCardsSettings>(homeCards)
  const { patchVerge } = useVerge()

  const handleToggle = (key: string) => {
    setCards((prev) => ({
      ...prev,
      [key]: !prev[key],
    }))
  }

  const handleSave = async () => {
    await patchVerge({ home_cards: cards })
    onClose()
  }

  return (
    <BaseDialog
      open
      presentation="drawer"
      drawerMode="overlay"
      drawerWidth="narrow"
      title={t('home.page.settings.title')}
      okBtn={t('shared.actions.save')}
      cancelBtn={t('shared.actions.cancel')}
      onOk={() => void handleSave()}
      onCancel={onClose}
      onClose={onClose}
    >
      <FormGroup>
        <FormControlLabel
          control={
            <Checkbox
              checked={cards.profile || false}
              onChange={() => handleToggle('profile')}
            />
          }
          label={t('home.page.settings.cards.profile')}
        />
        <FormControlLabel
          control={
            <Checkbox
              checked={cards.proxy || false}
              onChange={() => handleToggle('proxy')}
            />
          }
          label={t('home.page.settings.cards.currentProxy')}
        />
        <FormControlLabel
          control={
            <Checkbox
              checked={cards.traffic || false}
              onChange={() => handleToggle('traffic')}
            />
          }
          label={t('home.page.settings.cards.traffic')}
        />
        <FormControlLabel
          control={
            <Checkbox
              checked={cards.ip || false}
              onChange={() => handleToggle('ip')}
            />
          }
          label={t('home.page.settings.cards.ip')}
        />
        <FormControlLabel
          control={
            <Checkbox
              checked={cards.clashinfo || false}
              onChange={() => handleToggle('clashinfo')}
            />
          }
          label={t('home.page.settings.cards.clashInfo')}
        />
        <FormControlLabel
          control={
            <Checkbox
              checked={cards.systeminfo || false}
              onChange={() => handleToggle('systeminfo')}
            />
          }
          label={t('home.page.settings.cards.systemInfo')}
        />
      </FormGroup>
    </BaseDialog>
  )
}

const DiagnosticsDeck = ({
  showClash,
  showSystem,
}: {
  showClash: boolean
  showSystem: boolean
}) => {
  const { t } = useTranslation()
  const [tab, setTab] = useState<'clash' | 'system'>('clash')

  const tabOptions: ConsoleTabOption<'clash' | 'system'>[] = useMemo(
    () => [
      { value: 'clash', label: t('home.page.settings.cards.clashInfo') },
      { value: 'system', label: t('home.page.settings.cards.systemInfo') },
    ],
    [t],
  )

  if (showClash && !showSystem) {
    return (
      <Suspense fallback={<Skeleton variant="rectangular" height={200} />}>
        <LazyClashInfoCard />
      </Suspense>
    )
  }

  if (!showClash && showSystem) {
    return (
      <Suspense fallback={<Skeleton variant="rectangular" height={200} />}>
        <LazySystemInfoCard />
      </Suspense>
    )
  }

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ mb: 1, alignSelf: 'flex-start' }}>
        <ConsoleTabs
          variant="underline"
          size="xs"
          options={tabOptions}
          value={tab}
          onChange={setTab}
        />
      </Box>
      <Box sx={{ flex: 1 }}>
        <Suspense fallback={<Skeleton variant="rectangular" height={200} />}>
          {tab === 'clash' ? <LazyClashInfoCard /> : <LazySystemInfoCard />}
        </Suspense>
      </Box>
    </Box>
  )
}

const HomePage = () => {
  const { t } = useTranslation()
  const { verge } = useVerge()
  const { current, mutateProfiles } = useProfiles()

  const [settingsOpen, setSettingsOpen] = useState(false)

  const homeCards =
    (verge?.home_cards as HomeCardsSettings | undefined) ?? DEFAULT_HOME_CARDS

  const toGithubDoc = useLockFn(() =>
    openExternalUrl('https://clash-verge-rev.github.io/index.html').catch(
      showNotice.error,
    ),
  )

  const openSettings = useCallback(() => {
    setSettingsOpen(true)
  }, [])

  const showClashDiag = Boolean(homeCards.clashinfo)
  const showSystemDiag = Boolean(homeCards.systeminfo)
  const showDiag = showClashDiag || showSystemDiag
  const hasLeftColumn = Boolean(homeCards.traffic || homeCards.ip)
  const hasRightColumn = Boolean(homeCards.proxy || showDiag)
  const hasBothColumns = hasLeftColumn && hasRightColumn

  const cockpitContent = useMemo(
    () => (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        {/* Top Subscription Status Ribbon */}
        {homeCards.profile && (
          <HomeProfileCard
            current={current}
            onProfileUpdated={mutateProfiles}
          />
        )}

        {/* Asymmetric 2-Column Cockpit: Telemetry & Probes (Left 1.55fr) + Active Proxy & Diagnostics (Right 1fr) */}
        {(hasLeftColumn || hasRightColumn) && (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: hasBothColumns
                ? { xs: '1fr', lg: 'minmax(0, 1.55fr) minmax(0, 1fr)' }
                : '1fr',
              gap: 1.5,
              alignItems: 'start',
            }}
          >
            {hasLeftColumn && (
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1.5,
                  minWidth: 0,
                }}
              >
                {homeCards.traffic && (
                  <EnhancedCard
                    title={t('home.page.cards.trafficStats')}
                    icon={<SpeedOutlined />}
                    iconColor="secondary"
                  >
                    <EnhancedTrafficStats />
                  </EnhancedCard>
                )}

                {homeCards.ip && (
                  <Suspense
                    fallback={<Skeleton variant="rectangular" height={200} />}
                  >
                    <LazyIpInfoCard />
                  </Suspense>
                )}
              </Box>
            )}

            {hasRightColumn && (
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1.5,
                  minWidth: 0,
                }}
              >
                {homeCards.proxy && <CurrentProxyCard />}
                {showDiag && (
                  <DiagnosticsDeck
                    showClash={showClashDiag}
                    showSystem={showSystemDiag}
                  />
                )}
              </Box>
            )}
          </Box>
        )}
      </Box>
    ),
    [
      current,
      hasBothColumns,
      hasLeftColumn,
      hasRightColumn,
      homeCards.ip,
      homeCards.profile,
      homeCards.proxy,
      homeCards.traffic,
      mutateProfiles,
      showClashDiag,
      showDiag,
      showSystemDiag,
      t,
    ],
  )

  return (
    <BasePage
      title={t('home.page.title')}
      header={
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Tooltip title={t('home.page.tooltips.manual')} arrow>
            <IconButton onClick={toGithubDoc} size="small" color="inherit">
              <HelpOutlineRounded fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title={t('home.page.tooltips.settings')} arrow>
            <IconButton onClick={openSettings} size="small" color="inherit">
              <SettingsOutlined fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      }
    >
      {cockpitContent}

      {settingsOpen && (
        <HomeSettingsDialog
          key={serializeCardFlags(homeCards)}
          onClose={() => setSettingsOpen(false)}
          homeCards={homeCards}
        />
      )}
    </BasePage>
  )
}

export default HomePage
