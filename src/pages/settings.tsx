import {
  AppsRounded,
  ComputerRounded,
  GitHub,
  HelpOutlineRounded,
  RouterRounded,
  Telegram,
  TuneRounded,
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
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router'

import { BasePage } from '@/components/base'
import SettingClash from '@/components/setting/setting-clash'
import SettingSystem from '@/components/setting/setting-system'
import SettingVergeAdvanced from '@/components/setting/setting-verge-advanced'
import SettingVergeBasic from '@/components/setting/setting-verge-basic'
import type { SettingEntry } from '@/components/setting/settings-catalog'
import { SettingsSearch } from '@/components/setting/settings-search'
import { showNotice } from '@/services/notice-service'
import { ConsoleTabs, type ConsoleTabOption } from '@/ui/console'
import { openExternalUrl } from '@/utils/open-external-url'

type SettingCategory = 'system' | 'clash' | 'basic' | 'advanced'

interface SettingsLocationState {
  section?: SettingCategory
  locateEntryId?: string
}

const settingCardSx = {
  borderRadius: 'var(--cs-radius-md)',
  bgcolor: 'var(--cs-surface)',
  border: '1px solid var(--cs-border-subtle)',
  boxShadow: 'var(--cs-shadow-card)',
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
  const location = useLocation()
  const navigate = useNavigate()
  const [category, setCategory] = useState<SettingCategory>(() => {
    const state = location.state as SettingsLocationState | null
    return state?.section ?? 'system'
  })
  const [pendingLocateId, setPendingLocateId] = useState<string | undefined>(
    () => {
      const state = location.state as SettingsLocationState | null
      return state?.locateEntryId
    },
  )

  useEffect(() => {
    const state = location.state as SettingsLocationState | null
    if (!state?.section && !state?.locateEntryId) return
    const raf = requestAnimationFrame(() => {
      if (state.section) {
        setCategory(state.section)
      }
      if (state.locateEntryId) {
        setPendingLocateId(state.locateEntryId)
      }
      void navigate(location.pathname, { replace: true, state: null })
    })
    return () => cancelAnimationFrame(raf)
  }, [location.key, location.pathname, location.state, navigate])

  const handleInitialLocateHandled = useCallback(() => {
    setPendingLocateId(undefined)
  }, [])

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
    setCategory(matched ?? 'system')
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
  ]

  const isVisible = (id: SettingCategory) => category === id

  const categoryOptions = useMemo<ConsoleTabOption<SettingCategory>[]>(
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
    ],
    [t],
  )

  return (
    <SettingsSearch
      onLocate={handleLocateEntry}
      initialLocateId={pendingLocateId}
      onInitialLocateHandled={handleInitialLocateHandled}
    >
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
                  bgcolor: 'var(--cs-surface)',
                  borderRadius: 'var(--cs-radius-sm)',
                  border: '1px solid var(--cs-border-subtle)',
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
              <ConsoleTabs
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
                width: 224,
                flexShrink: 0,
                position: 'sticky',
                top: 0,
                display: { xs: 'none', md: 'flex' },
                flexDirection: 'column',
                gap: 0.5,
                p: 0.85,
                borderRadius: 'var(--cs-radius-md)',
                bgcolor: 'var(--cs-surface)',
                border: '1px solid var(--cs-border-subtle)',
                boxShadow: 'var(--cs-shadow-card)',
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
                          : 'var(--cs-hover)',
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
                maxWidth: 860,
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
