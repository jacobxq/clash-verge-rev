import {
  alpha,
  createTheme,
  type Shadows,
  type Theme as MuiTheme,
  type ThemeOptions,
} from '@mui/material'
import {
  getCurrentWebviewWindow,
  type WebviewWindow,
} from '@tauri-apps/api/webviewWindow'
import type { Theme as TauriOsTheme } from '@tauri-apps/api/window'
import { useEffect, useLayoutEffect, useMemo } from 'react'

import { useVerge } from '@/hooks/use-verge'
import { defaultDarkTheme, defaultTheme } from '@/pages/_theme'
import { useSetThemeMode, useThemeMode } from '@/services/states'
import getSystem from '@/utils/get-system'

const CSS_INJECTION_SCOPE_ROOT = '[data-css-injection-root]'
const CSS_INJECTION_SCOPE_LIMIT =
  ':is(.monaco-editor .view-lines, .monaco-editor .view-line, .monaco-editor .margin, .monaco-editor .margin-view-overlays, .monaco-editor .view-overlays, .monaco-editor [class^="mtk"], .monaco-editor [class*=" mtk"])'
const TOP_LEVEL_AT_RULES = [
  '@charset',
  '@import',
  '@namespace',
  '@font-face',
  '@keyframes',
  '@counter-style',
  '@page',
  '@property',
  '@font-feature-values',
  '@color-profile',
]
let cssScopeSupport: boolean | null = null

const canUseCssScope = () => {
  if (cssScopeSupport !== null) {
    return cssScopeSupport
  }
  try {
    const testStyle = document.createElement('style')
    testStyle.textContent = '@scope (:root) { }'
    document.head.appendChild(testStyle)
    cssScopeSupport = !!testStyle.sheet?.cssRules?.length
    document.head.removeChild(testStyle)
  } catch {
    cssScopeSupport = false
  }
  return cssScopeSupport
}

const wrapCssInjectionWithScope = (css?: string) => {
  if (!css?.trim()) {
    return ''
  }
  const lowerCss = css.toLowerCase()
  const hasTopLevelOnlyRule = TOP_LEVEL_AT_RULES.some((rule) =>
    lowerCss.includes(rule),
  )
  if (hasTopLevelOnlyRule) {
    return null
  }
  const scopeRoot = CSS_INJECTION_SCOPE_ROOT
  const scopeLimit = `${CSS_INJECTION_SCOPE_LIMIT} > *`
  return `@scope (${scopeRoot}) to (${scopeLimit}) {
${css}
}`
}

const buildShadows = (isDark: boolean): Shadows => {
  const s1 = isDark
    ? '0 1px 2px rgba(0, 0, 0, 0.24), 0 4px 14px rgba(0, 0, 0, 0.16)'
    : '0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 12px rgba(15, 23, 42, 0.03)'
  const s2 = isDark
    ? '0 4px 14px rgba(0, 0, 0, 0.34), 0 1px 3px rgba(0, 0, 0, 0.2)'
    : '0 4px 14px rgba(15, 23, 42, 0.07), 0 1px 3px rgba(15, 23, 42, 0.04)'
  const s3 = isDark
    ? '0 8px 24px rgba(0, 0, 0, 0.42), 0 1px 4px rgba(0, 0, 0, 0.24)'
    : '0 6px 20px rgba(15, 23, 42, 0.1), 0 1px 3px rgba(15, 23, 42, 0.06)'
  const s4 = isDark
    ? '0 20px 52px rgba(0, 0, 0, 0.56), 0 4px 14px rgba(0, 0, 0, 0.3)'
    : '0 18px 44px rgba(15, 23, 42, 0.16), 0 4px 12px rgba(15, 23, 42, 0.08)'

  return Array.from({ length: 25 }, (_, idx) => {
    if (idx === 0) return 'none'
    if (idx <= 2) return s1
    if (idx <= 6) return s2
    if (idx <= 12) return s3
    return s4
  }) as Shadows
}

