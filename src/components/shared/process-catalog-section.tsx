import { Box, List, ListItem, ListItemText, Typography } from '@mui/material'
import { useTranslation } from 'react-i18next'

import { Switch } from '@/components/base'
import type { ProcessEntry, ProcessEntryKind } from '@/services/bindings'

interface ProcessCatalogSectionProps {
  catalog: ProcessEntry[]
  selected: string[]
  onToggle: (process: string, checked: boolean) => void
}

const GROUPS: {
  kind: ProcessEntryKind
  titleKey: 'cliTools' | 'sharedProcesses'
}[] = [
  { kind: 'cli-tool', titleKey: 'cliTools' },
  { kind: 'shared-process', titleKey: 'sharedProcesses' },
]

export function ProcessCatalogSection({
  catalog,
  selected,
  onToggle,
}: ProcessCatalogSectionProps) {
  const { t } = useTranslation()

  if (catalog.length === 0) return null

  const label = (entry: ProcessEntry) => {
    switch (entry.id) {
      case 'git':
        return {
          title: t('settings.modals.appProxy.catalog.git.title'),
          detail: t('settings.modals.appProxy.catalog.git.detail'),
          warning: t('settings.modals.appProxy.catalog.git.warning'),
        }
      case 'node':
        return {
          title: t('settings.modals.appProxy.catalog.node.title'),
          detail: t('settings.modals.appProxy.catalog.node.detail'),
          warning: t('settings.modals.appProxy.catalog.node.warning'),
        }
      case 'python':
        return {
          title: t('settings.modals.appProxy.catalog.python.title'),
          detail: t('settings.modals.appProxy.catalog.python.detail'),
          warning: t('settings.modals.appProxy.catalog.python.warning'),
        }
      case 'brew':
        return {
          title: t('settings.modals.appProxy.catalog.brew.title'),
          detail: t('settings.modals.appProxy.catalog.brew.detail'),
          warning: t('settings.modals.appProxy.catalog.brew.warning'),
        }
      case 'curl':
        return {
          title: t('settings.modals.appProxy.catalog.curl.title'),
          detail: t('settings.modals.appProxy.catalog.curl.detail'),
          warning: t('settings.modals.appProxy.catalog.curl.warning'),
        }
      case 'webkit':
        return {
          title: t('settings.modals.appProxy.catalog.webkit.title'),
          detail: t('settings.modals.appProxy.catalog.webkit.detail'),
          warning: t('settings.modals.appProxy.catalog.webkit.warning'),
        }
      // An entry the core ships without localized text still routes correctly, because the
      // rule is built from `process`; show that name so the row is never blank.
      default:
        return { title: entry.process, detail: entry.process, warning: '' }
    }
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      <Typography variant="subtitle2">
        {t('settings.modals.appProxy.catalog.title')}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {t('settings.modals.appProxy.catalog.hint')}
      </Typography>

      {GROUPS.map((group) => {
        const entries = catalog.filter((entry) => entry.kind === group.kind)
        if (entries.length === 0) return null

        return (
          <Box
            key={group.kind}
            sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}
          >
            <Typography variant="body2" color="text.secondary">
              {t(`settings.modals.appProxy.catalog.${group.titleKey}`)}
            </Typography>
            <List
              dense
              sx={{
                border: 1,
                borderColor: 'divider',
                borderRadius: 1,
              }}
            >
              {entries.map((entry) => {
                const text = label(entry)
                return (
                  <ListItem key={entry.id}>
                    <ListItemText
                      primary={text.title}
                      secondary={
                        <>
                          {text.detail}
                          {text.warning && (
                            <Typography
                              variant="caption"
                              color="warning.main"
                              component="div"
                            >
                              {text.warning}
                            </Typography>
                          )}
                        </>
                      }
                      sx={{ marginRight: 4 }}
                    />
                    <Switch
                      edge="end"
                      size="small"
                      checked={selected.includes(entry.process)}
                      onChange={(_, checked) =>
                        onToggle(entry.process, checked)
                      }
                    />
                  </ListItem>
                )
              })}
            </List>
          </Box>
        )
      })}
    </Box>
  )
}
