import {
  ArrowDownwardRounded,
  ArrowUpwardRounded,
  DeleteForeverRounded,
  TableChartRounded,
  TableRowsRounded,
  ViewColumnRounded,
} from '@mui/icons-material'
import {
  Box,
  Button,
  IconButton,
  MenuItem,
  Tooltip,
  Typography,
} from '@mui/material'
import { useLockFn } from 'ahooks'
import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { closeAllConnections, closeConnection } from 'tauri-plugin-mihomo-api'

import {
  BaseEmpty,
  BasePage,
  BaseSearchBox,
  BaseStyledSelect,
  VirtualList,
} from '@/components/base'
import { ConnectionInspectorPanel } from '@/components/connection/connection-detail'
import { ConnectionRowItem } from '@/components/connection/connection-row-item'
import {
  getConnectionStartTime,
  useConnectionRowViews,
} from '@/components/connection/connection-row-view'
import type { ConnectionRuleKind } from '@/components/connection/connection-rule'
import { ConnectionTable } from '@/components/connection/connection-table'
import { useConnectionData } from '@/hooks/use-connection-data'
import { useConnectionSetting } from '@/hooks/use-connection-setting'
import { usePageSearch } from '@/hooks/use-page-search'
import { useTrafficData } from '@/hooks/use-traffic-data'
import { useVisibility } from '@/hooks/use-visibility'
import { mutate } from '@/services/mutate'
import {
  ConsoleMasterDetail,
  ConsoleTabs,
  type ConsoleTabOption,
} from '@/ui/console'
import parseTraffic from '@/utils/parse-traffic'

type OrderFunc = (list: IConnectionsItem[]) => IConnectionsItem[]

const ORDER_OPTIONS = [
  {
    id: 'default',
    labelKey: 'connections.components.order.default',
    fn: (list: IConnectionsItem[]) =>
      list.sort(
        (a, b) => getConnectionStartTime(b) - getConnectionStartTime(a),
      ),
  },
  {
    id: 'uploadSpeed',
    labelKey: 'connections.components.order.uploadSpeed',
    fn: (list: IConnectionsItem[]) =>
      list.sort((a, b) => (b.curUpload ?? 0) - (a.curUpload ?? 0)),
  },
  {
    id: 'downloadSpeed',
    labelKey: 'connections.components.order.downloadSpeed',
    fn: (list: IConnectionsItem[]) =>
      list.sort((a, b) => (b.curDownload ?? 0) - (a.curDownload ?? 0)),
  },
] as const

type OrderKey = (typeof ORDER_OPTIONS)[number]['id']

type NetworkFilter = 'all' | 'tcp' | 'udp'

let savedNetworkFilter: NetworkFilter = 'all'

const orderFunctionMap = ORDER_OPTIONS.reduce<Record<OrderKey, OrderFunc>>(
  (acc, option) => {
    acc[option.id] = option.fn
    return acc
  },
  {} as Record<OrderKey, OrderFunc>,
)

