import { Box, Typography } from '@mui/material'
import type { ReactNode } from 'react'

import type { ConsoleTone } from './console-surface'

export interface ConsoleKpiItem {
  id: string
  label: string
  value: ReactNode
  unit?: string
  icon?: ReactNode
  tone?: ConsoleTone
  onClick?: () => void
}

const TONE_COLOR: Record<ConsoleTone, { bg: string; color: string }> = {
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

interface ConsoleKpiStripProps {
  items: readonly ConsoleKpiItem[]
}

/**
 * Compact horizontal metric readout strip with tabular numerals.
 */
export const ConsoleKpiStrip = ({ items }: ConsoleKpiStripProps) => {
  return (
    <div className="cs-kpi-strip">
      {items.map((item) => {
        const palette = TONE_COLOR[item.tone ?? 'accent']
        const classes = ['cs-kpi-strip__item']
        if (item.onClick) classes.push('cs-kpi-strip__item--interactive')

        return (
          <Box
            key={item.id}
            className={classes.join(' ')}
            onClick={item.onClick}
            role={item.onClick ? 'button' : undefined}
            tabIndex={item.onClick ? 0 : undefined}
            onKeyDown={
              item.onClick
                ? (event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      item.onClick?.()
                    }
                  }
                : undefined
            }
          >
            {item.icon && (
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 28,
                  height: 28,
                  borderRadius: 'var(--cs-radius-sm)',
                  bgcolor: palette.bg,
                  color: palette.color,
                  flexShrink: 0,
                  '& svg': { fontSize: 16 },
                }}
              >
                {item.icon}
              </Box>
            )}

            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography
                component="div"
                noWrap
                sx={{
                  fontSize: 'var(--text-xs)',
                  color: 'var(--cs-text-secondary)',
                  lineHeight: 1.25,
                }}
              >
                {item.label}
              </Typography>
              <Box
                className="tabular-nums"
                sx={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: 0.4,
                  mt: 0.15,
                }}
              >
                <Typography
                  component="span"
                  noWrap
                  sx={{
                    fontSize: 'var(--text-base)',
                    fontWeight: 700,
                    color: 'var(--cs-text-primary)',
                    lineHeight: 1.2,
                  }}
                >
                  {item.value}
                </Typography>
                {item.unit && (
                  <Typography
                    component="span"
                    sx={{
                      fontSize: 'var(--text-2xs)',
                      color: 'var(--cs-text-muted)',
                      fontWeight: 600,
                    }}
                  >
                    {item.unit}
                  </Typography>
                )}
              </Box>
            </Box>
          </Box>
        )
      })}
    </div>
  )
}
