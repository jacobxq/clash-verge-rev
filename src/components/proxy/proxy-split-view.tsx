import {
  AccessTimeRounded,
  MyLocationRounded,
  NetworkCheckRounded,
  SortByAlphaRounded,
  SortRounded,
  VisibilityOffRounded,
  VisibilityRounded,
  WifiTetheringOffRounded,
  WifiTetheringRounded,
} from '@mui/icons-material'
import {
  alpha,
  Box,
  Button,
  ButtonBase,
  Chip,
  IconButton,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
} from '@mui/material'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import {
  BaseEmpty,
  BaseSearchBox,
  VirtualList,
  type VirtualListHandle,
} from '@/components/base'
import { useGroupsDelays } from '@/hooks/use-group-delays'
import { useIconCache } from '@/hooks/use-icon-cache'
import { useVerge } from '@/hooks/use-verge'
import { useProxiesData } from '@/providers/app-data-context'
import delayManager from '@/services/delay'
import { showNotice } from '@/services/notice-service'
import {
  resolveMember,
  type ProxyGroupView,
  type ResolvedProxyMember,
} from '@/types/proxy-view'
import { SegmentedControl, type SegmentedOption } from '@/ui/workbench'
import { debugLog } from '@/utils/debug'
import { isValidUrl } from '@/utils/network'

import { ProxyItem } from './proxy-item'
import { ProxyItemMini } from './proxy-item-mini'
import { filterSort, type ProxySortType } from './use-filter-sort'
import { DEFAULT_STATE, type HeadState } from './use-head-state'
import { calculateColumns } from './use-render-list'
import { useWindowWidth } from './use-window-width'

interface ProxySplitViewProps {
  groups: ProxyGroupView[]
  headStates: Record<string, HeadState>
  onHeadState: (groupName: string, patch: Partial<HeadState>) => void
  onCheckAll: (groupName: string) => void
  onChangeProxy: (group: ProxyGroupView, member: ResolvedProxyMember) => void
}

type SortOptionValue = '0' | '1' | '2'

