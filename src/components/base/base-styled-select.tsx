import { Select, type SelectProps, styled } from '@mui/material'

export const BaseStyledSelect = styled((props: SelectProps<string>) => {
  return (
    <Select
      size="small"
      autoComplete="new-password"
      sx={{
        width: 120,
        height: 34,
        mr: 1,
        fontSize: '0.84rem',
        '[role="button"]': { py: 0.65 },
      }}
      {...props}
    />
  )
})(({ theme }) => ({
  borderRadius: 8,
  backgroundColor:
    theme.palette.mode === 'light' ? '#FFFFFF' : 'rgba(255, 255, 255, 0.04)',
}))
