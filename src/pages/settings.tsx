import {
  AppsRounded,
  ComputerRounded,
  GitHub,
  HelpOutlineRounded,
  RouterRounded,
  Telegram,
  TuneRounded,
  ViewListRounded,
} from '@mui/icons-material'
import {
  alpha,
  Box,
  ButtonBase,
  ButtonGroup,
  IconButton,
  Typography,
} from '@mui/material'
import { useLockFn } from 'ahooks'
import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { BasePage } from '@/components/base'
import SettingClash from '@/components/setting/setting-clash'
import SettingSystem from '@/components/setting/setting-system'
import SettingVergeAdvanced from '@/components/setting/setting-verge-advanced'
import SettingVergeBasic from '@/components/setting/setting-verge-basic'
import type { SettingEntry } from '@/components/setting/settings-catalog'
import { SettingsSearch } from '@/components/setting/settings-search'
import { showNotice } from '@/services/notice-service'
import { SegmentedControl, type SegmentedOption } from '@/ui/workbench'
import { openExternalUrl } from '@/utils/open-external-url'

type SettingCategory = 'all' | 'system' | 'clash' | 'basic' | 'advanced'

const settingCardSx = {
  borderRadius: '12px',
  bgcolor: 'background.paper',
  border: '1px solid var(--border-subtle)',
  boxShadow: 'var(--shadow-card)',
  overflow: 'hidden',
} as const

const SECTION_TO_CATEGORY: Record<string, SettingCategory> = {
  'settings.sections.system.title': 'system',
  'settings.sections.clash.title': 'clash',
  'settings.components.verge.basic.title': 'basic',
  'settings.components.verge.advanced.title': 'advanced',
}