const EMPTY_CONNECTIONS: IConnectionsItem[] = []
const ConnectionsPage = () => {
  const { t } = useTranslation()
  const pageVisible = useVisibility()
  const { searchState, match, onSearch } = usePageSearch('connections')
  const hasSearch = searchState.text.length > 0
  const [curOrderOpt, setCurOrderOpt] = useState<OrderKey>('default')
  const [networkFilter, setNetworkFilter] =
    useState<NetworkFilter>(savedNetworkFilter)
  const hasFilter = networkFilter !== 'all'
  const [connectionsType, setConnectionsType] = useState<'active' | 'closed'>(
    'active',
  )

  const {
    response: { data: connections },
    clearClosedConnections,
  } = useConnectionData({ enabled: pageVisible })
  const {
    response: { data: traffic },
  } = useTrafficData({ enabled: pageVisible })

  const [setting, setSetting] = useConnectionSetting()

  const isTableLayout = setting.layout === 'table'

  const [isColumnManagerOpen, setIsColumnManagerOpen] = useState(false)

  const selectedConnections =
    connectionsType === 'active'
      ? (connections?.activeConnections ?? EMPTY_CONNECTIONS)
      : (connections?.closedConnections ?? EMPTY_CONNECTIONS)

  const filterConn = useMemo(() => {
    const orderFunc = orderFunctionMap[curOrderOpt]

    if (isTableLayout && !hasSearch && !hasFilter) return selectedConnections
    if (!hasSearch && !hasFilter) return orderFunc([...selectedConnections])

    const matchConns = selectedConnections.filter((conn) => {
      const { host, destinationIP, process, network } = conn.metadata
      if (networkFilter !== 'all' && network !== networkFilter) return false
      return (
        !hasSearch ||
        match(host || '') ||
        match(destinationIP || '') ||
        match(process || '')
      )
    })

    return orderFunc ? orderFunc(matchConns) : matchConns
  }, [
    selectedConnections,
    isTableLayout,
    hasSearch,
    hasFilter,
    networkFilter,
    match,
    curOrderOpt,
  ])

  const displayRows = useConnectionRowViews(
    isTableLayout ? EMPTY_CONNECTIONS : filterConn,
  )

  const [inspected, setInspected] = useState<{
    connection: IConnectionsItem
    closed: boolean
    preferredKind: ConnectionRuleKind
  } | null>(null)
  const [inspectorTab, setInspectorTab] = useState<'detail' | 'rule'>('detail')
  const [ruleSaving, setRuleSaving] = useState(false)

  const liveInspectedConnection = useMemo(() => {
    if (!inspected) return null
    return (
      selectedConnections.find((item) => item.id === inspected.connection.id) ??
      inspected.connection
    )
  }, [inspected, selectedConnections])

  const selectConnectionsType = useCallback(
    (type: 'active' | 'closed') => {
      if (type === connectionsType || ruleSaving) return
      setInspected(null)
      setInspectorTab('detail')
      setIsColumnManagerOpen(false)
      setConnectionsType(type)
    },
    [connectionsType, ruleSaving],
  )

  const showDetailById = useCallback(
    (id: string, preferredKind: ConnectionRuleKind = 'domain') => {
      const connection = filterConn.find((item) => item.id === id)
      if (!connection) return
      if (ruleSaving) return
      setInspected({
        connection,
        closed: connectionsType === 'closed',
        preferredKind,
      })
      setInspectorTab('detail')
    },
    [connectionsType, filterConn, ruleSaving],
  )

  const onCloseSingleConnection = useLockFn(async (id: string) => {
    await closeConnection(id)
  })

  const onCloseAll = useLockFn(() =>
    mutate(() => closeAllConnections(), {
      id: 'close-all-connections',
      errorNotice: false,
    }),
  )

  const hasTableData = filterConn.length > 0
  const closedCount = connections?.closedConnections.length ?? 0

  const layoutOptions = useMemo<ConsoleTabOption<'list' | 'table'>[]>(
    () => [
      {
        value: 'list',
        label: '',
        icon: <TableRowsRounded sx={{ fontSize: 16 }} />,
        title: t('shared.actions.listView'),
      },
      {
        value: 'table',
        label: '',
        icon: <TableChartRounded sx={{ fontSize: 16 }} />,
        title: t('shared.actions.tableView'),
      },
    ],
    [t],
  )

  const statusOptions = useMemo<ConsoleTabOption<'active' | 'closed'>[]>(
    () => [
      {
        value: 'active',
        label: t('connections.components.actions.active'),
        count: connections?.activeConnections.length ?? 0,
      },
      {
        value: 'closed',
        label: t('connections.components.actions.closed'),
        count: closedCount,
      },
    ],
    [closedCount, connections?.activeConnections.length, t],
  )

  const protocolOptions = useMemo<ConsoleTabOption<NetworkFilter>[]>(
    () => [
      { value: 'all', label: 'All' },
      { value: 'tcp', label: 'TCP' },
      { value: 'udp', label: 'UDP' },
    ],
    [],
  )

  return (
    <BasePage
      full
      title={
        <span style={{ whiteSpace: 'nowrap' }}>
          {t('connections.page.title')}
        </span>
      }
      contentStyle={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        borderRadius: '8px',
        minHeight: 0,
      }}
      header={
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              px: 1.25,
              py: 0.5,
              borderRadius: 'var(--cs-radius-sm)',
              bgcolor: 'var(--cs-surface)',
              border: '1px solid var(--cs-border-subtle)',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4 }}>
              <ArrowDownwardRounded
                sx={{ fontSize: 14, color: 'primary.main' }}
              />
              <Typography variant="caption" sx={{ fontWeight: 700 }}>
                {parseTraffic(traffic?.downTotal || 0).join(' ')}
              </Typography>
            </Box>
            <Box
              sx={{
                width: '1px',
                height: 12,
                bgcolor: 'var(--border-default)',
              }}
            />
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4 }}>
              <ArrowUpwardRounded
                sx={{ fontSize: 14, color: 'secondary.main' }}
              />
              <Typography variant="caption" sx={{ fontWeight: 700 }}>
                {parseTraffic(traffic?.upTotal || 0).join(' ')}
              </Typography>
            </Box>
          </Box>

          <ConsoleTabs
            size="xs"
            value={isTableLayout ? 'table' : 'list'}
            onChange={(layout) => setSetting((o) => ({ ...o, layout }))}
            options={layoutOptions}
            ariaLabel={t('connections.page.title')}
          />

          <Button
            size="small"
            variant="contained"
            color="error"
            onClick={() => void onCloseAll()}
            sx={{ borderRadius: '8px' }}
          >
            <span style={{ whiteSpace: 'nowrap' }}>
              {t('shared.actions.closeAll')}
            </span>
          </Button>
        </Box>
      }
    >
      <Box
        sx={{
          mx: 2,
          mt: 1.5,
          mb: 1.25,
          p: 1,
          borderRadius: 'var(--cs-radius-md)',
          bgcolor: 'var(--cs-surface)',
          border: '1px solid var(--cs-border-subtle)',
          boxShadow: 'var(--cs-shadow-card)',
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          flexWrap: 'wrap',
          userSelect: 'text',
          flexShrink: 0,
        }}
      >
        <ConsoleTabs
          size="sm"
          value={connectionsType}
          onChange={selectConnectionsType}
          options={statusOptions}
          disabled={ruleSaving}
        />

        <ConsoleTabs
          size="xs"
          value={networkFilter}
          onChange={(proto) => {
            savedNetworkFilter = proto
            setNetworkFilter(proto)
          }}
          options={protocolOptions}
        />

        {!isTableLayout && (
          <BaseStyledSelect
            sx={{ width: 136, height: 34, mr: 0 }}
            value={curOrderOpt}
            onChange={(e) => setCurOrderOpt(e.target.value as OrderKey)}
          >
            {ORDER_OPTIONS.map((option) => (
              <MenuItem key={option.id} value={option.id}>
                <span style={{ fontSize: 13.5 }}>{t(option.labelKey)}</span>
              </MenuItem>
            ))}
          </BaseStyledSelect>
        )}

        <Box
          sx={{
            flex: 1,
            minWidth: 180,
            display: 'flex',
            alignItems: 'center',
            '& > *': {
              flex: 1,
            },
          }}
        >
          <BaseSearchBox
            defaultValue={searchState.text}
            {...searchState}
            onSearch={onSearch}
          />
        </Box>

        {connectionsType === 'closed' && closedCount > 0 && (
          <Button
            size="small"
            variant="outlined"
            startIcon={<DeleteForeverRounded fontSize="small" />}
            onClick={() => clearClosedConnections()}
            sx={{ flexShrink: 0, whiteSpace: 'nowrap' }}
          >
            {t('shared.actions.clear')}
          </Button>
        )}

        {isTableLayout && hasTableData && (
          <Tooltip title={t('connections.components.columnManager.title')}>
            <IconButton
              size="small"
              aria-label={t('connections.components.columnManager.title')}
              onClick={() => setIsColumnManagerOpen(true)}
              sx={{
                flex: '0 0 auto',
                border: '1px solid var(--border-subtle)',
                borderRadius: '8px',
              }}
            >
              <ViewColumnRounded fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
      </Box>

      <Box sx={{ mx: 2, mb: 2, flex: 1, minHeight: 0, display: 'flex' }}>
        <ConsoleMasterDetail
          inspectorOpen={Boolean(liveInspectedConnection)}
          inspectorWidth="default"
          inspectorDisableClose={ruleSaving}
          inspectorTitle={
            liveInspectedConnection
              ? liveInspectedConnection.metadata.host ||
                liveInspectedConnection.metadata.destinationIP ||
                liveInspectedConnection.metadata.remoteDestination
              : ''
          }
          inspectorSubtitle={
            liveInspectedConnection
              ? `${liveInspectedConnection.metadata.type} · ${liveInspectedConnection.metadata.network.toUpperCase()}`
              : undefined
          }
          onCloseInspector={() => {
            if (ruleSaving) return
            setInspected(null)
            setInspectorTab('detail')
          }}
          mainPane={
            <Box
              sx={{
                height: '100%',
                minHeight: 0,
                display: 'flex',
                flexDirection: 'column',
                borderRadius: 'var(--cs-radius-md)',
                bgcolor: 'var(--cs-surface)',
                border: '1px solid var(--cs-border-subtle)',
                boxShadow: 'var(--cs-shadow-card)',
                overflow: 'hidden',
              }}
            >
              {!hasTableData ? (
                <BaseEmpty />
              ) : isTableLayout ? (
                <ConnectionTable
                  connections={filterConn}
                  onShowDetail={showDetailById}
                  columnManagerOpen={isColumnManagerOpen}
                  onCloseColumnManager={() => setIsColumnManagerOpen(false)}
                  closed={connectionsType === 'closed'}
                  selectedId={liveInspectedConnection?.id ?? null}
                  onCloseConnection={
                    connectionsType === 'active'
                      ? (id) => void onCloseSingleConnection(id)
                      : undefined
                  }
                />
              ) : (
                <VirtualList
                  key={connectionsType}
                  count={displayRows.length}
                  estimateSize={58}
                  renderItem={(i) => (
                    <ConnectionRowItem
                      row={displayRows[i]}
                      closed={connectionsType === 'closed'}
                      onShowDetail={showDetailById}
                    />
                  )}
                  style={{
                    flex: 1,
                    WebkitOverflowScrolling: 'touch',
                    overscrollBehavior: 'contain',
                  }}
                />
              )}
            </Box>
          }
          inspector={
            liveInspectedConnection && inspected ? (
              <ConnectionInspectorPanel
                data={liveInspectedConnection}
                closed={inspected.closed}
                preferredKind={inspected.preferredKind}
                tab={inspectorTab}
                onTabChange={setInspectorTab}
                onSavingChange={setRuleSaving}
                onClose={() => {
                  if (ruleSaving) return
                  setInspected(null)
                  setInspectorTab('detail')
                }}
              />
            ) : undefined
          }
        />
      </Box>
    </BasePage>
  )
}

export default ConnectionsPage
