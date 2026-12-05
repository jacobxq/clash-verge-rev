import { alpha, Box, styled } from '@mui/material'

export const TestBox = styled(Box)(({ theme, 'aria-selected': selected }) => {
  const { mode, primary, text } = theme.palette
  const key = `${mode}-${!!selected}`

  const backgroundColor =
    mode === 'light' ? alpha(primary.main, 0.05) : alpha(primary.main, 0.08)

  const color = {
    'light-true': text.secondary,
    'light-false': text.secondary,
    'dark-true': alpha(text.secondary, 0.65),
    'dark-false': alpha(text.secondary, 0.65),
  }[key]!

  const h2color = {
    'light-true': primary.main,
    'light-false': text.primary,
    'dark-true': primary.main,
    'dark-false': text.primary,
  }[key]!

  return {
    position: 'relative',
    width: '100%',
    display: 'block',
    cursor: 'pointer',
    textAlign: 'left',
    borderRadius: 10,
    border: '1px solid var(--border-subtle)',
    boxShadow: 'var(--shadow-card)',
    padding: '10px 14px',
    boxSizing: 'border-box',
    backgroundColor,
    color,
    '& h2': { color: h2color },
    transition:
      'background-color 150ms cubic-bezier(0.2, 0, 0, 1), border-color 150ms cubic-bezier(0.2, 0, 0, 1), transform 120ms cubic-bezier(0.2, 0, 0, 1)',
    '&:hover': {
      backgroundColor:
        mode === 'light'
          ? alpha(primary.main, 0.09)
          : alpha(primary.main, 0.14),
      borderColor: alpha(primary.main, 0.28),
      transform: 'translateY(-1px)',
    },
  }
})
