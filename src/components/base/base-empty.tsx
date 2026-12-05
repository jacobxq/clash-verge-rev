import { Box, Typography } from '@mui/material'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import type { TranslationKey } from '@/types/generated/i18n-keys'
import { EmptyStateIllustration } from '@/ui/icons/illustrations'

interface Props {
  text?: ReactNode
  textKey?: TranslationKey
  description?: ReactNode
  compact?: boolean
  extra?: ReactNode
}

export const BaseEmpty = ({
  text,
  textKey = 'shared.statuses.empty',
  description,
  compact = false,
  extra,
}: Props) => {
  const { t } = useTranslation()

  const resolvedText: ReactNode = text !== undefined ? text : t(textKey)

  return (
    <Box
      sx={{
        width: '100%',
        height: '100%',
        minHeight: compact ? 100 : 160,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: compact ? 0.75 : 1.25,
        color: 'text.secondary',
      }}
    >
      <EmptyStateIllustration />
      <Typography
        sx={{
          fontSize: compact ? '0.85rem' : '0.925rem',
          fontWeight: 500,
          color: 'text.secondary',
          textAlign: 'center',
        }}
      >
        {resolvedText}
      </Typography>
      {description && (
        <Typography
          sx={{
            fontSize: '0.78rem',
            color: 'text.disabled',
            textAlign: 'center',
            maxWidth: 320,
          }}
        >
          {description}
        </Typography>
      )}
      {extra}
    </Box>
  )
}
