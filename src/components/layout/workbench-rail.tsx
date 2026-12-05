import { DragDropProvider, KeyboardSensor, PointerSensor } from '@dnd-kit/react'
import {
  ChevronLeftRounded,
  ChevronRightRounded,
  DragIndicatorRounded,
} from '@mui/icons-material'
import {
  alpha,
  Box,
  IconButton,
  List,
  Menu,
  MenuItem,
  Tooltip,
  Typography,
} from '@mui/material'
import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'

import { useDisplayedMixedPort } from '@/hooks/use-displayed-mixed-port'
import { useProfiles } from '@/hooks/use-profiles'
import { useSystemState } from '@/hooks/use-system-state'
import { useVerge } from '@/hooks/use-verge'
import { useNavMenuOrder } from '@/pages/_layout/hooks'
import { navItems } from '@/pages/_navigation'
import { useProxiesData, useRulesData } from '@/providers/app-data-context'
import { StatusPill } from '@/ui/workbench'

import { SortableItem } from '../base'

import { LayoutItem } from './layout-item'

type MenuContextPosition = { top: number; left: number }

interface WorkbenchRailProps {
  isCollapsed: boolean
}

const SENSORS = [PointerSensor, KeyboardSensor]

const NAV_CLUSTERS = [
  { id: 'control', paths: ['/', '/proxies'] },
  { id: 'configuration', paths: ['/profile', '/rules'] },
  { id: 'telemetry', paths: ['/connections', '/logs', '/settings'] },
] as const

/**
 * Grouped workspace navigation rail supporting collapse, dynamic badges, context menu, and custom ordering.
 */