const SettingPage = () => {
  const { t } = useTranslation()
  const [category, setCategory] = useState<SettingCategory>('system')

  const onError = (err: any) => {
    showNotice.error(err)
  }

  const toGithubRepo = useLockFn(() =>
    openExternalUrl('https://github.com/clash-verge-rev/clash-verge-rev').catch(
      onError,
    ),
  )

  const toGithubDoc = useLockFn(() =>
    openExternalUrl('https://clash-verge-rev.github.io/index.html').catch(
      onError,
    ),
  )

  const toTelegramChannel = useLockFn(() =>
    openExternalUrl('https://t.me/clash_verge_re').catch(onError),
  )

  const handleLocateEntry = useCallback((entry: SettingEntry) => {
    const matched = SECTION_TO_CATEGORY[entry.section]
    setCategory(matched ?? 'all')
  }, [])

  const categories: {
    id: SettingCategory
    label: string
    icon: React.ReactNode
  }[] = [
    {
      id: 'system',
      label: t('settings.sections.system.title'),
      icon: <ComputerRounded sx={{ fontSize: 18 }} />,
    },
    {
      id: 'clash',
      label: t('settings.sections.clash.title'),
      icon: <RouterRounded sx={{ fontSize: 18 }} />,
    },
    {
      id: 'basic',
      label: t('settings.components.verge.basic.title'),
      icon: <TuneRounded sx={{ fontSize: 18 }} />,
    },
    {
      id: 'advanced',
      label: t('settings.components.verge.advanced.title'),
      icon: <AppsRounded sx={{ fontSize: 18 }} />,
    },
    {
      id: 'all',
      label: t('shared.filters.logLevels.all'),
      icon: <ViewListRounded sx={{ fontSize: 18 }} />,
    },
  ]

  const isVisible = (id: Exclude<SettingCategory, 'all'>) =>
    category === 'all' || category === id

  const categoryOptions = useMemo<SegmentedOption<SettingCategory>[]>(
    () => [
      {
        value: 'system',
        label: t('settings.sections.system.title'),
        icon: <ComputerRounded sx={{ fontSize: 16 }} />,
      },
      {
        value: 'clash',
        label: t('settings.sections.clash.title'),
        icon: <RouterRounded sx={{ fontSize: 16 }} />,
      },
      {
        value: 'basic',
        label: t('settings.components.verge.basic.title'),
        icon: <TuneRounded sx={{ fontSize: 16 }} />,
      },
      {
        value: 'advanced',
        label: t('settings.components.verge.advanced.title'),
        icon: <AppsRounded sx={{ fontSize: 16 }} />,
      },
      {
        value: 'all',
        label: t('shared.filters.logLevels.all'),
        icon: <ViewListRounded sx={{ fontSize: 16 }} />,
      },
    ],
    [t],
  )

  return (
    <SettingsSearch onLocate={handleLocateEntry}>
      {(searchHeader, results, hidden) => (
        <BasePage
          title={t('settings.page.title')}
          header={
            <Box
              sx={{
                display: 'flex',
                gap: 1,
                flexWrap: 'wrap',
                alignItems: 'center',
              }}
            >
              {searchHeader}
              <ButtonGroup
                variant="outlined"
                aria-label={t('settings.page.actionsGroupLabel')}
                sx={{
                  bgcolor: 'background.paper',
                  borderRadius: '9px',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <IconButton
                  size="small"
                  color="inherit"
                  title={t('settings.page.actions.manual')}
                  onClick={toGithubDoc}
                >
                  <HelpOutlineRounded fontSize="small" />
                </IconButton>
                <IconButton
                  size="small"
                  color="inherit"
                  title={t('settings.page.actions.telegram')}
                  onClick={toTelegramChannel}
                >
                  <Telegram fontSize="small" />
                </IconButton>

                <IconButton
                  size="small"
                  color="inherit"
                  title={t('settings.page.actions.github')}
                  onClick={toGithubRepo}
                >
                  <GitHub fontSize="small" />
                </IconButton>
              </ButtonGroup>
            </Box>
          }
        >
          {results}
          <Box
            sx={{
              display: hidden ? 'none' : 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              alignItems: 'flex-start',
              gap: 2,
            }}
          >
            <Box
              sx={{
                display: { xs: 'flex', md: 'none' },
                width: '100%',
                overflowX: 'auto',
              }}
            >
              <SegmentedControl
                size="sm"
                value={category}
                onChange={setCategory}
                options={categoryOptions}
                ariaLabel={t('settings.page.title')}
              />
            </Box>

            <Box
              component="nav"
              aria-label={t('settings.page.title')}
              sx={{
                width: 204,
                flexShrink: 0,
                position: 'sticky',
                top: 0,
                display: { xs: 'none', md: 'flex' },
                flexDirection: 'column',
                gap: 0.5,
                p: 0.85,
                borderRadius: '12px',
                bgcolor: 'background.paper',
                border: '1px solid var(--border-subtle)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              {categories.map((item) => {
                const active = category === item.id
                return (
                  <ButtonBase
                    key={item.id}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setCategory(item.id)}
                    sx={(theme) => ({
                      position: 'relative',
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'flex-start',
                      gap: 1.15,
                      px: 1.35,
                      py: 1,
                      borderRadius: '8px',
                      textAlign: 'left',
                      bgcolor: active
                        ? alpha(
                            theme.palette.primary.main,
                            theme.palette.mode === 'dark' ? 0.2 : 0.11,
                          )
                        : 'transparent',
                      color: active ? 'primary.main' : 'text.secondary',
                      transition:
                        'background-color 140ms cubic-bezier(0.2, 0, 0, 1), color 140ms cubic-bezier(0.2, 0, 0, 1)',
                      '&::before': active
                        ? {
                            content: '""',
                            position: 'absolute',
                            left: 4,
                            top: '50%',
                            transform: 'translateY(-50%)',
                            width: 3,
                            height: 16,
                            borderRadius: 99,
                            backgroundColor: theme.palette.primary.main,
                          }
                        : undefined,
                      '&:hover': {
                        color: active ? 'primary.main' : 'text.primary',
                        bgcolor: active
                          ? alpha(
                              theme.palette.primary.main,
                              theme.palette.mode === 'dark' ? 0.24 : 0.14,
                            )
                          : 'var(--surface-hover)',
                      },
                    })}
                  >
                    {item.icon}
                    <Typography
                      variant="body2"
                      noWrap
                      sx={{
                        fontWeight: active ? 700 : 500,
                        fontSize: '0.84rem',
                      }}
                    >
                      {item.label}
                    </Typography>
                  </ButtonBase>
                )
              })}
            </Box>

            <Box
              sx={{
                flex: 1,
                minWidth: 0,
                width: '100%',
                maxWidth: category === 'all' ? 'none' : 860,
                display: 'flex',
                flexDirection: 'column',
                gap: 1.5,
              }}
            >
              <Box
                sx={{
                  ...settingCardSx,
                  display: isVisible('system') ? 'block' : 'none',
                }}
              >
                <SettingSystem onError={onError} />
              </Box>
              <Box
                sx={{
                  ...settingCardSx,
                  display: isVisible('clash') ? 'block' : 'none',
                }}
              >
                <SettingClash onError={onError} />
              </Box>
              <Box
                sx={{
                  ...settingCardSx,
                  display: isVisible('basic') ? 'block' : 'none',
                }}
              >
                <SettingVergeBasic onError={onError} />
              </Box>
              <Box
                sx={{
                  ...settingCardSx,
                  display: isVisible('advanced') ? 'block' : 'none',
                }}
              >
                <SettingVergeAdvanced onError={onError} />
              </Box>
            </Box>
          </Box>
        </BasePage>
      )}
    </SettingsSearch>
  )
}

export default SettingPage
