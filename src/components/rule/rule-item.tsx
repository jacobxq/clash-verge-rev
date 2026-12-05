import { Box, styled, Typography } from '@mui/material'
import { Rule } from 'tauri-plugin-mihomo-api'

const Item = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'flex-start',
  padding: '8px 16px',
  color: theme.palette.text.primary,
  transition: 'background-color 120ms cubic-bezier(0.2, 0, 0, 1)',
  '&:hover': {
    backgroundColor: 'var(--surface-hover)',
  },
}))

const COLOR = [
  'primary',
  'secondary',
  'info.main',
  'warning.main',
  'success.main',
]

interface Props {
  value: Rule
  lineNo: number
}

const parseColor = (text: string) => {
  if (text === 'REJECT' || text === 'REJECT-DROP') return 'error.main'
  if (text === 'DIRECT') return 'text.primary'

  let sum = 0
  for (let i = 0; i < text.length; i++) {
    sum += text.charCodeAt(i)
  }
  return COLOR[sum % COLOR.length]
}

const RuleItem = (props: Props) => {
  const { value, lineNo } = props

  return (
    <Item sx={{ borderBottom: '1px solid var(--divider-color)' }}>
      <Typography
        color="text.secondary"
        variant="body2"
        sx={{
          lineHeight: 1.75,
          minWidth: 36,
          mr: 2,
          textAlign: 'right',
          fontVariantNumeric: 'tabular-nums',
          fontSize: '0.8rem',
          flexShrink: 0,
        }}
      >
        {lineNo}
      </Typography>

      <Box sx={{ userSelect: 'text', minWidth: 0, flex: 1 }}>
        <Typography
          component="h6"
          variant="subtitle2"
          color="text.primary"
          sx={{
            fontWeight: 600,
            fontSize: '0.875rem',
            lineHeight: 1.45,
            overflowWrap: 'anywhere',
          }}
        >
          {value.payload || '-'}
        </Typography>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            mt: 0.35,
            flexWrap: 'wrap',
          }}
        >
          <Typography
            component="span"
            variant="caption"
            color="text.secondary"
            sx={{
              px: 0.75,
              py: 0.1,
              borderRadius: '5px',
              bgcolor: 'var(--surface-subtle)',
              border: '1px solid var(--border-subtle)',
              fontSize: '0.72rem',
              fontWeight: 500,
            }}
          >
            {typeof value.type === 'string' ? value.type : value.type.Unknown}
          </Typography>

          <Typography
            component="span"
            variant="caption"
            color={parseColor(value.proxy)}
            sx={{ fontWeight: 600, fontSize: '0.78rem' }}
          >
            {value.proxy}
          </Typography>
        </Box>
      </Box>
    </Item>
  )
}

export default RuleItem
