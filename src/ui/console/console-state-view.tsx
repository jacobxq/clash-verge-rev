import {
  CheckCircleOutlineRounded,
  CloseRounded,
  ErrorOutlineRounded,
  InfoOutlined,
  WarningAmberRounded,
} from '@mui/icons-material'
import { Box, IconButton, Typography } from '@mui/material'
import type { ReactNode } from 'react'

export type ConsoleBannerSeverity = 'info' | 'success' | 'warning' | 'error'

interface ConsoleBannerProps {
  severity: ConsoleBannerSeverity
  title?: ReactNode
  children: ReactNode
  action?: ReactNode
  onClose?: () => void
  compact?: boolean
}

const SEVERITY_STYLE: Record<
  ConsoleBannerSeverity,
  { bg: string; border: string; color: string }
> = {
  info: {
    bg: 'var(--status-info-bg)',
    border: 'var(--status-info-border)',
    color: 'var(--status-info-text)',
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
}

const renderSeverityIcon = (severity: ConsoleBannerSeverity) => {
  switch (severity) {
    case 'success':
      return <CheckCircleOutlineRounded fontSize="small" />
    case 'warning':
      return <WarningAmberRounded fontSize="small" />
    case 'error':
      return <ErrorOutlineRounded fontSize="small" />
    case 'info':
      return <InfoOutlined fontSize="small" />
  }
}

/**
 * Inline status banner for contextual warnings, errors, and permission guidance.
 */
export const ConsoleBanner = ({
  severity,
  title,
  children,
  action,
  onClose,
  compact = false,
}: ConsoleBannerProps) => {
  const palette = SEVERITY_STYLE[severity]

  return (
    <div
      role="alert"
      className="cs-banner"
      style={{
        backgroundColor: palette.bg,
        borderColor: palette.border,
        color: palette.color,
        padding: compact ? '8px 10px' : '10px 12px',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 1,
          minWidth: 0,
          flex: 1,
        }}
      >
        <Box
          component="span"
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            mt: '1px',
            flexShrink: 0,
          }}
        >
          {renderSeverityIcon(severity)}
        </Box>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          {title && (
            <Typography
              component="div"
              sx={{
                fontSize: 'var(--text-sm)',
                fontWeight: 700,
                color: palette.color,
                mb: 0.25,
              }}
            >
              {title}
            </Typography>
          )}
          <Box
            sx={{
              fontSize: compact ? 'var(--text-xs)' : 'var(--text-sm)',
              color: 'var(--cs-text-primary)',
              lineHeight: 'var(--leading-normal)',
            }}
          >
            {children}
          </Box>
        </Box>
      </Box>

      {(action || onClose) && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.75,
            flexShrink: 0,
          }}
        >
          {action}
          {onClose && (
            <IconButton
              size="small"
              aria-label="Close"
              onClick={onClose}
              sx={{ color: palette.color, p: 0.25 }}
            >
              <CloseRounded sx={{ fontSize: 16 }} />
            </IconButton>
          )}
        </Box>
      )}
    </div>
  )
}
