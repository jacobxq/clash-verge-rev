import { DeleteOutlineRounded } from '@mui/icons-material'
import {
  Alert,
  Box,
  Button,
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
import { useSystemState } from '@/hooks/use-system-state'
import { useVerge } from '@/hooks/use-verge'
import { enhanceProfiles, getInstalledApps } from '@/services/cmds'
import { mutate } from '@/services/mutate'
import { showNotice } from '@/services/notice-service'
import { requestService } from '@/services/service-request'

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
  enabled: boolean
}

export function AppProxyViewer({ ref }: { ref?: Ref<DialogRef> }) {
  const { t } = useTranslation()
  const { verge, patchVerge } = useVerge()
  const { isTunModeAvailable } = useSystemState()

  const [open, setOpen] = useState(false)
  const [installed, setInstalled] = useState<InstalledApp[]>([])
  const [apps, setApps] = useState<DraftApp[]>([])
  const [enabled, setEnabled] = useState(false)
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
          enabled: app.enabled ?? true,
        })),
      )
      setEnabled(verge?.enable_app_proxy ?? false)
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
    },
    close: () => setOpen(false),
  }))

  const candidates = useMemo(() => {
    const keyword = query.trim().toLowerCase()
    return installed
      .filter(
        (app) =>
          !apps.some(
            (selected) =>
              selected.process.toLowerCase() === app.process.toLowerCase(),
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

  const addApp = (name: string, process: string) => {
    const trimmedProcess = process.trim()
    if (!trimmedProcess || trimmedProcess.includes(',')) {
      showNotice.error('settings.modals.appProxy.messages.invalidProcess')
      return
    }
    if (
      apps.some(
        (app) => app.process.toLowerCase() === trimmedProcess.toLowerCase(),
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
        enabled: true,
      },
    ])
    setQuery('')
    setManual('')
  }

  const proxySettings = (): Partial<IVergeConfig> => ({
    enable_app_proxy: enabled,
    app_proxy_apps: apps.map((app) => ({
      uid: app.uid,
      name: app.name,
      process: app.process,
      enabled: app.enabled,
    })),
  })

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
      const settings = proxySettings()
      await patchVerge(settings)
      await mutate(() => enhanceProfiles(), {
        id: 'enhance-profiles',
        errorNotice: false,
      })
      setOpen(false)
      if (enabled && enableWithService(settings)) return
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
      contentSx={{ width: 520 }}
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

        <ListItem sx={{ padding: '2px 0' }}>
          <ListItemText primary={t('settings.modals.appProxy.fields.enable')} />
          <Switch
            edge="end"
            checked={enabled}
            onChange={(_, checked) => setEnabled(checked)}
          />
        </ListItem>

        {enabled && (!verge?.enable_tun_mode || !isTunModeAvailable) && (
          <Alert
            severity="warning"
            action={
              <Button size="small" onClick={onEnableTun}>
                {t(
                  isTunModeAvailable
                    ? 'settings.modals.appProxy.actions.enableTun'
                    : 'settings.sections.proxyControl.actions.installService',
                )}
              </Button>
            }
          >
            {t(
              isTunModeAvailable
                ? 'settings.modals.appProxy.fields.tunRequired'
                : 'settings.sections.proxyControl.tooltips.tunUnavailable',
            )}
          </Alert>
        )}

        <Typography variant="subtitle2">
          {t('settings.modals.appProxy.fields.added')}
        </Typography>

        {apps.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            {t('settings.modals.appProxy.messages.empty')}
          </Typography>
        ) : (
          <List dense sx={{ maxHeight: 180, overflowY: 'auto' }}>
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

        <TextField
          size="small"
          value={query}
          placeholder={t('settings.modals.appProxy.fields.search')}
          onChange={(event) => setQuery(event.target.value)}
        />
        {query.trim() !== '' && (
          <List dense sx={{ maxHeight: 180, overflowY: 'auto' }}>
            {candidates.map((app) => (
              <ListItemButton
                key={app.path}
                onClick={() => addApp(app.name, app.process)}
              >
                <ListItemText primary={app.name} secondary={app.process} />
              </ListItemButton>
            ))}
          </List>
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
      </Box>
    </BaseDialog>
  )
}
