import { DeleteOutlineRounded } from '@mui/icons-material'
import {
  Box,
  Button,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  TextField,
  Typography,
} from '@mui/material'
import { useLockFn } from 'ahooks'
import { nanoid } from 'nanoid'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import {
  BaseEmpty,
  BasePage,
  BaseSearchBox,
  Switch,
  VirtualList,
  type VirtualListHandle,
} from '@/components/base'
import { ScrollTopButton } from '@/components/layout/scroll-top-button'
import { ProviderButton } from '@/components/rule/provider-button'
import RuleItem from '@/components/rule/rule-item'
import { ProcessCatalogSection } from '@/components/shared/process-catalog-section'
import { usePageSearch } from '@/hooks/use-page-search'
import { useSystemState } from '@/hooks/use-system-state'
import { useVerge } from '@/hooks/use-verge'
import { useVisibility } from '@/hooks/use-visibility'
import { useAppRefreshers, useRulesData } from '@/providers/app-data-context'
import type { ProcessEntry } from '@/services/bindings'
import {
  getDefaultProxyDomains,
  getInstalledApps,
  getProcessCatalog,
} from '@/services/cmds'
import { showNotice } from '@/services/notice-service'
import { requestService } from '@/services/service-request'
import {
  ConsoleBanner,
  ConsoleSurface,
  ConsoleTabs,
  type ConsoleTabOption,
} from '@/ui/console'
import {
  formatDirectEntryRulePreview,
  formatProxyDomainRulePreview,
  parseDirectEntriesInput,
  parseProxyDomainsInput,
} from '@/utils/proxy-domain'

type RulesTab = 'domains' | 'apps' | 'effective'

interface InstalledApp {
  name: string
  process: string
  path: string
}

