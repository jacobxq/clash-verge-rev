import { Box } from '@mui/material'
import type { ReactNode } from 'react'

type Props = {
  label: string
  fontSize?: string
  width?: string
  padding?: string
  children?: ReactNode
}

export const BaseFieldset: React.FC<Props> = ({
  label,
  fontSize,
  width,
  padding,
  children,
}: Props) => {
  const fieldsetPadding = padding ?? '16px'

  return (
    <Box
      component="fieldset"
      sx={{
        position: 'relative',
        border: '1px solid var(--border-default)',
        borderRadius: '10px',
        width: width ?? 'auto',
        padding: fieldsetPadding,
        margin: 0,
      }}
    >
      <Box
        component="legend"
        sx={{
          px: 0.75,
          backgroundColor: 'background.paper',
          color: 'text.secondary',
          fontWeight: 600,
          fontSize: fontSize ?? '0.82rem',
        }}
      >
        {label}
      </Box>
      {children}
    </Box>
  )
}