const buildComponentOverrides = (
  isDark: boolean,
  primaryMain: string,
): ThemeOptions['components'] => {
  const borderSubtle = isDark
    ? 'rgba(255, 255, 255, 0.08)'
    : 'rgba(15, 23, 42, 0.08)'
  const borderDefault = isDark
    ? 'rgba(255, 255, 255, 0.13)'
    : 'rgba(15, 23, 42, 0.12)'
  const paperElevated = isDark ? '#222836' : '#FFFFFF'
  const inputBg = isDark ? 'rgba(255, 255, 255, 0.035)' : '#FFFFFF'

  return {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          textTransform: 'none',
          fontWeight: 600,
          boxShadow: 'none',
          transition:
            'background-color 140ms cubic-bezier(0.2, 0, 0, 1), border-color 140ms cubic-bezier(0.2, 0, 0, 1), transform 100ms cubic-bezier(0.2, 0, 0, 1)',
          '&:active': {
            transform: 'scale(0.98)',
          },
          '&:hover': {
            boxShadow: 'none',
          },
        },
        outlined: {
          borderColor: borderDefault,
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          transition:
            'background-color 140ms cubic-bezier(0.2, 0, 0, 1), color 140ms cubic-bezier(0.2, 0, 0, 1), transform 100ms cubic-bezier(0.2, 0, 0, 1)',
          '&:active': {
            transform: 'scale(0.94)',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 16,
          backgroundColor: paperElevated,
          border: `1px solid ${borderSubtle}`,
          boxShadow: 'var(--shadow-dialog)',
        },
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: {
          fontSize: '1.05rem',
          fontWeight: 700,
          padding: '18px 22px 12px',
          letterSpacing: '-0.01em',
        },
      },
    },
    MuiDialogContent: {
      styleOverrides: {
        root: {
          padding: '12px 22px 18px',
        },
      },
    },
    MuiDialogActions: {
      styleOverrides: {
        root: {
          padding: '12px 22px 18px',
          gap: 8,
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          borderRadius: 12,
          backgroundColor: paperElevated,
          border: `1px solid ${borderSubtle}`,
          boxShadow: 'var(--shadow-popover)',
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          margin: '2px 6px',
          padding: '6px 10px',
          fontSize: '0.875rem',
          transition: 'background-color 120ms cubic-bezier(0.2, 0, 0, 1)',
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          borderRadius: 8,
          fontSize: '0.75rem',
          fontWeight: 500,
          padding: '6px 10px',
          backgroundColor: isDark ? '#0F172A' : '#1E293B',
          color: '#F8FAFC',
          boxShadow: 'var(--shadow-popover)',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          fontWeight: 500,
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          backgroundColor: inputBg,
          transition:
            'border-color 140ms cubic-bezier(0.2, 0, 0, 1), box-shadow 140ms cubic-bezier(0.2, 0, 0, 1)',
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: borderDefault,
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: isDark
              ? 'rgba(255, 255, 255, 0.24)'
              : 'rgba(15, 23, 42, 0.24)',
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: primaryMain,
            borderWidth: 1.5,
          },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        select: {
          borderRadius: 8,
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: {
          borderRadius: 9999,
          overflow: 'hidden',
        },
      },
    },
    MuiSkeleton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
        },
      },
    },
  }
}

/**
 * custom theme
 */
