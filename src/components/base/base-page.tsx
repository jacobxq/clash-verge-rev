import { Typography } from '@mui/material'
import React, { ReactNode } from 'react'

import { ConsolePageShell, useUiShellMode } from '@/ui/console'

import { BaseErrorBoundary } from './base-error-boundary'

interface Props {
  title?: React.ReactNode
  header?: React.ReactNode
  contentStyle?: React.CSSProperties
  children?: ReactNode
  full?: boolean
}

export const BasePage: React.FC<Props> = (props) => {
  const { title, header, contentStyle, full, children } = props
  const shellMode = useUiShellMode()

  if (shellMode === 'console') {
    return (
      <ConsolePageShell
        title={title}
        header={header}
        contentStyle={contentStyle}
        full={full}
      >
        {children}
      </ConsolePageShell>
    )
  }

  return (
    <BaseErrorBoundary>
      <div className="base-page">
        <header data-tauri-drag-region="true" style={{ userSelect: 'none' }}>
          <Typography
            component="h1"
            sx={{
              fontSize: '1.125rem',
              fontWeight: 700,
              letterSpacing: '-0.015em',
              color: 'text.primary',
              lineHeight: 1.3,
              whiteSpace: 'nowrap',
            }}
            data-tauri-drag-region="true"
          >
            {title}
          </Typography>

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