const GroupRailIcon = ({
  group,
  enabled,
}: {
  group: ProxyGroupView
  enabled: boolean
}) => {
  const icon = group.icon?.trim() ?? ''
  const cachePath = useIconCache({
    icon: group.icon,
    cacheKey: group.name.replaceAll(' ', ''),
    enabled: enabled && icon.startsWith('http'),
  })

  if (!enabled || !icon) return null
  if (icon.startsWith('http')) {
    return (
      <img
        src={cachePath === '' ? icon : cachePath}
        alt={group.name}
        width={20}
        height={20}
        style={{ borderRadius: 5, flexShrink: 0, objectFit: 'cover' }}
      />
    )
  }
  if (icon.startsWith('data')) {
    return (
      <img
        src={icon}
        alt={group.name}
        width={20}
        height={20}
        style={{ borderRadius: 5, flexShrink: 0, objectFit: 'cover' }}
      />
    )
  }
  if (icon.startsWith('<svg')) {
    return (
      <img
        src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(icon)}`}
        alt={group.name}
        width={20}
        height={20}
        style={{ borderRadius: 5, flexShrink: 0 }}
      />
    )
  }
  return null
}

/**
 * Master-detail proxy studio pairing a group directory rail with a virtualized adaptive node grid.
 */
export const ProxySplitView = ({
  groups,
  headStates,
  onHeadState,
  onCheckAll,
  onChangeProxy,
}: ProxySplitViewProps) => {
  const { t } = useTranslation()
  const { verge } = useVerge()
  const { proxyView } = useProxiesData()
  const { width: windowWidth } = useWindowWidth()
  const isWideViewport = useMediaQuery('(min-width: 900px)')

  const enableGroupIcon = verge?.enable_group_icon ?? true
  const latencyTimeout = verge?.default_latency_timeout
  const defaultLatencyUrl =
    verge?.default_latency_test?.trim() ||
    'http://cp.cloudflare.com/generate_204'

  const visibleGroups = useMemo(
    () => groups.filter((group) => !group.hidden),
    [groups],
  )

  const [selectedGroupName, setSelectedGroupName] = useState<string>(
    () => visibleGroups[0]?.name ?? '',
  )

  const activeGroup = useMemo(
    () =>
      visibleGroups.find((g) => g.name === selectedGroupName) ??
      visibleGroups[0],
    [selectedGroupName, visibleGroups],
  )

  const activeName = activeGroup?.name ?? ''
  const headState = headStates[activeName] ?? DEFAULT_STATE

  useEffect(() => {
    if (!activeName) return
    delayManager.setUrl(
      activeName,
      headState.testUrl?.trim() || activeGroup?.testUrl || defaultLatencyUrl,
    )
  }, [activeGroup?.testUrl, activeName, defaultLatencyUrl, headState.testUrl])

  // Subscribe to delay settlements for the currently viewed group so delay sort stays live.
  const activeGroupArray = useMemo(
    () => (activeName ? [activeName] : []),
    [activeName],
  )
  const groupDelays = useGroupsDelays(activeGroupArray)
  const activeDelays = activeName ? groupDelays.get(activeName) : undefined

  const filteredOccurrences = useMemo(() => {
    if (!activeGroup || !proxyView) return []
    const occurrences = activeGroup.members.map((member, memberIndex) => ({
      memberIndex,
      member: resolveMember(proxyView, member),
    }))
    void activeDelays
    return filterSort(
      occurrences,
      activeGroup.name,
      headState.filterText,
      headState.sortType,
      latencyTimeout ?? undefined,
      {
        matchCase: headState.filterMatchCase,
        matchWholeWord: headState.filterMatchWholeWord,
        useRegularExpression: headState.filterUseRegularExpression,
      },
    )
  }, [
    activeDelays,
    activeGroup,
    headState.filterMatchCase,
    headState.filterMatchWholeWord,
    headState.filterText,
    headState.filterUseRegularExpression,
    headState.sortType,
    latencyTimeout,
    proxyView,
  ])

  const showVerticalRail = isWideViewport && visibleGroups.length > 1

  const col = useMemo(() => {
    const effectiveWidth = Math.max(
      320,
      windowWidth - (showVerticalRail ? 252 : 0) - 210,
    )
    return calculateColumns(effectiveWidth, verge?.proxy_layout_column || 6)
  }, [showVerticalRail, verge?.proxy_layout_column, windowWidth])

  const rows = useMemo(() => {
    const chunkSize = Math.max(1, col)
    const result: (typeof filteredOccurrences)[] = []
    for (let i = 0; i < filteredOccurrences.length; i += chunkSize) {
      result.push(filteredOccurrences.slice(i, i + chunkSize))
    }
    return result
  }, [col, filteredOccurrences])

  const virtualListRef = useRef<VirtualListHandle>(null)

  const handleLocateActive = useCallback(() => {
    if (!activeGroup?.now) return
    const targetRowIndex = rows.findIndex((row) =>
      row.some((occ) => occ.member.ref.name === activeGroup.now),
    )
    if (targetRowIndex >= 0) {
      virtualListRef.current?.scrollToIndex(targetRowIndex, {
        align: 'center',
        behavior: 'smooth',
      })
    }
  }, [activeGroup?.now, rows])

  const sortOptions: SegmentedOption<SortOptionValue>[] = useMemo(
    () => [
      {
        value: '0',
        label: '',
        title: t('proxies.page.tooltips.sortDefault'),
        icon: <SortRounded sx={{ fontSize: 15 }} />,
      },
      {
        value: '1',
        label: '',
        title: t('proxies.page.tooltips.sortDelay'),
        icon: <AccessTimeRounded sx={{ fontSize: 15 }} />,
      },
      {
        value: '2',
        label: '',
        title: t('proxies.page.tooltips.sortName'),
        icon: <SortByAlphaRounded sx={{ fontSize: 15 }} />,
      },
    ],
    [t],
  )

  if (!activeGroup) return null

  const renderGroupButton = (group: ProxyGroupView, vertical: boolean) => {
    const isSelected = group.name === activeGroup.name
    return (
      <ButtonBase
        key={group.name}
        onClick={() => setSelectedGroupName(group.name)}
        sx={(theme) => ({
          flexShrink: 0,
          width: vertical ? '100%' : 'auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 0.85,
          px: 1.25,
          py: vertical ? 0.9 : 0.65,
          borderRadius: '9px',
          textAlign: 'left',
          bgcolor: isSelected
            ? alpha(
                theme.palette.primary.main,
                theme.palette.mode === 'dark' ? 0.2 : 0.11,
              )
            : 'background.paper',
          border: '1px solid',
          borderColor: isSelected
            ? alpha(theme.palette.primary.main, 0.42)
            : 'var(--border-subtle)',
          boxShadow:
            vertical && isSelected
              ? `inset 3px 0 0 ${theme.palette.primary.main}`
              : 'none',
          transition:
            'background-color 140ms cubic-bezier(0.2, 0, 0, 1), border-color 140ms cubic-bezier(0.2, 0, 0, 1)',
          '&:hover': {
            borderColor: isSelected
              ? alpha(theme.palette.primary.main, 0.55)
              : 'var(--border-default)',
          },
        })}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.85,
            minWidth: 0,
            flex: 1,
          }}
        >
          <GroupRailIcon group={group} enabled={enableGroupIcon} />
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography
              variant="body2"
              noWrap
              sx={{
                fontWeight: isSelected ? 700 : 600,
                fontSize: '0.82rem',
                color: isSelected ? 'primary.main' : 'text.primary',
              }}
            >
              {group.name}
            </Typography>
            {vertical && group.now && (
              <Typography
                variant="caption"
                noWrap
                sx={{
                  display: 'block',
                  color: 'text.secondary',
                  fontSize: '0.7rem',
                }}
              >
                → {group.now}
              </Typography>
            )}
          </Box>
          {!vertical && group.now && (
            <Typography
              variant="caption"
              noWrap
              sx={{
                color: 'text.secondary',
                fontSize: '0.72rem',
                maxWidth: 120,
              }}
            >
              · {group.now}
            </Typography>
          )}
        </Box>

        <Chip
          size="small"
          label={group.members.length}
          sx={{
            height: 18,
            fontSize: '0.68rem',
            fontWeight: 700,
            fontVariantNumeric: 'tabular-nums',
            '& .MuiChip-label': { px: 0.7 },
            bgcolor: isSelected
              ? (theme) => alpha(theme.palette.primary.main, 0.16)
              : 'var(--surface-subtle)',
            color: isSelected ? 'primary.main' : 'text.secondary',
          }}
        />
      </ButtonBase>
    )
  }

  const handleCheckGroup = () => {
    debugLog(`[ProxySplitView] 测试组延迟: ${activeGroup.name}`)
    const customUrl = headState.testUrl?.trim()
    if (customUrl) {
      if (headState.textState !== 'url') {
        onHeadState(activeGroup.name, { textState: 'url' })
      }
      if (!isValidUrl(customUrl)) {
        showNotice.warning('proxies.feedback.warnings.invalidTestUrl')
        return
      }
    }
    onCheckAll(activeGroup.name)
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: showVerticalRail ? 'row' : 'column',
        height: '100%',
        overflow: 'hidden',
      }}
    >
      {/* Left Directory Rail on Wide Viewports, or Compact Horizontal Strip on Narrow Screens */}
      {visibleGroups.length > 1 &&
        (showVerticalRail ? (
          <Box
            component="aside"
            sx={{
              flex: '0 0 252px',
              width: 252,
              height: '100%',
              overflowY: 'auto',
              p: 1.25,
              display: 'flex',
              flexDirection: 'column',
              gap: 0.75,
              borderRight: '1px solid var(--border-subtle)',
              bgcolor: 'var(--surface-subtle)',
            }}
          >
            {visibleGroups.map((group) => renderGroupButton(group, true))}
          </Box>
        ) : (
          <Box
            sx={{
              flexShrink: 0,
              px: 2,
              py: 1,
              borderBottom: '1px solid var(--border-subtle)',
              bgcolor: 'var(--surface-subtle)',
              display: 'flex',
              alignItems: 'center',
              gap: 0.75,
              overflowX: 'auto',
              scrollbarWidth: 'thin',
            }}
          >
            {visibleGroups.map((group) => renderGroupButton(group, false))}
          </Box>
        ))}

      {/* Main Right Canvas */}
      <Box
        sx={{
          flex: '1 1 auto',
          minWidth: 0,
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Pinned Group Command Toolbar */}
        <Box
          sx={{
            px: 2,
            py: 1.25,
            borderBottom: '1px solid var(--border-subtle)',
            bgcolor: 'background.paper',
            display: 'flex',
            flexDirection: 'column',
            gap: 1,
            flexShrink: 0,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1.5,
              flexWrap: 'wrap',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                minWidth: 0,
              }}
            >
              <GroupRailIcon group={activeGroup} enabled={enableGroupIcon} />
              <Typography
                variant="subtitle1"
                noWrap
                sx={{ fontWeight: 700, fontSize: '0.98rem' }}
              >
                {activeGroup.name}
              </Typography>
              <Chip
                size="small"
                label={activeGroup.type}
                sx={(theme) => ({
                  height: 20,
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                  color: 'primary.main',
                })}
              />
              <Chip
                size="small"
                label={activeGroup.members.length}
                sx={{
                  height: 20,
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  fontVariantNumeric: 'tabular-nums',
                  bgcolor: 'var(--surface-subtle)',
                  border: '1px solid var(--border-subtle)',
                  color: 'text.secondary',
                }}
              />
              {activeGroup.now && (
                <Typography
                  variant="caption"
                  noWrap
                  sx={{
                    color: 'text.secondary',
                    fontWeight: 500,
                    maxWidth: 260,
                  }}
                >
                  → {activeGroup.now}
                </Typography>
              )}
            </Box>

            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.75,
                flexWrap: 'wrap',
              }}
            >
              <Button
                size="small"
                variant="contained"
                startIcon={<NetworkCheckRounded sx={{ fontSize: 16 }} />}
                onClick={handleCheckGroup}
                sx={{ borderRadius: '8px', px: 1.5, fontSize: '0.78rem' }}
              >
                {t('shared.actions.check')}
              </Button>

              <Tooltip title={t('proxies.page.tooltips.locate')}>
                <IconButton
                  size="small"
                  onClick={handleLocateActive}
                  sx={{
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '8px',
                  }}
                >
                  <MyLocationRounded fontSize="small" />
                </IconButton>
              </Tooltip>

              <SegmentedControl
                size="xs"
                options={sortOptions}
                value={String(headState.sortType) as SortOptionValue}
                onChange={(nextSort) =>
                  onHeadState(activeGroup.name, {
                    sortType: Number(nextSort) as ProxySortType,
                  })
                }
                ariaLabel={t('proxies.page.tooltips.sortDefault')}
              />

              <Tooltip
                title={
                  headState.showType
                    ? t('proxies.page.tooltips.showBasic')
                    : t('proxies.page.tooltips.showDetail')
                }
              >
                <IconButton
                  size="small"
                  onClick={() =>
                    onHeadState(activeGroup.name, {
                      showType: !headState.showType,
                    })
                  }
                  sx={{
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '8px',
                  }}
                >
                  {headState.showType ? (
                    <VisibilityRounded fontSize="small" />
                  ) : (
                    <VisibilityOffRounded fontSize="small" />
                  )}
                </IconButton>
              </Tooltip>

              <Tooltip title={t('proxies.page.tooltips.delayCheckUrl')}>
                <IconButton
                  size="small"
                  color={headState.textState === 'url' ? 'primary' : 'default'}
                  onClick={() =>
                    onHeadState(activeGroup.name, {
                      textState: headState.textState === 'url' ? null : 'url',
                    })
                  }
                  sx={{
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '8px',
                  }}
                >
                  {headState.textState === 'url' ? (
                    <WifiTetheringOffRounded fontSize="small" />
                  ) : (
                    <WifiTetheringRounded fontSize="small" />
                  )}
                </IconButton>
              </Tooltip>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ flex: 1 }}>
              <BaseSearchBox
                value={headState.filterText}
                placeholder={`${t('shared.placeholders.filter')} (delay<200 / type=ss)`}
                searchState={{
                  matchCase: headState.filterMatchCase,
                  matchWholeWord: headState.filterMatchWholeWord,
                  useRegularExpression: headState.filterUseRegularExpression,
                }}
                onSearch={(_, state) =>
                  onHeadState(activeGroup.name, {
                    filterText: state.text,
                    filterMatchCase: state.matchCase,
                    filterMatchWholeWord: state.matchWholeWord,
                    filterUseRegularExpression: state.useRegularExpression,
                  })
                }
              />
            </Box>
            {headState.textState === 'url' && (
              <TextField
                autoComplete="new-password"
                hiddenLabel
                value={headState.testUrl}
                size="small"
                variant="outlined"
                placeholder={t('proxies.page.placeholders.delayCheckUrl')}
                onChange={(e) =>
                  onHeadState(activeGroup.name, { testUrl: e.target.value })
                }
                sx={{ width: 260, input: { py: 0.65, px: 1.25 } }}
              />
            )}
          </Box>
        </Box>

        {/* Virtualized Adaptive Node Matrix */}
        <Box sx={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
          {filteredOccurrences.length === 0 ? (
            <BaseEmpty />
          ) : (
            <VirtualList
              ref={virtualListRef}
              count={rows.length}
              estimateSize={col === 1 ? 52 : 66}
              overscan={8}
              style={{
                height: '100%',
                padding: '12px 16px',
                boxSizing: 'border-box',
              }}
              getItemKey={(rowIndex) => {
                const first = rows[rowIndex]?.[0]
                return first
                  ? `${activeGroup.name}:${col}:${first.memberIndex}:${first.member.ref.name}`
                  : `${activeGroup.name}:${rowIndex}`
              }}
              renderItem={(rowIndex) => {
                const rowItems = rows[rowIndex]
                if (!rowItems || rowItems.length === 0) return null

                if (col === 1) {
                  const occ = rowItems[0]
                  return (
                    <ProxyItem
                      group={activeGroup}
                      member={occ.member}
                      selected={activeGroup.now === occ.member.ref.name}
                      showType={headState.showType}
                      sx={{ px: 0 }}
                      onClick={(nextMember) =>
                        onChangeProxy(activeGroup, nextMember)
                      }
                    />
                  )
                }

                return (
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: `repeat(${col}, minmax(0, 1fr))`,
                      gap: 1.1,
                      pb: 1.1,
                    }}
                  >
                    {rowItems.map((occ) => (
                      <ProxyItemMini
                        key={`${activeGroup.name}:${occ.memberIndex}:${occ.member.ref.name}`}
                        group={activeGroup}
                        member={occ.member}
                        selected={activeGroup.now === occ.member.ref.name}
                        showType={headState.showType}
                        onClick={(nextMember) =>
                          onChangeProxy(activeGroup, nextMember)
                        }
                      />
                    ))}
                  </Box>
                )
              }}
            />
          )}
        </Box>
      </Box>
    </Box>
  )
}
