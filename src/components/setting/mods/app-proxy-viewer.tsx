import { DeleteOutlineRounded } from '@mui/icons-material'
import {
  Alert,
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
import type { Ref } from 'react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { BaseDialog, DialogRef, Switch } from '@/components/base'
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
import {
  parseDirectEntriesInput,
  parseProxyDomainsInput,
} from '@/utils/proxy-domain'

import { useSettingDialog } from '../settings-search-context'

interface InstalledApp {
  name: string
  process: string
  path: string
}

interface DraftApp {
  uid: string
  name: string
  process: string
  path: string
  enabled: boolean
}

export function AppProxyViewer({ ref }: { ref?: Ref<DialogRef> }) {
  const { t } = useTranslation()
  const { verge, patchVerge } = useVerge()
  const { isTunModeAvailable } = useSystemState()

  const [open, setOpen] = useState(false)
  const [installed, setInstalled] = useState<InstalledApp[]>([])
  const [catalog, setCatalog] = useState<ProcessEntry[]>([])
  const [apps, setApps] = useState<DraftApp[]>([])
  const [processes, setProcesses] = useState<string[]>([])
  const [direct, setDirect] = useState<string[]>([])
  const [directInput, setDirectInput] = useState('')
  const [domains, setDomains] = useState<string[]>([])
  const [domainInput, setDomainInput] = useState('')
  const [domainQuery, setDomainQuery] = useState('')
  const [query, setQuery] = useState('')
  const [manual, setManual] = useState('')
  const [saving, setSaving] = useState(false)

  useSettingDialog(ref, 'app-proxy-viewer', open, () => ({
    open: () => {
      setApps(
        (verge?.app_proxy_apps ?? []).map((app) => ({
          uid: app.uid || nanoid(),
          name: app.name || app.process,
          process: app.process,
          path: app.path ?? '',
          enabled: app.enabled ?? true,
        })),
      )
      setDomains(verge?.app_proxy_domains ?? [])
      setProcesses(verge?.app_proxy_processes ?? [])
      setDirect(verge?.app_proxy_direct ?? [])
      setDirectInput('')
      setDomainInput('')
      setDomainQuery('')
      setQuery('')
      setManual('')
      setOpen(true)
      if (installed.length === 0) {
        void getInstalledApps()
          .then(setInstalled)
          .catch(() => {
            showNotice.error('settings.modals.appProxy.messages.loadFailed')
          })
      }
      if (catalog.length === 0) {
        void getProcessCatalog()
          .then(setCatalog)
          .catch(() => {
            showNotice.error('settings.modals.appProxy.messages.loadFailed')
          })
      }
    },
    close: () => setOpen(false),
  }))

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
  }, [installed, apps, query])

  const addApp = (name: string, process: string, path = '') => {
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
    setApps((current) => [
      ...current,
      {
        uid: nanoid(),
        name: name.trim() || trimmedProcess,
        process: trimmedProcess,
        path,
        enabled: true,
      },
    ])
    setQuery('')
    setManual('')
  }

  const filteredDomains = useMemo(() => {
    const keyword = domainQuery.trim().toLowerCase()
    return keyword
      ? domains.filter((domain) => domain.toLowerCase().includes(keyword))
      : domains
  }, [domains, domainQuery])

  const addDomain = () => {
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
    setDomains((current) => [...added, ...current])
    setDomainInput('')
  }

  const resetDefaultDomains = useLockFn(async () => {
    try {
      const defaults = await getDefaultProxyDomains()
      setDomains(defaults)
      setDomainQuery('')
      showNotice.success('rules.page.messages.resetDone')
    } catch (err) {
      showNotice.error(err)
    }
  })

  const addDirect = () => {
    const added = parseDirectEntriesInput(directInput)
    if (added.length === 0) {
      showNotice.error('settings.modals.appProxy.direct.invalid')
      return
    }
    setDirect((current) => [
      ...added,
      ...current.filter((item) => !added.includes(item)),
    ])
    setDirectInput('')
  }

  const proxySettings = (): Partial<IVergeConfig> => ({
    app_proxy_domains: domains,
    app_proxy_processes: processes,
    app_proxy_direct: direct,
    app_proxy_apps: apps.map((app) => ({
      uid: app.uid,
      name: app.name,
      process: app.process,
      path: app.path,
      enabled: app.enabled,
    })),
  })

  const toggleProcess = (process: string, checked: boolean) => {
    setProcesses((current) =>
      checked
        ? [...current, process]
        : current.filter((item) => item !== process),
    )
  }

  const enableWithService = (settings: Partial<IVergeConfig>) => {
    if (!isTunModeAvailable) {
      requestService({
        reason: 'tunNeedsService',
        restore: { ...settings, enable_tun_mode: true },
      })
      return true
    }
    return false
  }

  const onEnableTun = useLockFn(async () => {
    try {
      const settings = proxySettings()
      if (enableWithService(settings)) return
      await patchVerge({ ...settings, enable_tun_mode: true })
      showNotice.success('settings.modals.appProxy.actions.enableTunDone')
    } catch (err) {
      showNotice.error(err)
    }
  })

  const onSave = useLockFn(async () => {
    setSaving(true)
    try {
      await patchVerge(proxySettings())
      setOpen(false)
      showNotice.success('settings.modals.appProxy.messages.applied')
    } catch (err) {
      showNotice.error(err)
    } finally {
      setSaving(false)
    }
  })

  return (
    <BaseDialog
      open={open}
      title={t('settings.modals.appProxy.title')}
      presentation="drawer"
      drawerWidth="wide"
      contentSx={{ width: 540 }}
      okBtn={t('shared.actions.save')}
      cancelBtn={t('shared.actions.cancel')}
      loading={saving}
      onClose={() => setOpen(false)}
      onCancel={() => setOpen(false)}
      onOk={onSave}
    >
      <span data-settings-dialog="app-proxy-viewer" />
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <Typography variant="body2" color="text.secondary">
          {t('settings.modals.appProxy.description')}
        </Typography>

        {!verge?.enable_tun_mode && (
          <Alert
            severity="info"
            action={
              <Button size="small" onClick={onEnableTun}>
                {t(
                  isTunModeAvailable
                    ? 'settings.modals.appProxy.actions.optionalTun'
                    : 'settings.sections.proxyControl.actions.installService',
                )}
              </Button>
            }
          >
            {t('settings.modals.appProxy.fields.systemProxyHint')}
          </Alert>
        )}

        <Divider />

        <Typography variant="subtitle2">
          {t('settings.modals.appProxy.fields.added')}
        </Typography>

        {apps.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            {t('settings.modals.appProxy.messages.empty')}
          </Typography>
        ) : (
          <List dense sx={{ maxHeight: 160, overflowY: 'auto' }}>
            {apps.map((app) => (
              <ListItem
                key={app.uid}
                secondaryAction={
                  <IconButton
                    edge="end"
                    size="small"
                    onClick={() =>
                      setApps((current) =>
                        current.filter((item) => item.uid !== app.uid),
                      )
                    }
                  >
                    <DeleteOutlineRounded fontSize="small" />
                  </IconButton>
                }
              >
                <ListItemText
                  primary={app.name}
                  secondary={app.process}
                  sx={{ marginRight: 4 }}
                />
                <Switch
                  edge="end"
                  size="small"
                  checked={app.enabled}
                  onChange={(_, checked) =>
                    setApps((current) =>
                      current.map((item) =>
                        item.uid === app.uid
                          ? { ...item, enabled: checked }
                          : item,
                      ),
                    )
                  }
                />
              </ListItem>
            ))}
          </List>
        )}

        {installed.length > 0 && (
          <>
            <TextField
              size="small"
              value={query}
              placeholder={t('settings.modals.appProxy.fields.search')}
              onChange={(event) => setQuery(event.target.value)}
            />
            {query.trim() !== '' && candidates.length > 0 && (
              <List dense sx={{ maxHeight: 160, overflowY: 'auto' }}>
                {candidates.map((app) => (
                  <ListItemButton
                    key={app.path}
                    onClick={() => addApp(app.name, app.process, app.path)}
                  >
                    <ListItemText primary={app.name} secondary={app.process} />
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
            value={manual}
            placeholder={t('settings.modals.appProxy.fields.manual')}
            onChange={(event) => setManual(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') addApp(manual, manual)
            }}
          />
          <Button variant="outlined" onClick={() => addApp(manual, manual)}>
            {t('settings.modals.appProxy.actions.add')}
          </Button>
        </Box>

        <Divider />

        <ProcessCatalogSection
          catalog={catalog}
          selected={processes}
          onToggle={toggleProcess}
        />

        <Divider />

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Typography variant="subtitle2">
            {t('settings.modals.appProxy.fields.domains')} ({domains.length})
          </Typography>
          <Button size="small" onClick={resetDefaultDomains}>
            {t('rules.page.actions.resetDefaults')}
          </Button>
        </Box>

        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          <TextField
            fullWidth
            size="small"
            value={domainInput}
            placeholder={t('settings.modals.appProxy.fields.domainPlaceholder')}
            onChange={(event) => setDomainInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') addDomain()
            }}
          />
          <Button variant="outlined" onClick={addDomain}>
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
              maxHeight: 160,
              overflowY: 'auto',
            }}
          >
            {filteredDomains.map((domain) => (
              <Chip
                key={domain}
                size="small"
                label={domain}
                onDelete={() =>
                  setDomains((current) =>
                    current.filter((item) => item !== domain),
                  )
                }
              />
            ))}
          </Box>
        )}

        <Divider />

        <Typography variant="subtitle2">
          {t('settings.modals.appProxy.direct.title')} ({direct.length})
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t('settings.modals.appProxy.direct.hint')}
        </Typography>

        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          <TextField
            fullWidth
            size="small"
            value={directInput}
            placeholder={t('settings.modals.appProxy.direct.placeholder')}
            onChange={(event) => setDirectInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') addDirect()
            }}
          />
          <Button variant="outlined" onClick={addDirect}>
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
              maxHeight: 160,
              overflowY: 'auto',
            }}
          >
            {direct.map((entry) => (
              <Chip
                key={entry}
                size="small"
                label={entry}
                onDelete={() =>
                  setDirect((current) =>
                    current.filter((item) => item !== entry),
                  )
                }
              />
            ))}
          </Box>
        )}
      </Box>
    </BaseDialog>
  )
}
