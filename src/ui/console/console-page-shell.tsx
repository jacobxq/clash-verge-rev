import { Box, Typography } from '@mui/material'
import type { CSSProperties, ReactNode } from 'react'

import { BaseErrorBoundary } from '@/components/base/base-error-boundary'

interface ConsolePageShellProps {
  title?: ReactNode
  header?: ReactNode
  contentStyle?: CSSProperties
  children?: ReactNode
  full?: boolean
}

/**
 * Full-bleed console page frame preserving `.base-container > section` DOM contract for SettingsSearch.
 */
export const ConsolePageShell = ({
  title,
  header,
  contentStyle,
  full,
  children,
}: ConsolePageShellProps) => {
  return (
    <BaseErrorBoundary>
      <div className="base-page cs-page">
        <header
          className="cs-page__header"
          data-tauri-drag-region="true"
          style={{ userSelect: 'none' }}
        >
          <Box className="cs-page__title-wrap" data-tauri-drag-region="true">
            <Typography
              component="h1"
              sx={{
                fontSize: '1rem',
                fontWeight: 700,
                letterSpacing: '-0.015em',
                color: 'var(--cs-text-primary)',
                lineHeight: 1.3,
                whiteSpace: 'nowrap',
              }}
              data-tauri-drag-region="true"
            >
              {title}
            </Typography>
          </Box>

          {header}
        </header>

        <div className={full ? 'base-container no-padding' : 'base-container'}>
          <section>
            <div className="base-content" style={contentStyle}>
              {children}
            </div>
          </section>
        </div>
      </div>
    </BaseErrorBoundary>
  )
}