export const WorkbenchRail = ({ isCollapsed }: WorkbenchRailProps) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { verge, mutateVerge, patchVerge } = useVerge()
  const { proxyView } = useProxiesData()
  const { profiles, current: currentProfile } = useProfiles()
  const { rules } = useRulesData()
  const { runState } = useSystemState()
  const displayedMixedPort = useDisplayedMixedPort()

  const [menuUnlocked, setMenuUnlocked] = useState(false)
  const [menuContextPosition, setMenuContextPosition] =
    useState<MenuContextPosition | null>(null)

  const navBadges = useMemo(() => {
    const visibleGroups = proxyView?.groups.filter((g) => !g.hidden) ?? []
    const proxyCount =
      visibleGroups.length === 1
        ? visibleGroups[0].members.length
        : visibleGroups.length > 0
          ? visibleGroups.length
          : undefined
    const profileCount = profiles?.items?.length || undefined
    const ruleCount = rules.length > 0 ? rules.length : undefined

    return new Map<string, number | undefined>([
      ['/proxies', proxyCount],
      ['/profile', profileCount],
      ['/rules', ruleCount],
    ])
  }, [profiles?.items?.length, proxyView?.groups, rules.length])

  const handleMenuOrderOptimisticUpdate = useCallback(
    (order: string[]) => {
      mutateVerge((prev) => (prev ? { ...prev, menu_order: order } : prev))
    },
    [mutateVerge],
  )

  const handleMenuOrderPersist = useCallback(
    (order: string[]) => patchVerge({ menu_order: order }),
    [patchVerge],
  )

  const {
    menuOrder,
    navItemMap,
    handleMenuDragEnd,
    isDefaultOrder,
    resetMenuOrder,
  } = useNavMenuOrder({
    enabled: menuUnlocked,
    items: navItems,
    storedOrder: verge?.menu_order,
    onOptimisticUpdate: handleMenuOrderOptimisticUpdate,
    onPersist: handleMenuOrderPersist,
  })

  const handleMenuContextMenu = useCallback(
    (event: React.MouseEvent<HTMLElement>) => {
      event.preventDefault()
      event.stopPropagation()
      setMenuContextPosition({ top: event.clientY, left: event.clientX })
    },
    [],
  )

  const handleMenuContextClose = useCallback(() => {
    setMenuContextPosition(null)
  }, [])

  const handleResetMenuOrder = useCallback(() => {
    setMenuContextPosition(null)
    void resetMenuOrder()
  }, [resetMenuOrder])

  const handleUnlockMenu = useCallback(() => {
    setMenuUnlocked(true)
    setMenuContextPosition(null)
  }, [])

  const handleLockMenu = useCallback(() => {
    setMenuUnlocked(false)
    setMenuContextPosition(null)
  }, [])

  const handleToggleNavCollapsed = useCallback(() => {
    setMenuContextPosition(null)
    void patchVerge({ collapse_navbar: !isCollapsed })
  }, [isCollapsed, patchVerge])

  const showGroupedClusters = isDefaultOrder && !menuUnlocked

  const renderGroupedMenu = () =>
    NAV_CLUSTERS.map((cluster, clusterIndex) => {
      const clusterItems = cluster.paths
        .map((path) => navItemMap.get(path))
        .filter((item): item is NonNullable<typeof item> => Boolean(item))

      if (clusterItems.length === 0) return null

      return (
        <Box key={cluster.id} sx={{ mb: 0.75 }}>
          {clusterIndex > 0 && isCollapsed && (
            <Box
              sx={{
                mx: 1.5,
                my: 0.75,
                borderTop: '1px solid var(--border-subtle)',
              }}
            />
          )}
          {!isCollapsed && (
            <Typography
              component="div"
              sx={{
                px: 2.25,
                pt: clusterIndex === 0 ? 0.25 : 0.75,
                pb: 0.35,
                fontSize: 'var(--text-2xs)',
                fontWeight: 700,
                letterSpacing: '0.07em',
                textTransform: 'uppercase',
                color: 'var(--text-muted)',
              }}
            >
              {cluster.id}
            </Typography>
          )}
          {clusterItems.map((item) => (
            <LayoutItem
              key={item.path}
              to={item.path}
              icon={item.icon}
              badge={navBadges.get(item.path)}
            >
              {t(item.label)}
            </LayoutItem>
          ))}
        </Box>
      )
    })

  const renderFlatMenu = () => (
    <DragDropProvider sensors={SENSORS} onDragEnd={handleMenuDragEnd}>
      {menuOrder.map((path, index) => {
        const item = navItemMap.get(path)
        if (!item) return null
        const badge = navBadges.get(item.path)

        if (!menuUnlocked) {
          return (
            <LayoutItem
              key={item.path}
              to={item.path}
              icon={item.icon}
              badge={badge}
            >
              {t(item.label)}
            </LayoutItem>
          )
        }

        return (
          <SortableItem key={item.path} id={item.path} index={index}>
            {(sortable) => (
              <LayoutItem
                to={item.path}
                icon={item.icon}
                badge={badge}
                sortable={sortable}
              >
                {t(item.label)}
              </LayoutItem>
            )}
          </SortableItem>
        )
      })}
    </DragDropProvider>
  )

  const coreRunning = runState.mode !== 'NotRunning'

  return (
    <aside className="layout-content__left wb-rail">
      {menuUnlocked && (
        <Box sx={{ px: isCollapsed ? 1 : 1.25, pb: 0.75 }}>
          {isCollapsed ? (
            <Tooltip
              title={t('layout.components.navigation.menu.reorderMode')}
              placement="right"
            >
              <Box
                sx={(theme) => ({
                  display: 'flex',
                  justifyContent: 'center',
                  py: 0.5,
                  borderRadius: '8px',
                  color: theme.palette.warning.main,
                  bgcolor: alpha(theme.palette.warning.main, 0.14),
                  border: `1px solid ${alpha(theme.palette.warning.main, 0.28)}`,
                })}
              >
                <DragIndicatorRounded sx={{ fontSize: 16 }} />
              </Box>
            </Tooltip>
          ) : (
            <Box
              sx={(theme) => ({
                px: 1.25,
                py: 0.6,
                borderRadius: '8px',
                fontSize: 11.5,
                fontWeight: 600,
                textAlign: 'center',
                color: theme.palette.warning.main,
                bgcolor: alpha(theme.palette.warning.main, 0.14),
                border: `1px solid ${alpha(theme.palette.warning.main, 0.28)}`,
              })}
            >
              {t('layout.components.navigation.menu.reorderMode')}
            </Box>
          )}
        </Box>
      )}

      <List className="the-menu" onContextMenu={handleMenuContextMenu}>
        {showGroupedClusters ? renderGroupedMenu() : renderFlatMenu()}
      </List>

      <Menu
        open={Boolean(menuContextPosition)}
        onClose={handleMenuContextClose}
        anchorReference="anchorPosition"
        anchorPosition={
          menuContextPosition
            ? {
                top: menuContextPosition.top,
                left: menuContextPosition.left,
              }
            : undefined
        }
        transitionDuration={180}
        slotProps={{
          list: {
            sx: { py: 0.5 },
          },
        }}
      >
        <MenuItem onClick={handleToggleNavCollapsed} dense>
          {isCollapsed
            ? t('layout.components.navigation.menu.expandNavBar')
            : t('layout.components.navigation.menu.collapseNavBar')}
        </MenuItem>
        <MenuItem
          onClick={menuUnlocked ? handleLockMenu : handleUnlockMenu}
          dense
        >
          {menuUnlocked
            ? t('layout.components.navigation.menu.lock')
            : t('layout.components.navigation.menu.unlock')}
        </MenuItem>
        <MenuItem
          onClick={handleResetMenuOrder}
          dense
          disabled={isDefaultOrder}
        >
          {t('layout.components.navigation.menu.restoreDefaultOrder')}
        </MenuItem>
      </Menu>

      <Box
        className="wb-rail__footer"
        sx={{
          px: isCollapsed ? 1 : 1.5,
          pt: 1,
          borderTop: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: isCollapsed ? 'center' : 'space-between',
          flexDirection: isCollapsed ? 'column' : 'row',
          gap: 1,
        }}
      >
        {isCollapsed ? (
          <Tooltip
            title={`${currentProfile?.name ?? t('home.page.settings.cards.profile')} · :${displayedMixedPort}`}
            placement="right"
          >
            <Box sx={{ display: 'inline-flex' }}>
              <StatusPill
                size="xs"
                tone={coreRunning ? 'success' : 'error'}
                liveDot={coreRunning}
                label=""
                value={`:${displayedMixedPort}`}
                onClick={() => void navigate('/profile')}
              />
            </Box>
          </Tooltip>
        ) : (
          <Box
            component="button"
            type="button"
            onClick={() => void navigate('/profile')}
            sx={{
              minWidth: 0,
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: 0.25,
              px: 1,
              py: 0.65,
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-subtle)',
              backgroundColor: 'var(--surface-card)',
              cursor: 'pointer',
              textAlign: 'left',
              '&:hover': {
                borderColor: 'var(--border-default)',
              },
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.6,
                width: '100%',
              }}
            >
              <Box
                component="span"
                className={coreRunning ? 'cv-live-dot' : undefined}
                sx={{
                  width: 7,
                  height: 7,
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
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                }}
              >
                {currentProfile?.name ?? t('home.page.settings.cards.profile')}
              </Typography>
            </Box>
            <Typography
              component="span"
              className="tabular-nums"
              noWrap
              sx={{
                fontSize: '10.5px',
                color: 'var(--text-muted)',
                fontFamily: 'var(--font-mono)',
              }}
            >
              {runState.mode} · :{displayedMixedPort}
            </Typography>
          </Box>
        )}

        <Tooltip
          title={
            isCollapsed
              ? t('layout.components.navigation.menu.expandNavBar')
              : t('layout.components.navigation.menu.collapseNavBar')
          }
          placement="right"
        >
          <IconButton
            size="small"
            onClick={handleToggleNavCollapsed}
            aria-label={
              isCollapsed
                ? t('layout.components.navigation.menu.expandNavBar')
                : t('layout.components.navigation.menu.collapseNavBar')
            }
            sx={{
              width: 28,
              height: 28,
              borderRadius: '8px',
              color: 'text.secondary',
              bgcolor: 'var(--surface-hover)',
              flexShrink: 0,
              '&:hover': {
                color: 'text.primary',
                bgcolor: (theme) => alpha(theme.palette.primary.main, 0.12),
              },
            }}
          >
            {isCollapsed ? (
              <ChevronRightRounded sx={{ fontSize: 17 }} />
            ) : (
              <ChevronLeftRounded sx={{ fontSize: 17 }} />
            )}
          </IconButton>
        </Tooltip>
      </Box>
    </aside>
  )
}