export const useCustomTheme = () => {
  const appWindow: WebviewWindow = useMemo(() => getCurrentWebviewWindow(), [])
  const { verge } = useVerge()
  const { theme_mode, theme_setting } = verge ?? {}
  const mode = useThemeMode()
  const setMode = useSetThemeMode()
  const userBackgroundImage = theme_setting?.background_image || ''
  const hasUserBackground = !!userBackgroundImage

  useEffect(() => {
    if (theme_mode === 'light' || theme_mode === 'dark') {
      setMode(theme_mode)
    }
  }, [theme_mode, setMode])

  useEffect(() => {
    if (theme_mode !== 'system') {
      return
    }

    let isMounted = true

    const timerId = setTimeout(() => {
      if (!isMounted) return
      appWindow
        .theme()
        .then((systemTheme) => {
          if (isMounted && systemTheme) {
            setMode(systemTheme)
          }
        })
        .catch((err) => {
          console.error('Failed to get initial system theme:', err)
        })
    }, 0)

    const unlistenPromise = appWindow.onThemeChanged(({ payload }) => {
      if (isMounted) {
        setMode(payload)
      }
    })

    return () => {
      isMounted = false
      clearTimeout(timerId)
      unlistenPromise
        .then((unlistenFn) => {
          if (typeof unlistenFn === 'function') {
            unlistenFn()
          }
        })
        .catch((err) => {
          console.error('Failed to unlisten from theme changes:', err)
        })
    }
  }, [theme_mode, appWindow, setMode])

  useEffect(() => {
    if (theme_mode === undefined) {
      return
    }

    if (theme_mode === 'system') {
      appWindow.setTheme(null).catch((err) => {
        console.error(
          'Failed to set window theme to follow system (setTheme(null)):',
          err,
        )
      })
    } else if (mode) {
      appWindow.setTheme(mode as TauriOsTheme).catch((err) => {
        console.error(`Failed to set window theme to ${mode}:`, err)
      })
    }
    if (getSystem() === 'macos' && mode) {
      const background = mode === 'light' ? defaultTheme : defaultDarkTheme
      appWindow.setBackgroundColor(background.background_color).catch((err) => {
        console.error('Failed to set window background:', err)
      })
    }
  }, [mode, appWindow, theme_mode])

  const theme = useMemo(() => {
    const setting = theme_setting || {}
    const isDark = mode === 'dark'
    const dt = isDark ? defaultDarkTheme : defaultTheme
    const primaryMain = setting.primary_color || dt.primary_color
    const paperSurface = isDark ? '#171B22' : '#FFFFFF'
    const canvasSurface = dt.background_color
    const dividerColor = isDark
      ? 'rgba(255, 255, 255, 0.075)'
      : 'rgba(15, 23, 42, 0.07)'
    const shadows = buildShadows(isDark)
    const components = buildComponentOverrides(isDark, primaryMain)
    const fontFamily = setting.font_family
      ? `${setting.font_family}, ${dt.font_family}`
      : dt.font_family

    let muiTheme: MuiTheme

    try {
      muiTheme = createTheme({
        breakpoints: {
          values: { xs: 0, sm: 650, md: 900, lg: 1200, xl: 1536 },
        },
        shape: { borderRadius: 10 },
        palette: {
          mode,
          primary: { main: primaryMain },
          secondary: { main: setting.secondary_color || dt.secondary_color },
          info: { main: setting.info_color || dt.info_color },
          error: { main: setting.error_color || dt.error_color },
          warning: { main: setting.warning_color || dt.warning_color },
          success: { main: setting.success_color || dt.success_color },
          divider: dividerColor,
          text: {
            primary: setting.primary_text || dt.primary_text,
            secondary: setting.secondary_text || dt.secondary_text,
          },
          background: {
            paper: paperSurface,
            default: canvasSurface,
          },
        },
        shadows,
        typography: {
          fontFamily,
        },
        components,
      })
    } catch (e) {
      console.error('Error creating MUI theme, falling back to defaults:', e)
      muiTheme = createTheme({
        breakpoints: {
          values: { xs: 0, sm: 650, md: 900, lg: 1200, xl: 1536 },
        },
        shape: { borderRadius: 10 },
        palette: {
          mode,
          primary: { main: dt.primary_color },
          secondary: { main: dt.secondary_color },
          info: { main: dt.info_color },
          error: { main: dt.error_color },
          warning: { main: dt.warning_color },
          success: { main: dt.success_color },
          divider: dividerColor,
          text: { primary: dt.primary_text, secondary: dt.secondary_text },
          background: {
            paper: paperSurface,
            default: canvasSurface,
          },
        },
        shadows,
        typography: { fontFamily: dt.font_family },
        components: buildComponentOverrides(isDark, dt.primary_color),
      })
    }

    return muiTheme
  }, [mode, theme_setting])

  useLayoutEffect(() => {
    const setting = theme_setting || {}
    const isDark = mode === 'dark'
    const dt = isDark ? defaultDarkTheme : defaultTheme
    const dividerColor = isDark
      ? 'rgba(255, 255, 255, 0.075)'
      : 'rgba(15, 23, 42, 0.07)'
    const fontFamily = setting.font_family
      ? `${setting.font_family}, ${dt.font_family}`
      : dt.font_family

    const rootEle = document.documentElement
    if (rootEle) {
      rootEle.setAttribute('data-theme', mode)
      rootEle.style.setProperty('--primary-main', theme.palette.primary.main)
      rootEle.style.setProperty(
        '--primary-soft',
        alpha(theme.palette.primary.main, isDark ? 0.16 : 0.11),
      )
      rootEle.style.setProperty(
        '--primary-soft-hover',
        alpha(theme.palette.primary.main, isDark ? 0.24 : 0.17),
      )
      rootEle.style.setProperty(
        '--background-color-alpha',
        alpha(theme.palette.primary.main, 0.12),
      )
      rootEle.style.setProperty('--divider-color', dividerColor)
      rootEle.style.setProperty(
        '--user-background-image',
        hasUserBackground ? `url('${userBackgroundImage}')` : 'none',
      )
      rootEle.style.setProperty(
        '--background-blend-mode',
        setting.background_blend_mode || 'normal',
      )
      rootEle.style.setProperty(
        '--background-opacity',
        setting.background_opacity !== undefined
          ? String(setting.background_opacity)
          : '1',
      )
      rootEle.setAttribute('data-css-injection-root', 'true')
    }

    if (document.body) {
      document.body.setAttribute(
        'data-has-user-bg',
        hasUserBackground ? 'true' : 'false',
      )
      document.body.style.fontFamily = fontFamily
    }

    let styleElement = document.querySelector('style#verge-theme')
    if (!styleElement) {
      styleElement = document.createElement('style')
      styleElement.id = 'verge-theme'
      document.head.appendChild(styleElement)
    }

    let scopedCss: string | null = null
    if (canUseCssScope() && setting.css_injection) {
      scopedCss = wrapCssInjectionWithScope(setting.css_injection)
    }
    const effectiveInjectedCss = scopedCss ?? setting.css_injection ?? ''
    styleElement.textContent = effectiveInjectedCss
  }, [mode, theme, theme_setting, userBackgroundImage, hasUserBackground])

  return { theme }
}
