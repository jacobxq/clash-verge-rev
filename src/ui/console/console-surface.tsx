import { Box, Typography, type SxProps, type Theme } from '@mui/material'
import { forwardRef, type ReactNode } from 'react'

export type ConsoleTone =
  | 'neutral'
  | 'accent'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'

interface ConsoleSurfaceProps {
  title?: ReactNode
  subtitle?: ReactNode
  icon?: ReactNode
  tone?: ConsoleTone
  badge?: ReactNode
  action?: ReactNode
  flush?: boolean
  minHeight?: number | string
  sx?: SxProps<Theme>
  children: ReactNode
}

const ICON_TONE: Record<ConsoleTone, { bg: string; color: string }> = {
  neutral: {
    bg: 'var(--status-neutral-bg)',
    color: 'var(--cs-text-secondary)',
  },
  accent: {
    bg: 'var(--cs-accent-soft)',
    color: 'var(--cs-accent)',
  },
  success: {
    bg: 'var(--status-success-bg)',
    color: 'var(--status-success-text)',
  },
  warning: {
    bg: 'var(--status-warning-bg)',
    color: 'var(--status-warning-text)',
  },
  error: {
    bg: 'var(--status-error-bg)',
    color: 'var(--status-error-text)',
  },
  info: {
    bg: 'var(--status-info-bg)',
    color: 'var(--status-info-text)',
  },
}

/**
 * Architectural hairline panel surface with optional icon, subtitle, badge, and header actions.
 */
export const ConsoleSurface = forwardRef<HTMLDivElement, ConsoleSurfaceProps>(
  (
    {
      title,
      subtitle,
      icon,
      tone = 'accent',
      badge,
      action,
      flush = false,
      minHeight,
      sx,
      children,
    },
    ref,
  ) => {
    const hasHeader = Boolean(title || icon || badge || action || subtitle)
    const palette = ICON_TONE[tone]

    return (
      <Box
        ref={ref}
        className="cs-surface"
        sx={[
          {
            minHeight: minHeight ?? 'auto',
          },
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
      >
        {hasHeader && (
          <div className="cs-surface__header">
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.1,
                minWidth: 0,
                flex: 1,
              }}
            >
              {icon && (
                <Box
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 26,
                    height: 26,
                    borderRadius: 'var(--cs-radius-sm)',
                    backgroundColor: palette.bg,
                    color: palette.color,
                    flexShrink: 0,
                    '& svg': { fontSize: 16 },
                  }}
                >
                  {icon}
                </Box>
              )}
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    minWidth: 0,
                  }}
                >
                  {title && (
                    <Typography
                      component="h2"
                      noWrap
                      sx={{
                        fontSize: 'var(--text-md)',
                        fontWeight: 700,
                        color: 'var(--cs-text-primary)',
                      }}
                    >
                      {title}
                    </Typography>
                  )}
                  {badge}
                </Box>
                {subtitle && (
                  <Typography
                    component="div"
                    noWrap
                    sx={{
                      fontSize: 'var(--text-xs)',
                      color: 'var(--cs-text-secondary)',
                      mt: 0.15,
                    }}
                  >
                    {subtitle}
                  </Typography>
                )}
              </Box>
            </Box>

            {action && (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.75,
                  flexShrink: 0,
                }}
              >
                {action}
              </Box>
            )}
          </div>
        )}

        <div
          className={
            flush
              ? 'cs-surface__body cs-surface__body--flush'
              : 'cs-surface__body'
          }
        >
          {children}
        </div>
      </Box>
    )
  },
)

ConsoleSurface.displayName = 'ConsoleSurface'
