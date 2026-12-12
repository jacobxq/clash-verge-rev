import { DragDropProvider, KeyboardSensor, PointerSensor } from '@dnd-kit/react'
import {
  DarkModeRounded,
  HistoryEduOutlined,
  LightModeRounded,
  SearchRounded,
  SwapHorizRounded,
} from '@mui/icons-material'
import {
  Box,
  IconButton,
  Menu,
  MenuItem,
  Tooltip,
  Typography,
} from '@mui/material'
import { useLockFn } from 'ahooks'
import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useMatch, useNavigate, useResolvedPath } from 'react-router'

import { SortableItem } from '@/components/base'
import type { SortableItemRenderProps } from '@/components/base/sortable-item'
import { useProfiles } from '@/hooks/use-profiles'
import { useVerge } from '@/hooks/use-verge'
import { useNavMenuOrder } from '@/pages/_layout/hooks'
import { navItems } from '@/pages/_navigation'
import { useProxiesData, useRulesData } from '@/providers/app-data-context'
import { entry_lightweight_mode } from '@/services/cmds'
import { mutate } from '@/services/mutate'
import { toggleUiShellMode } from '@/ui/console'
import { BrandMark, BrandWordmark } from '@/ui/icons/brand-icons'
import getSystem from '@/utils/get-system'

import { UpdateButton } from './update-button'
import { WindowControls } from './window-controller'

type MenuContextPosition = { top: number; left: number }

interface ConsoleTopNavProps {
  isDark: boolean
  isCollapsed: boolean
  decorated: boolean | null
  onOpenCommandPalette: () => void
}

const OS = getSystem()
const SENSORS = [PointerSensor, KeyboardSensor]

interface TopNavItemProps {
  to: string
  label: string
  icon: ReactNode[]
  badge?: number
  isCollapsed: boolean
  menuIcon?: string
  reorderUnlocked: boolean
  sortable?: SortableItemRenderProps
}

const TopNavItem = ({
  to,
  label,
  icon,
  badge,
  isCollapsed,
  menuIcon,
  reorderUnlocked,
  sortable,
}: TopNavItemProps) => {
  const resolved = useResolvedPath(to)
  const match = useMatch({ path: resolved.pathname, end: true })
  const navigate = useNavigate()

  const effectiveMenuIcon =
    isCollapsed && menuIcon === 'disable' ? 'monochrome' : menuIcon

  const classes = ['cs-topnav__item']
  if (match) classes.push('cs-topnav__item--active')
  if (isCollapsed) classes.push('cs-topnav__item--compact')
  if (reorderUnlocked) classes.push('cs-topnav__item--reorder')

  const button = (
    <Box
      ref={(node: HTMLButtonElement | null) => {
        sortable?.ref(node)
        sortable?.handleRef(node)
      }}
      component="button"
      type="button"
      style={sortable?.style}
      aria-current={match ? 'page' : undefined}
      aria-label={label}
      className={classes.join(' ')}
      onClick={() => {
        if (!reorderUnlocked) {
          void navigate(to)
        }
      }}
    >
      {(effectiveMenuIcon === 'monochrome' || !effectiveMenuIcon) && (
        <Box
          component="span"
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            lineHeight: 0,
            '& svg': { width: 17, height: 17 },
          }}
        >
          {icon[0]}
        </Box>
      )}
      {effectiveMenuIcon === 'colorful' && (
        <Box
          component="span"
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            lineHeight: 0,
            '& svg': { width: 18, height: 18 },
          }}
        >
          {icon[1]}
        </Box>
      )}
      {!isCollapsed && <span>{label}</span>}
      {!isCollapsed && badge !== undefined && (
        <span className="cs-topnav__badge">{badge}</span>
      )}
    </Box>
  )

  return isCollapsed ? (
    <Tooltip title={label} placement="bottom" arrow>
      {button}
    </Tooltip>
  ) : (
    button
  )
}

/**
 * Unified 52px horizontal command & navigation bar owning OS window controls,
 * draggable 7-route workspace tabs, Cmd/Ctrl+K Omni-Palette trigger, updates,
 * theme toggle, lightweight mode, and runtime shell rollback.
 */
