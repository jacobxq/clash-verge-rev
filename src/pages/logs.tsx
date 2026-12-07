import {
  OpenInNewRounded,
  PauseCircleOutlineRounded,
  PlayCircleOutlineRounded,
  SwapVertRounded,
} from '@mui/icons-material'
import { Box, Button, IconButton } from '@mui/material'
import { useEffect, useMemo, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'

import {
  BaseEmpty,
  BasePage,
  BaseSearchBox,
  VirtualList,
  type VirtualListHandle,
} from '@/components/base'
import LogItem from '@/components/log/log-item'
import { useClashLog } from '@/hooks/use-clash-log'
import { useLogData } from '@/hooks/use-log-data'
import { usePageSearch } from '@/hooks/use-page-search'
import { ConsoleBadge, ConsoleTabs, type ConsoleTabOption } from '@/ui/console'

const LOG_LEVEL_OPTIONS: {
  value: LogFilter
  labelKey:
    | 'shared.filters.logLevels.all'
    | 'shared.filters.logLevels.debug'
    | 'shared.filters.logLevels.info'
    | 'shared.filters.logLevels.warn'
    | 'shared.filters.logLevels.error'
}[] = [
  { value: 'all', labelKey: 'shared.filters.logLevels.all' },
  { value: 'debug', labelKey: 'shared.filters.logLevels.debug' },
  { value: 'info', labelKey: 'shared.filters.logLevels.info' },
  { value: 'warn', labelKey: 'shared.filters.logLevels.warn' },
  { value: 'err', labelKey: 'shared.filters.logLevels.error' },
]

const KERNEL_LEVEL_RANK: Record<string, number> = {
  debug: 0,
  info: 1,
  warning: 2,
  warn: 2,
  error: 3,
  err: 3,
  silent: 4,
}

const FILTER_LEVEL_RANK: Record<LogFilter, number> = {
  all: 0,
  debug: 0,
  info: 1,
  warn: 2,
  err: 3,
}

const LogPage = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [clashLog, setClashLog] = useClashLog()
  const enableLog = clashLog.enable
  const logState = clashLog.logFilter
  const logOrder = clashLog.logOrder ?? 'asc'
  const isDescending = logOrder === 'desc'

  const { searchState, match, onSearch } = usePageSearch('logs')
  const {
    response: { data: logData },
    refreshGetClashLog,
  } = useLogData()

  const filterLogs = useMemo(() => {
    if (!logData || logData.length === 0) {
      return []
    }

    const hasSearch = searchState.text.length > 0
    if (!hasSearch && logState === 'all') return logData

    return logData.filter((data) => {
      if (logState !== 'all' && !data.type.includes(logState)) return false
      if (!hasSearch) return true

      const searchText = `${data.time || ''} ${data.type} ${data.payload}`
      return match(searchText)
    })
  }, [logData, logState, match, searchState.text])

  const filteredLogs = useMemo(
    () => (isDescending ? [...filterLogs].reverse() : filterLogs),
    [filterLogs, isDescending],
  )

  const scrollRef = useRef({ isNearBottom: true })
  const virtuosoRef = useRef<VirtualListHandle>(null)

  useEffect(() => {
    if (!isDescending && scrollRef.current.isNearBottom) {
      virtuosoRef.current?.scrollToIndex(filteredLogs.length - 1, {
        behavior: 'smooth',
      })
    }
  }, [isDescending, filteredLogs.length])

  const handleLogLevelChange = (newLevel: LogFilter) => {
    setClashLog((pre) => ({ ...pre!, logFilter: newLevel }))
  }

  const handleToggleLog = async () => {
    setClashLog((pre) => ({ ...pre!, enable: !enableLog }))
  }

  const handleToggleOrder = () => {
    setClashLog((pre) => ({
      ...pre!,
      logOrder: pre!.logOrder === 'desc' ? 'asc' : 'desc',
    }))
  }

  const levelOptions = useMemo<ConsoleTabOption<LogFilter>[]>(
    () =>
      LOG_LEVEL_OPTIONS.map((option) => ({
        value: option.value,
        label: t(option.labelKey),
      })),
    [t],
  )

  const normalizedKernelLevel = (clashLog.logLevel || 'info').toLowerCase()
  const kernelRank = KERNEL_LEVEL_RANK[normalizedKernelLevel] ?? 1
  const filterRank = FILTER_LEVEL_RANK[logState] ?? 0
  const isLevelFilteredByCore =
    normalizedKernelLevel === 'silent' ||
    (logState !== 'all' && filterRank < kernelRank)

  return (
    <BasePage
      full
      title={t('logs.page.title')}
      contentStyle={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
      header={
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <ConsoleBadge
            tone={enableLog ? 'success' : 'warning'}
            liveDot={enableLog}
            icon={
              enableLog ? (
                <PauseCircleOutlineRounded sx={{ fontSize: 15 }} />
              ) : (
                <PlayCircleOutlineRounded sx={{ fontSize: 15 }} />
              )
            }
            label={t(
              enableLog ? 'shared.actions.pause' : 'shared.actions.resume',
            )}
            onClick={() => void handleToggleLog()}
          />

          <IconButton
            title={t(
              isDescending
                ? 'logs.actions.showAscending'
                : 'logs.actions.showDescending',
            )}
            aria-label={t(
              isDescending
                ? 'logs.actions.showAscending'
                : 'logs.actions.showDescending',
            )}
            size="small"
            color="inherit"
            onClick={handleToggleOrder}
            sx={{
              border: '1px solid var(--cs-border-subtle)',
              borderRadius: 'var(--cs-radius-sm)',
            }}
          >
            <SwapVertRounded
              fontSize="small"
              sx={{
                transform: isDescending ? 'scaleY(-1)' : 'none',
                transition: 'transform 0.2s ease',
              }}
            />
          </IconButton>

          <Button
            size="small"
            variant="outlined"
            onClick={() => {
              refreshGetClashLog(true)
            }}
          >
            {t('shared.actions.clear')}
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
          flexShrink: 0,
        }}
      >
        <ConsoleTabs
          size="sm"
          value={logState}
          onChange={handleLogLevelChange}
          options={levelOptions}
          ariaLabel={t('logs.page.title')}
        />

        <ConsoleBadge
          tone={isLevelFilteredByCore ? 'warning' : 'neutral'}
          label={t('settings.sections.clash.form.fields.logLevel')}
          value={normalizedKernelLevel.toUpperCase()}
          trailing={<OpenInNewRounded sx={{ fontSize: 12 }} />}
          title={t('settings.sections.clash.form.tooltips.logLevel')}
          onClick={() =>
            void navigate('/settings', {
              state: {
                section: 'clash',
                locateEntryId: 'settings.sections.clash.form.fields.logLevel',
              },
            })
          }
        />

        <Box sx={{ flex: 1, minWidth: 180 }}>
          <BaseSearchBox
            defaultValue={searchState.text}
            {...searchState}
            onSearch={onSearch}
          />
        </Box>
      </Box>

      <Box
        sx={{
          mx: 2,
          mb: 2,
          flex: 1,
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
        {filteredLogs.length > 0 ? (
          <VirtualList
            ref={virtuosoRef}
            count={filteredLogs.length}
            estimateSize={52}
            renderItem={(i) => (
              <LogItem
                value={filteredLogs[i]}
                searchState={searchState}
                showCopyButton
              />
            )}
            onScroll={(event) => {
              const element = event.currentTarget as HTMLDivElement
              scrollRef.current.isNearBottom =
                element.scrollHeight -
                  element.scrollTop -
                  element.clientHeight <=
                20
            }}
            style={{ flex: 1 }}
          />
        ) : (
          <BaseEmpty />
        )}
      </Box>
    </BasePage>
  )
}

export default LogPage
