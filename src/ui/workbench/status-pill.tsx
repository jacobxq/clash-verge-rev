import { Box } from '@mui/material'
import type { MouseEvent, ReactNode } from 'react'

export type StatusTone =
  | 'neutral'
  | 'primary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'

interface StatusPillProps {
  tone?: StatusTone
  label: ReactNode
  value?: ReactNode
  icon?: ReactNode
  liveDot?: boolean
  trailing?: ReactNode
  active?: boolean
  disabled?: boolean
  size?: 'xs' | 'sm' | 'md'
  title?: string
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void
}

const TONE_STYLE: Record<
  StatusTone,
  { bg: string; border: string; color: string }
> = {
  neutral: {
    bg: 'var(--status-neutral-bg)',
    border: 'var(--status-neutral-border)',
    color: 'var(--status-neutral-text)',
  },
  primary: {
    bg: 'var(--primary-soft)',
    border: 'var(--primary-main)',
    color: 'var(--primary-main)',
  },
  success: {
    bg: 'var(--status-success-bg)',
    border: 'var(--status-success-border)',
    color: 'var(--status-success-text)',
  },
  warning: {
    bg: 'var(--status-warning-bg)',
    border: 'var(--status-warning-border)',
    color: 'var(--status-warning-text)',
  },
  error: {
    bg: 'var(--status-error-bg)',
    border: 'var(--status-error-border)',
    color: 'var(--status-error-text)',
  },
  info: {
    bg: 'var(--status-info-bg)',
    border: 'var(--status-info-border)',
    color: 'var(--status-info-text)',
  },
}

const SIZE_STYLE: Record<
  'xs' | 'sm' | 'md',
  { px: string; py: string; fontSize: string; minHeight: number }
> = {
  xs: {
    px: '8px',
    py: '3px',
    fontSize: 'var(--text-xs)',
    minHeight: 22,
  },
  sm: {
    px: '10px',
    py: '4px',
    fontSize: 'var(--text-sm)',
    minHeight: 26,
  },
  md: {
    px: '12px',
    py: '5px',
    fontSize: 'var(--text-md)',
    minHeight: 30,
  },
}

/**
 * Compact semantic status badge that acts as a button when `onClick` is supplied.
 */
export const StatusPill = ({
  tone = 'neutral',
  label,
  value,
  icon,
  liveDot = false,
  trailing,
  active = false,
  disabled = false,
  size = 'sm',
  title,
  onClick,
}: StatusPillProps) => {
  const palette = TONE_STYLE[tone]
  const metrics = SIZE_STYLE[size]

  const content = (
    <>
      {liveDot && <span className="wb-pill__dot cv-live-dot" aria-hidden />}
      {icon && (
        <Box
          component="span"
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            fontSize: '1em',
            lineHeight: 0,
          }}
        >
          {icon}
        </Box>
      )}
      <span>{label}</span>
      {value !== undefined && (
        <Box
          component="span"
          className="tabular-nums"
          sx={{ opacity: 0.85, fontWeight: 700 }}
        >
          {value}
        </Box>
      )}
      {trailing && (
        <Box
          component="span"
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            lineHeight: 0,
            opacity: 0.8,
          }}
        >
          {trailing}
        </Box>
      )}
    </>
  )

  const commonStyle = {
    backgroundColor: palette.bg,
    borderColor: active ? 'var(--primary-main)' : palette.border,
    color: palette.color,
    padding: `${metrics.py} ${metrics.px}`,
    fontSize: metrics.fontSize,
    minHeight: metrics.minHeight,
    boxShadow: active ? 'var(--shadow-focus-ring)' : undefined,
  }

  if (onClick) {
    return (
      <button
        type="button"
        className="wb-pill wb-pill--interactive"
        style={commonStyle}
        disabled={disabled}
        title={title}
        aria-pressed={active || undefined}
        onClick={onClick}
      >
        {content}
      </button>
    )
  }

  return (
    <span className="wb-pill" style={commonStyle} title={title}>
      {content}
    </span>
  )
}