export const ConsoleTopNav = ({
  isDark,
  isCollapsed,
  decorated,
  onOpenCommandPalette,
}: ConsoleTopNavProps) => {
  const { t } = useTranslation()
  const { verge, mutateVerge, patchVerge } = useVerge()
  const { proxyView } = useProxiesData()
  const { profiles } = useProfiles()
  const { rules } = useRulesData()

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
    const appProxyCount =
      (verge?.app_proxy_apps?.filter((app) => app.enabled ?? true).length ??
        0) + (verge?.app_proxy_processes?.length ?? 0) || undefined
    const ruleCount = rules.length > 0 ? rules.length : undefined

    return new Map<string, number | undefined>([
      ['/proxies', proxyCount],
      ['/profile', profileCount],
      ['/app-proxy', appProxyCount],
      ['/rules', ruleCount],
    ])
  }, [
    profiles?.items?.length,
    proxyView?.groups,
    rules.length,
    verge?.app_proxy_apps,
    verge?.app_proxy_processes,
  ])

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

  const handleToggleNavCollapsed = useCallback(() => {
    setMenuContextPosition(null)
    void patchVerge({ collapse_navbar: !isCollapsed })
  }, [isCollapsed, patchVerge])

  const handleToggleThemeMode = useCallback(() => {
    void patchVerge({ theme_mode: isDark ? 'light' : 'dark' })
  }, [isDark, patchVerge])

  const handleEnterLightweight = useLockFn(async () => {
    await mutate(() => entry_lightweight_mode(), {
      id: 'entry-lightweight-mode',
      errorNotice: false,
    })
  })

  const shortcutHint = OS === 'macos' ? '⌘K' : 'Ctrl K'

  return (
    <header className="cs-topnav" data-tauri-drag-region="true">
      <div className="cs-topnav__left" data-tauri-drag-region="true">
        {decorated === false && OS === 'macos' && (
          <Box
            data-tauri-drag-region="false"
            sx={{ display: 'flex', mr: 0.25 }}
          >
            <WindowControls />
          </Box>
        )}

        <Box
          data-tauri-drag-region="true"
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.75,
            pr: 0.75,
            flexShrink: 0,
          }}
        >
          <BrandMark isDark={isDark} size={22} />
          <Box sx={{ display: { xs: 'none', xl: 'flex' } }}>
            <BrandWordmark />
          </Box>
        </Box>

        <nav
          className="cs-topnav__nav"
          aria-label={t('layout.components.navigation.tabs.home')}
          data-tauri-drag-region="false"
          onContextMenu={handleMenuContextMenu}
        >
          <DragDropProvider sensors={SENSORS} onDragEnd={handleMenuDragEnd}>
            {menuOrder.map((path, index) => {
              const item = navItemMap.get(path)
              if (!item) return null
              const badge = navBadges.get(item.path)

              if (!menuUnlocked) {
                return (
                  <TopNavItem
                    key={item.path}
                    to={item.path}
                    label={t(item.label)}
                    icon={item.icon}
                    badge={badge}
                    isCollapsed={isCollapsed}
                    menuIcon={verge?.menu_icon}
                    reorderUnlocked={false}
                  />
                )
              }

              return (
                <SortableItem key={item.path} id={item.path} index={index}>
                  {(sortable) => (
                    <TopNavItem
                      to={item.path}
                      label={t(item.label)}
                      icon={item.icon}
                      badge={badge}
                      isCollapsed={isCollapsed}
                      menuIcon={verge?.menu_icon}
                      reorderUnlocked
                      sortable={sortable}
                    />
                  )}
                </SortableItem>
              )
            })}
          </DragDropProvider>
        </nav>

        {menuUnlocked && (
          <Typography
            component="span"
            sx={{
              display: { xs: 'none', lg: 'inline-flex' },
              px: 1,
              py: 0.25,
              borderRadius: 'var(--cs-radius-sm)',
              fontSize: '11px',
              fontWeight: 600,
              color: 'var(--status-warning-text)',
              bgcolor: 'var(--status-warning-bg)',
              border: '1px solid var(--status-warning-border)',
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            {t('layout.components.navigation.menu.reorderMode')}
          </Typography>
        )}
      </div>

      <Menu
        open={Boolean(menuContextPosition)}
        onClose={() => setMenuContextPosition(null)}
        anchorReference="anchorPosition"
        anchorPosition={
          menuContextPosition
            ? { top: menuContextPosition.top, left: menuContextPosition.left }
            : undefined
        }
        transitionDuration={160}
        slotProps={{ list: { sx: { py: 0.5 } } }}
      >
        <MenuItem onClick={handleToggleNavCollapsed} dense>
          {isCollapsed
            ? t('layout.components.navigation.menu.expandNavBar')
            : t('layout.components.navigation.menu.collapseNavBar')}
        </MenuItem>
        <MenuItem
          onClick={() => {
            setMenuUnlocked((prev) => !prev)
            setMenuContextPosition(null)
          }}
          dense
        >
          {menuUnlocked
            ? t('layout.components.navigation.menu.lock')
            : t('layout.components.navigation.menu.unlock')}
        </MenuItem>
        <MenuItem
          onClick={() => {
            setMenuContextPosition(null)
            void resetMenuOrder()
          }}
          dense
          disabled={isDefaultOrder}
        >
          {t('layout.components.navigation.menu.restoreDefaultOrder')}
        </MenuItem>
      </Menu>

      <div className="cs-topnav__right" data-tauri-drag-region="false">
        {OS === 'android' ? (
          <Tooltip title={t('shared.placeholders.filter')}>
            <IconButton
              size="small"
              onClick={onOpenCommandPalette}
              aria-label={t('shared.placeholders.filter')}
              sx={{ width: 28, height: 28, color: 'text.secondary' }}
            >
              <SearchRounded sx={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>
        ) : (
          <Box
            component="button"
            type="button"
            onClick={onOpenCommandPalette}
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1,
              width: { xs: 112, sm: 168, lg: 216 },
              height: 30,
              px: 1.1,
              borderRadius: 'var(--cs-radius-sm)',
              border: '1px solid var(--cs-border-subtle)',
              backgroundColor: 'var(--cs-surface)',
              color: 'var(--cs-text-secondary)',
              cursor: 'pointer',
              fontFamily: 'var(--font-sans)',
              fontSize: 'var(--text-xs)',
              transition:
                'border-color var(--cs-dur-fast) var(--cs-ease-snap), color var(--cs-dur-fast) var(--cs-ease-snap)',
              '&:hover': {
                borderColor: 'var(--cs-border-default)',
                color: 'var(--cs-text-primary)',
              },
            }}
          >
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.6,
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
                display: { xs: 'none', sm: 'inline-flex' },
                px: 0.6,
                py: 0.1,
                borderRadius: '4px',
                border: '1px solid var(--cs-border-subtle)',
                backgroundColor: 'var(--cs-surface-2)',
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                fontWeight: 600,
                color: 'var(--cs-text-muted)',
                flexShrink: 0,
              }}
            >
              {shortcutHint}
            </Box>
          </Box>
        )}

        {OS !== 'android' && <UpdateButton />}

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
            sx={{ width: 28, height: 28, color: 'text.secondary' }}
          >
            {isDark ? (
              <LightModeRounded sx={{ fontSize: 16 }} />
            ) : (
              <DarkModeRounded sx={{ fontSize: 16 }} />
            )}
          </IconButton>
        </Tooltip>

        {OS !== 'android' && (
          <Tooltip title={t('home.page.tooltips.lightweightMode')}>
            <IconButton
              size="small"
              onClick={() => void handleEnterLightweight()}
              aria-label={t('home.page.tooltips.lightweightMode')}
              sx={{ width: 28, height: 28, color: 'text.secondary' }}
            >
              <HistoryEduOutlined sx={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>
        )}

        {OS !== 'android' && (
          <Tooltip title={t('settings.components.verge.layout.title')}>
            <IconButton
              size="small"
              onClick={() => toggleUiShellMode()}
              aria-label="Switch shell layout"
              sx={{ width: 28, height: 28, color: 'text.secondary' }}
            >
              <SwapHorizRounded sx={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>
        )}

        {OS !== 'android' && decorated === false && OS !== 'macos' && (
          <Box sx={{ display: 'flex', ml: 0.25 }}>
            <WindowControls />
          </Box>
        )}
      </div>
    </header>
  )
}
