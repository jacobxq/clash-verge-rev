import { Box, Skeleton, Typography } from '@mui/material'
import type { ReactNode } from 'react'

import type { StatusTone } from './status-pill'

interface MetricTileProps {
  label: ReactNode
  value: ReactNode
  unit?: ReactNode
  icon?: ReactNode
  tone?: StatusTone
  loading?: boolean
  compact?: boolean
  onClick?: () => void
}

const ACCENT_COLOR: Record<StatusTone, string> = {
  neutral: 'var(--text-primary)',
  primary: 'var(--primary-main)',
  success: 'var(--success-main)',
  warning: 'var(--warning-main)',
  error: 'var(--error-main)',
  info: 'var(--info-main)',
}

/**
 * Compact telemetry readout tile with optional click action and skeleton loading state.
 */
export const MetricTile = ({
  label,
  value,
  unit,
  icon,
  tone = 'neutral',
  loading = false,
  compact = false,
  onClick,
}: MetricTileProps) => {
  const accent = ACCENT_COLOR[tone]
  const classes = onClick ? 'wb-metric wb-metric--interactive' : 'wb-metric'

  const inner = (
    <>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1,
          minWidth: 0,
        }}
      >
        <Typography
          component="span"
          noWrap
          sx={{
            fontSize: 'var(--text-xs)',
            fontWeight: 600,
            color: 'var(--text-muted)',
          }}
        >
          {label}
        </Typography>
        {icon && (
          <Box
            component="span"
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              color: accent,
              lineHeight: 0,
              flexShrink: 0,
            }}
          >
            {icon}
          </Box>
        )}
      </Box>

      {loading ? (
        <Skeleton variant="text" width="70%" height={compact ? 20 : 24} />
      ) : (
        <Box
          className="tabular-nums"
          sx={{
            display: 'flex',
            alignItems: 'baseline',
            gap: 0.5,
            minWidth: 0,
          }}
        >
          <Typography
            component="span"
            noWrap
            sx={{
              fontSize: compact ? 'var(--text-base)' : 'var(--text-lg)',
              fontWeight: 700,
              lineHeight: 'var(--leading-tight)',
              color: accent,
            }}
          >
            {value}
          </Typography>
          {unit && (
            <Typography
              component="span"
              sx={{
                fontSize: 'var(--text-xs)',
                fontWeight: 600,
                color: 'var(--text-secondary)',
                flexShrink: 0,
              }}
            >
              {unit}
            </Typography>
          )}
        </Box>
      )}
    </>
  )

  if (onClick) {
    return (
      <button
        type="button"
        className={classes}
        style={{
          padding: compact ? '8px 10px' : '10px 12px',
          textAlign: 'left',
          width: '100%',
        }}
        onClick={onClick}
      >
        {inner}
      </button>
    )
  }

  return (
    <div
      className={classes}
      style={{ padding: compact ? '8px 10px' : '10px 12px' }}
    >
      {inner}
    </div>
  )
}
