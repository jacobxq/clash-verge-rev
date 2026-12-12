import { DeleteOutlineRounded } from '@mui/icons-material'
import {
  Box,
  Button,
  Chip,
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
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { BasePage, Switch } from '@/components/base'
import { ProcessCatalogSection } from '@/components/shared/process-catalog-section'
import { useSystemState } from '@/hooks/use-system-state'
import { useVerge } from '@/hooks/use-verge'
import type { ProcessEntry } from '@/services/bindings'
import {
  getDefaultProxyDomains,
  getInstalledApps,
  getProcessCatalog,
} from '@/services/cmds'
import { showNotice } from '@/services/notice-service'
import { requestService } from '@/services/service-request'
import { ConsoleBanner, ConsoleSurface } from '@/ui/console'
import getSystem from '@/utils/get-system'
import {
  parseDirectEntriesInput,
  parseProxyDomainsInput,
} from '@/utils/proxy-domain'

const OS = getSystem()

interface InstalledApp {
  name: string
  process: string
  path: string
}

const AppProxyPage = () => {
  const { t } = useTranslation()
  const { verge, patchVerge } = useVerge()
  const { isTunModeAvailable } = useSystemState()

  const [installed, setInstalled] = useState<InstalledApp[]>([])
  const [catalog, setCatalog] = useState<ProcessEntry[]>([])
  const [query, setQuery] = useState('')
  const [manual, setManual] = useState('')
  const [domainInput, setDomainInput] = useState('')
  const [domainQuery, setDomainQuery] = useState('')
  const [directInput, setDirectInput] = useState('')

  const apps = useMemo(
    () =>
      (verge?.app_proxy_apps ?? []).map((app) => ({
        uid: app.uid || nanoid(),
        name: app.name || app.process,
        process: app.process,
        path: app.path ?? '',
        enabled: app.enabled ?? true,
      })),
    [verge?.app_proxy_apps],
  )
  const processes = useMemo(
    () => verge?.app_proxy_processes ?? [],
    [verge?.app_proxy_processes],
  )
  const domains = useMemo(
    () => verge?.app_proxy_domains ?? [],
    [verge?.app_proxy_domains],
  )
  const direct = useMemo(
    () => verge?.app_proxy_direct ?? [],
    [verge?.app_proxy_direct],
  )

  useEffect(() => {
    let active = true

    void getInstalledApps()
      .then((list) => {
        if (active) setInstalled(list)
      })
      .catch(() => {
        if (active) {
          showNotice.error('settings.modals.appProxy.messages.loadFailed')
        }
      })

    void getProcessCatalog()
      .then((list) => {
        if (active) setCatalog(list)
      })
      .catch(() => {
        if (active) {
          showNotice.error('settings.modals.appProxy.messages.loadFailed')
        }
      })

    return () => {
      active = false
    }
  }, [])

  const candidates = useMemo(() => {
    const keyword = query.trim().toLowerCase()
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
  }, [apps, installed, query])

  const filteredDomains = useMemo(() => {
    const keyword = domainQuery.trim().toLowerCase()
    return keyword
      ? domains.filter((domain) => domain.toLowerCase().includes(keyword))
      : domains
  }, [domains, domainQuery])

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
      const next = [
        ...apps,
        {
          uid: nanoid(),
          name: name.trim() || trimmedProcess,
          process: trimmedProcess,
          path,
          enabled: true,
        },
      ]
      try {
        await patchVerge({ app_proxy_apps: next })
        setQuery('')
        setManual('')
      } catch (err) {
        showNotice.error(err)
      }
    },
  )

  const handleToggleApp = useLockFn(async (uid: string, checked: boolean) => {
    const next = apps.map((app) =>
      app.uid === uid ? { ...app, enabled: checked } : app,
    )
    try {
      await patchVerge({ app_proxy_apps: next })
    } catch (err) {
      showNotice.error(err)
    }
  })

  const handleDeleteApp = useLockFn(async (uid: string) => {
    const next = apps.filter((app) => app.uid !== uid)
    try {
      await patchVerge({ app_proxy_apps: next })
    } catch (err) {
      showNotice.error(err)
    }
  })

  const handleToggleProcess = useLockFn(
    async (process: string, checked: boolean) => {
      const next = checked
        ? [...processes, process]
        : processes.filter((item) => item !== process)
      try {
        await patchVerge({ app_proxy_processes: next })
      } catch (err) {
        showNotice.error(err)
      }
    },
  )

  const handleAddDomain = useLockFn(async () => {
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
      await patchVerge({ app_proxy_domains: [...added, ...domains] })
      setDomainInput('')
    } catch (err) {
      showNotice.error(err)
    }
  })

  const handleDeleteDomain = useLockFn(async (domain: string) => {
    try {
      await patchVerge({
        app_proxy_domains: domains.filter((item) => item !== domain),
      })
    } catch (err) {
      showNotice.error(err)
    }
  })

  const handleResetDefaultDomains = useLockFn(async () => {
    try {
      const defaults = await getDefaultProxyDomains()
      await patchVerge({ app_proxy_domains: defaults })
      setDomainQuery('')
      showNotice.success('rules.page.messages.resetDone')
    } catch (err) {
      showNotice.error(err)
    }
  })

  const handleAddDirect = useLockFn(async () => {
    const added = parseDirectEntriesInput(directInput)
    if (added.length === 0) {
      showNotice.error('settings.modals.appProxy.direct.invalid')
      return
    }
    const next = [...added, ...direct.filter((item) => !added.includes(item))]
    try {
      await patchVerge({ app_proxy_direct: next })
      setDirectInput('')
    } catch (err) {
      showNotice.error(err)
    }
  })

  const handleDeleteDirect = useLockFn(async (entry: string) => {
    try {
      await patchVerge({
        app_proxy_direct: direct.filter((item) => item !== entry),
      })
    } catch (err) {
      showNotice.error(err)
    }
  })

  return (
    <BasePage
      full
      title={t('settings.modals.appProxy.title')}
      contentStyle={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'auto',
      }}
    >
      <Box
        sx={{
          p: 1.5,
          display: 'flex',
          flexDirection: 'column',
          gap: 1.5,
        }}
      >
        <Typography variant="body2" color="text.secondary">
          {t('settings.modals.appProxy.description')}
        </Typography>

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

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              md: 'minmax(0, 1.05fr) minmax(0, 0.95fr)',
            },
            gap: 1.5,
            alignItems: 'start',
          }}
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            <ConsoleSurface
              title={t('settings.modals.appProxy.fields.added')}
              badge={apps.length}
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
                    value={query}
                    placeholder={t('settings.modals.appProxy.fields.search')}
                    onChange={(event) => setQuery(event.target.value)}
                  />
                  {(OS === 'android' || query.trim() !== '') &&
                    candidates.length > 0 && (
                      <List
                        dense
                        sx={{
                          maxHeight: 200,
                          overflowY: 'auto',
                          border: '1px solid var(--cs-border-subtle)',
                          borderRadius: 'var(--cs-radius-sm)',
                        }}
                      >
                        {candidates.map((app) => (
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

              {OS !== 'android' && (
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                  <TextField
                    fullWidth
                    size="small"
                    value={manual}
                    placeholder={t('settings.modals.appProxy.fields.manual')}
                    onChange={(event) => setManual(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        void handleAddApp(manual, manual)
                      }
                    }}
                  />
                  <Button
                    variant="outlined"
                    onClick={() => void handleAddApp(manual, manual)}
                    sx={{ flexShrink: 0 }}
                  >
                    {t('settings.modals.appProxy.actions.add')}
                  </Button>
                </Box>
              )}

              {apps.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  {t('settings.modals.appProxy.messages.empty')}
                </Typography>
              ) : (
                <List
                  dense
                  sx={{
                    maxHeight: 280,
                    overflowY: 'auto',
                    border: '1px solid var(--cs-border-subtle)',
                    borderRadius: 'var(--cs-radius-sm)',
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

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            <ConsoleSurface
              title={t('settings.modals.appProxy.fields.domains')}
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
                '& .cs-surface__body': {
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1.25,
                },
              }}
            >
              <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                <TextField
                  fullWidth
                  size="small"
                  value={domainInput}
                  placeholder={t(
                    'settings.modals.appProxy.fields.domainPlaceholder',
                  )}
                  onChange={(event) => setDomainInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      void handleAddDomain()
                    }
                  }}
                />
                <Button
                  variant="outlined"
                  onClick={() => void handleAddDomain()}
                  sx={{ flexShrink: 0 }}
                >
                  {t('settings.modals.appProxy.actions.add')}
                </Button>
              </Box>

              {domains.length > 0 && (
                <TextField
                  size="small"
                  value={domainQuery}
                  placeholder={t('rules.page.fields.searchDomains')}
                  onChange={(event) => setDomainQuery(event.target.value)}
                />
              )}

              {filteredDomains.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  {t('settings.modals.appProxy.messages.emptyDomains')}
                </Typography>
              ) : (
                <Box
                  sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 0.75,
                    maxHeight: 240,
                    overflowY: 'auto',
                  }}
                >
                  {filteredDomains.map((domain) => (
                    <Chip
                      key={domain}
                      size="small"
                      label={domain}
                      onDelete={() => void handleDeleteDomain(domain)}
                    />
                  ))}
                </Box>
              )}
            </ConsoleSurface>

            <ConsoleSurface
              title={t('settings.modals.appProxy.direct.title')}
              subtitle={t('settings.modals.appProxy.direct.hint')}
              badge={direct.length}
              sx={{
                '& .cs-surface__body': {
                  display: 'flex',
                  flexDirection: 'column',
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
                    if (event.key === 'Enter') {
                      void handleAddDirect()
                    }
                  }}
                />
                <Button
                  variant="outlined"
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
                <Box
                  sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 0.75,
                    maxHeight: 220,
                    overflowY: 'auto',
                  }}
                >
                  {direct.map((entry) => (
                    <Chip
                      key={entry}
                      size="small"
                      label={entry}
                      onDelete={() => void handleDeleteDirect(entry)}
                    />
                  ))}
                </Box>
              )}
            </ConsoleSurface>
          </Box>
        </Box>
      </Box>
    </BasePage>
  )
}

export default AppProxyPage
