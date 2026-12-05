import { Box, Typography, type SxProps, type Theme } from '@mui/material'
import { forwardRef, type ReactNode } from 'react'

import type { StatusTone } from './status-pill'

interface SectionCardProps {
  title?: ReactNode
  subtitle?: ReactNode
  icon?: ReactNode
  iconTone?: StatusTone
  badge?: ReactNode
  action?: ReactNode
  noPadding?: boolean
  minHeight?: number | string
  sx?: SxProps<Theme>
  children: ReactNode
}

const ICON_TONE: Record<StatusTone, { bg: string; color: string }> = {
  neutral: {
    bg: 'var(--status-neutral-bg)',
    color: 'var(--text-secondary)',
  },
  primary: {
    bg: 'var(--primary-soft)',
    color: 'var(--primary-main)',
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
 * Framed workbench section card supporting ref forwarding for visibility observers.
 */
export const SectionCard = forwardRef<HTMLDivElement, SectionCardProps>(
  (
    {
      title,
      subtitle,
      icon,
      iconTone = 'primary',
      badge,
      action,
      noPadding = false,
      minHeight,
      sx,
      children,
    },
    ref,
  ) => {
    const hasHeader = Boolean(title || icon || badge || action || subtitle)
    const palette = ICON_TONE[iconTone]

    return (
      <Box
        ref={ref}
        className="wb-section-card"
        sx={[
          {
            minHeight: minHeight ?? 'auto',
          },
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
      >
        {hasHeader && (
          <div className="wb-section-card__header">
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.25,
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
                    width: 28,
                    height: 28,
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: palette.bg,
                    color: palette.color,
                    flexShrink: 0,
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
                        fontSize: 'var(--text-base)',
                        fontWeight: 700,
                        color: 'var(--text-primary)',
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
                      color: 'var(--text-secondary)',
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
            noPadding
              ? 'wb-section-card__body wb-section-card__body--flush'
              : 'wb-section-card__body'
          }
        >
          {children}
        </div>
      </Box>
    )
  },
)

SectionCard.displayName = 'SectionCard'