const RulesPage = () => {
  const { t } = useTranslation()
  const { verge, patchVerge } = useVerge()
  const { isTunModeAvailable } = useSystemState()
  const { rules = [] } = useRulesData()
  const { refreshRules } = useAppRefreshers()
  const { searchState, match, onSearch } = usePageSearch('rules')
  const virtuosoRef = useRef<VirtualListHandle>(null)
  const [showScrollTop, setShowScrollTop] = useState(false)
  const pageVisible = useVisibility()

  const [tab, setTab] = useState<RulesTab>('domains')
  const [domainInput, setDomainInput] = useState('')
  const [directInput, setDirectInput] = useState('')
  const [domainQuery, setDomainQuery] = useState('')
  const [installed, setInstalled] = useState<InstalledApp[]>([])
  const [catalog, setCatalog] = useState<ProcessEntry[]>([])
  const [appQuery, setAppQuery] = useState('')
  const [manualProcess, setManualProcess] = useState('')

  const domains = useMemo(
    () => verge?.app_proxy_domains ?? [],
    [verge?.app_proxy_domains],
  )
  const apps = useMemo(
    () => verge?.app_proxy_apps ?? [],
    [verge?.app_proxy_apps],
  )
  const processes = useMemo(
    () => verge?.app_proxy_processes ?? [],
    [verge?.app_proxy_processes],
  )
  const direct = useMemo(
    () => verge?.app_proxy_direct ?? [],
    [verge?.app_proxy_direct],
  )

  useEffect(() => {
    if (pageVisible) {
      void refreshRules()
    }
  }, [refreshRules, pageVisible])

  useEffect(() => {
    if (tab !== 'apps' || installed.length > 0) return
    void getInstalledApps()
      .then(setInstalled)
      .catch(() => {
        showNotice.error('settings.modals.appProxy.messages.loadFailed')
      })
  }, [tab, installed.length])

  useEffect(() => {
    if (tab !== 'apps' || catalog.length > 0) return
    void getProcessCatalog()
      .then(setCatalog)
      .catch(() => {
        showNotice.error('settings.modals.appProxy.messages.loadFailed')
      })
  }, [tab, catalog.length])

  const filteredDomains = useMemo(() => {
    const keyword = domainQuery.trim().toLowerCase()
    return keyword
      ? domains.filter((domain) => domain.toLowerCase().includes(keyword))
      : domains
  }, [domains, domainQuery])

  const appCandidates = useMemo(() => {
    const keyword = appQuery.trim().toLowerCase()
    return installed
      .filter(
        (app) =>
          !apps.some((selected) =>
            app.path && selected.path
              ? selected.path === app.path
              : selected.process.toLowerCase() === app.process.toLowerCase(),
          ),
      )
      .filter(
        (app) =>
          !keyword ||
          app.name.toLowerCase().includes(keyword) ||
          app.process.toLowerCase().includes(keyword),
      )
      .slice(0, 100)
  }, [installed, apps, appQuery])

  const filteredRules = useMemo(() => {
    const indices: number[] = []
    for (let i = 0; i < rules.length; i++) {
      if (match(rules[i].payload ?? '')) indices.push(i)
    }
    return indices
  }, [rules, match])

  const saveDomains = useLockFn(async (nextDomains: string[]) => {
    await patchVerge({ app_proxy_domains: nextDomains })
    await refreshRules()
  })

  const saveDirect = useLockFn(async (nextDirect: string[]) => {
    await patchVerge({ app_proxy_direct: nextDirect })
    await refreshRules()
  })

  const handleAddDirect = useLockFn(async () => {
    const added = parseDirectEntriesInput(directInput)
    if (added.length === 0) {
      showNotice.error('settings.modals.appProxy.direct.invalid')
      return
    }
    try {
      await saveDirect([
        ...added,
        ...direct.filter((entry) => !added.includes(entry)),
      ])
      setDirectInput('')
      showNotice.success('rules.page.messages.updated')
    } catch (err) {
      showNotice.error(err)
    }
  })

  const handleDeleteDirect = useLockFn(async (target: string) => {
    try {
      await saveDirect(direct.filter((entry) => entry !== target))
      showNotice.success('rules.page.messages.updated')
    } catch (err) {
      showNotice.error(err)
    }
  })

  const saveApps = useLockFn(async (nextApps: typeof apps) => {
    await patchVerge({ app_proxy_apps: nextApps })
    await refreshRules()
  })

  const saveProcesses = useLockFn(async (nextProcesses: string[]) => {
    await patchVerge({ app_proxy_processes: nextProcesses })
    await refreshRules()
  })

  const handleToggleProcess = useLockFn(
    async (process: string, checked: boolean) => {
      try {
        await saveProcesses(
          checked
            ? [...processes, process]
            : processes.filter((item) => item !== process),
        )
      } catch (err) {
        showNotice.error(err)
      }
    },
  )

  const handleAddDomains = useLockFn(async () => {
    const { valid, invalid } = parseProxyDomainsInput(domainInput)
    if (valid.length === 0 || invalid.length > 0) {
      showNotice.error('settings.modals.appProxy.messages.invalidDomain')
      return
    }
    const added = valid.filter((domain) => !domains.includes(domain))
    if (added.length === 0) {
      showNotice.error('settings.modals.appProxy.messages.duplicateDomain')
      return
    }
    try {
      await saveDomains([...added, ...domains])
      setDomainInput('')
      showNotice.success('rules.page.messages.updated')
    } catch (err) {
      showNotice.error(err)
    }
  })

  const handleDeleteDomain = useLockFn(async (target: string) => {
    try {
      await saveDomains(domains.filter((domain) => domain !== target))
      showNotice.success('rules.page.messages.updated')
    } catch (err) {
      showNotice.error(err)
    }
  })

  const handleResetDefaultDomains = useLockFn(async () => {
    try {
      const defaults = await getDefaultProxyDomains()
      await saveDomains(defaults)
      setDomainQuery('')
      showNotice.success('rules.page.messages.resetDone')
    } catch (err) {
      showNotice.error(err)
    }
  })

  const handleAddApp = useLockFn(
    async (name: string, process: string, path = '') => {
      const trimmedProcess = process.trim()
      if (!trimmedProcess || trimmedProcess.includes(',')) {
        showNotice.error('settings.modals.appProxy.messages.invalidProcess')
        return
      }
      if (
        apps.some((app) =>
          path && app.path
            ? app.path === path
            : app.process.toLowerCase() === trimmedProcess.toLowerCase(),
        )
      ) {
        showNotice.error('settings.modals.appProxy.messages.duplicate')
        return
      }
      try {
        await saveApps([
          ...apps,
          {
            uid: nanoid(),
            name: name.trim() || trimmedProcess,
            process: trimmedProcess,
            path,
            enabled: true,
          },
        ])
        setAppQuery('')
        setManualProcess('')
        showNotice.success('rules.page.messages.updated')
      } catch (err) {
        showNotice.error(err)
      }
    },
  )

  const handleToggleApp = useLockFn(async (uid: string, enabled: boolean) => {
    try {
      await saveApps(
        apps.map((app) => (app.uid === uid ? { ...app, enabled } : app)),
      )
    } catch (err) {
      showNotice.error(err)
    }
  })

  const handleDeleteApp = useLockFn(async (uid: string) => {
    try {
      await saveApps(apps.filter((app) => app.uid !== uid))
      showNotice.success('rules.page.messages.updated')
    } catch (err) {
      showNotice.error(err)
    }
  })

  const handleEnableTun = useLockFn(async () => {
    try {
      if (!isTunModeAvailable) {
        requestService({
          reason: 'tunNeedsService',
          restore: { enable_tun_mode: true },
        })
        return
      }
      await patchVerge({ enable_tun_mode: true })
      showNotice.success('settings.modals.appProxy.actions.enableTunDone')
    } catch (err) {
      showNotice.error(err)
    }
  })

  const handleScroll = useCallback((e: Event) => {
    setShowScrollTop((e.target as HTMLElement).scrollTop > 100)
  }, [])

  const scrollToTop = () => {
    virtuosoRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const tabOptions = useMemo<ConsoleTabOption<RulesTab>[]>(
    () => [
      {
        value: 'domains',
        label: t('rules.page.tabs.domains'),
        count: domains.length,
      },
      {
        value: 'apps',
        label: t('rules.page.tabs.apps'),
        count: apps.length,
      },
      {
        value: 'effective',
        label: t('rules.page.tabs.effective'),
        count: rules.length,
      },
    ],
    [apps.length, domains.length, rules.length, t],
  )

  return (
    <BasePage
      full
      title={t('rules.page.title')}
      header={
        <ConsoleTabs
          value={tab}
          onChange={setTab}
          options={tabOptions}
          size="sm"
          ariaLabel={t('rules.page.title')}
        />
      }
      contentStyle={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {tab === 'domains' && (
        <Box
          sx={{
            flex: 1,
            minHeight: 0,
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              md: 'minmax(0, 1.15fr) minmax(0, 0.85fr)',
            },
            gap: 1.5,
            p: 1.5,
            overflow: { xs: 'auto', md: 'hidden' },
          }}
        >
          <ConsoleSurface
            title={t('rules.page.tabs.domains')}
            badge={domains.length}
            action={
              <Button
                size="small"
                variant="outlined"
                onClick={() => void handleResetDefaultDomains()}
              >
                {t('rules.page.actions.resetDefaults')}
              </Button>
            }
            sx={{
              display: 'flex',
              flexDirection: 'column',
              minHeight: 0,
              '& .cs-surface__body': {
                display: 'flex',
                flexDirection: 'column',
                flex: 1,
                minHeight: 0,
                gap: 1.25,
              },
            }}
          >
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
              <TextField
                fullWidth
                size="small"
                value={domainInput}
                placeholder={t('rules.page.fields.addDomainPlaceholder')}
                onChange={(event) => setDomainInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') void handleAddDomains()
                }}
              />
              <Button
                variant="contained"
                onClick={() => void handleAddDomains()}
                sx={{ flexShrink: 0 }}
              >
                {t('settings.modals.appProxy.actions.add')}
              </Button>
            </Box>

            <TextField
              fullWidth
              size="small"
              value={domainQuery}
              placeholder={t('rules.page.fields.searchDomains')}
              onChange={(event) => setDomainQuery(event.target.value)}
            />

            {filteredDomains.length === 0 ? (
              <Box
                sx={{
                  flex: 1,
                  minHeight: 160,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <BaseEmpty
                  compact
                  textKey="settings.modals.appProxy.messages.emptyDomains"
                />
              </Box>
            ) : (
              <List
                dense
                sx={{
                  flex: 1,
                  minHeight: 0,
                  overflowY: 'auto',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 1,
                }}
              >
                {filteredDomains.map((domain, index) => (
                  <Box key={domain}>
                    {index > 0 && <Divider component="li" />}
                    <ListItem
                      secondaryAction={
                        <IconButton
                          edge="end"
                          size="small"
                          onClick={() => void handleDeleteDomain(domain)}
                        >
                          <DeleteOutlineRounded fontSize="small" />
                        </IconButton>
                      }
                    >
                      <ListItemText
                        primary={domain}
                        secondary={formatProxyDomainRulePreview(domain)}
                      />
                    </ListItem>
                  </Box>
                ))}
              </List>
            )}
          </ConsoleSurface>

          <ConsoleSurface
            title={t('settings.modals.appProxy.direct.title')}
            subtitle={t('settings.modals.appProxy.direct.hint')}
            badge={direct.length}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              minHeight: 0,
              '& .cs-surface__body': {
                display: 'flex',
                flexDirection: 'column',
                flex: 1,
                minHeight: 0,
                gap: 1.25,
              },
            }}
          >
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
              <TextField
                fullWidth
                size="small"
                value={directInput}
                placeholder={t('settings.modals.appProxy.direct.placeholder')}
                onChange={(event) => setDirectInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') void handleAddDirect()
                }}
              />
              <Button
                variant="contained"
                onClick={() => void handleAddDirect()}
                sx={{ flexShrink: 0 }}
              >
                {t('settings.modals.appProxy.actions.add')}
              </Button>
            </Box>

            {direct.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                {t('settings.modals.appProxy.direct.empty')}
              </Typography>
            ) : (
              <List
                dense
                sx={{
                  flex: 1,
                  minHeight: 0,
                  overflowY: 'auto',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 1,
                }}
              >
                {direct.map((entry, index) => (
                  <Box key={entry}>
                    {index > 0 && <Divider component="li" />}
                    <ListItem
                      secondaryAction={
                        <IconButton
                          edge="end"
                          size="small"
                          onClick={() => void handleDeleteDirect(entry)}
                        >
                          <DeleteOutlineRounded fontSize="small" />
                        </IconButton>
                      }
                    >
                      <ListItemText
                        primary={entry}
                        secondary={formatDirectEntryRulePreview(entry)}
                      />
                    </ListItem>
                  </Box>
                ))}
              </List>
            )}
          </ConsoleSurface>
        </Box>
      )}

      {tab === 'apps' && (
        <Box
          sx={{
            flex: 1,
            minHeight: 0,
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              md: 'minmax(0, 1.05fr) minmax(0, 0.95fr)',
            },
            gap: 1.5,
            p: 1.5,
            overflow: { xs: 'auto', md: 'hidden' },
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 1.5,
              minHeight: 0,
            }}
          >
            {!verge?.enable_tun_mode && (
              <ConsoleBanner
                severity="info"
                action={
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => void handleEnableTun()}
                  >
                    {t(
                      isTunModeAvailable
                        ? 'settings.modals.appProxy.actions.optionalTun'
                        : 'settings.sections.proxyControl.actions.installService',
                    )}
                  </Button>
                }
              >
                {t('settings.modals.appProxy.fields.systemProxyHint')}
              </ConsoleBanner>
            )}

            <ConsoleSurface
              title={t('settings.modals.appProxy.fields.added')}
              badge={apps.length}
              sx={{
                flex: 1,
                minHeight: 0,
                display: 'flex',
                flexDirection: 'column',
                '& .cs-surface__body': {
                  display: 'flex',
                  flexDirection: 'column',
                  flex: 1,
                  minHeight: 0,
                },
              }}
            >
              {apps.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  {t('settings.modals.appProxy.messages.empty')}
                </Typography>
              ) : (
                <List
                  dense
                  sx={{
                    flex: 1,
                    minHeight: 0,
                    overflowY: 'auto',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 1,
                  }}
                >
                  {apps.map((app, index) => (
                    <Box key={app.uid}>
                      {index > 0 && <Divider component="li" />}
                      <ListItem
                        secondaryAction={
                          <IconButton
                            edge="end"
                            size="small"
                            onClick={() => void handleDeleteApp(app.uid)}
                          >
                            <DeleteOutlineRounded fontSize="small" />
                          </IconButton>
                        }
                      >
                        <ListItemText
                          primary={app.name}
                          secondary={app.path || app.process}
                          sx={{ marginRight: 4 }}
                        />
                        <Switch
                          edge="end"
                          size="small"
                          checked={app.enabled}
                          onChange={(_, checked) =>
                            void handleToggleApp(app.uid, checked)
                          }
                        />
                      </ListItem>
                    </Box>
                  ))}
                </List>
              )}
            </ConsoleSurface>
          </Box>

          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 1.5,
              minHeight: 0,
              overflowY: 'auto',
            }}
          >
            <ConsoleSurface
              title={t('settings.modals.appProxy.actions.add')}
              sx={{
                '& .cs-surface__body': {
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1.25,
                },
              }}
            >
              {installed.length > 0 && (
                <>
                  <TextField
                    size="small"
                    value={appQuery}
                    placeholder={t('settings.modals.appProxy.fields.search')}
                    onChange={(event) => setAppQuery(event.target.value)}
                  />
                  {appQuery.trim() !== '' && appCandidates.length > 0 && (
                    <List
                      dense
                      sx={{
                        maxHeight: 180,
                        overflowY: 'auto',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 1,
                      }}
                    >
                      {appCandidates.map((app) => (
                        <ListItemButton
                          key={app.path}
                          onClick={() =>
                            void handleAddApp(app.name, app.process, app.path)
                          }
                        >
                          <ListItemText
                            primary={app.name}
                            secondary={app.process}
                          />
                        </ListItemButton>
                      ))}
                    </List>
                  )}
                </>
              )}

              <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                <TextField
                  fullWidth
                  size="small"
                  value={manualProcess}
                  placeholder={t('settings.modals.appProxy.fields.manual')}
                  onChange={(event) => setManualProcess(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      void handleAddApp(manualProcess, manualProcess)
                    }
                  }}
                />
                <Button
                  variant="outlined"
                  onClick={() =>
                    void handleAddApp(manualProcess, manualProcess)
                  }
                  sx={{ flexShrink: 0 }}
                >
                  {t('settings.modals.appProxy.actions.add')}
                </Button>
              </Box>
            </ConsoleSurface>

            {catalog.length > 0 && (
              <ConsoleSurface>
                <ProcessCatalogSection
                  catalog={catalog}
                  selected={processes}
                  onToggle={(process, checked) =>
                    void handleToggleProcess(process, checked)
                  }
                />
              </ConsoleSurface>
            )}
          </Box>
        </Box>
      )}

      {tab === 'effective' && (
        <>
          <Box
            sx={{
              px: 1.5,
              py: 1,
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              borderBottom: '1px solid var(--border-subtle)',
              flexShrink: 0,
            }}
          >
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <BaseSearchBox
                defaultValue={searchState.text}
                {...searchState}
                onSearch={onSearch}
              />
            </Box>
            <ProviderButton />
          </Box>

          {filteredRules && filteredRules.length > 0 ? (
            <>
              <VirtualList
                ref={virtuosoRef}
                count={filteredRules.length}
                estimateSize={40}
                renderItem={(i) => (
                  <RuleItem
                    value={rules[filteredRules[i]]}
                    lineNo={filteredRules[i] + 1}
                  />
                )}
                style={{ flex: 1 }}
                onScroll={handleScroll}
              />
              <ScrollTopButton onClick={scrollToTop} show={showScrollTop} />
            </>
          ) : (
            <BaseEmpty />
          )}
        </>
      )}
    </BasePage>
  )
}

export default RulesPage
