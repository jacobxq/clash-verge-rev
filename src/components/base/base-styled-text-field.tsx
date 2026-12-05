import { styled, TextField, type TextFieldProps } from '@mui/material'
import { useTranslation } from 'react-i18next'

export const BaseStyledTextField = styled((props: TextFieldProps) => {
  const { t } = useTranslation()

  return (
    <TextField
      autoComplete="new-password"
      hiddenLabel
      fullWidth
      size="small"
      variant="outlined"
      spellCheck="false"
      placeholder={t('shared.placeholders.filter')}
      sx={{ input: { py: 0.65, px: 1.25, fontSize: '0.875rem' } }}
      {...props}
    />
  )
})(({ theme }) => ({
  '& .MuiInputBase-root': {
    backgroundColor:
      theme.palette.mode === 'light' ? '#FFFFFF' : 'rgba(255, 255, 255, 0.04)',
    borderRadius: 8,
  },
}))
