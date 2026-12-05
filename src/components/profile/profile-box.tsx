import { alpha, Box, styled } from '@mui/material'

export const ProfileBox = styled(Box)(
  ({ theme, 'aria-selected': selected }) => {
    const { mode, primary, text, background } = theme.palette
    const isSelected = !!selected

    const color = mode === 'light' ? text.secondary : alpha(text.secondary, 0.8)
    const h2color = isSelected ? primary.main : text.primary

    return {
      position: 'relative',
      display: 'block',
      width: '100%',
      cursor: 'pointer',
      textAlign: 'left',
      padding: '10px 16px',
      boxSizing: 'border-box',
      backgroundColor: isSelected
        ? mode === 'light'
          ? alpha(primary.main, 0.055)
          : alpha(primary.main, 0.14)
        : background.paper,
      border: '1px solid',
      borderColor: isSelected
        ? alpha(primary.main, mode === 'light' ? 0.32 : 0.42)
        : 'var(--border-subtle)',
      boxShadow: isSelected
        ? `inset 3px 0 0 ${primary.main}, var(--shadow-card)`
        : 'var(--shadow-card)',
      borderRadius: '10px',
      color,
      transition:
        'background-color 140ms cubic-bezier(0.2, 0, 0, 1), border-color 140ms cubic-bezier(0.2, 0, 0, 1), box-shadow 140ms cubic-bezier(0.2, 0, 0, 1)',
      '&:hover': {
        borderColor: isSelected
          ? alpha(primary.main, 0.48)
          : 'var(--border-default)',
      },
      '& h2': { color: h2color },
    }
  },
)
