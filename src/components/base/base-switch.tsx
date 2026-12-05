import { alpha } from '@mui/material'
import { styled } from '@mui/material/styles'
import { default as MuiSwitch, type SwitchProps } from '@mui/material/Switch'

/**
 * MUI Switch delivers the boolean as the second onChange argument, so
 * switch handlers use this adapter to stay boolean-only.
 */
export const switchChangeValue = (_event: unknown, value: boolean): boolean =>
  value

export const Switch = styled((props: SwitchProps) => (
  <MuiSwitch
    focusVisibleClassName=".Mui-focusVisible"
    disableRipple
    {...props}
  />
))(({ theme }) => {
  const isDark = theme.palette.mode === 'dark'
  return {
    width: 42,
    height: 24,
    padding: 0,
    marginRight: 1,
    '& .MuiSwitch-switchBase': {
      padding: 0,
      margin: 2,
      transitionProperty: 'transform',
      transitionDuration: '200ms',
      transitionTimingFunction: 'cubic-bezier(0.34, 1.32, 0.64, 1)',
      '&:active .MuiSwitch-thumb': {
        width: 22,
      },
      '&.Mui-checked': {
        transform: 'translateX(18px)',
        color: '#FFFFFF',
        '& + .MuiSwitch-track': {
          backgroundColor: theme.palette.primary.main,
          opacity: 1,
          border: 0,
        },
        '&.Mui-disabled + .MuiSwitch-track': {
          opacity: 0.48,
        },
      },
      '&.Mui-focusVisible .MuiSwitch-thumb': {
        boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.35)}`,
      },
      '&.Mui-disabled .MuiSwitch-thumb': {
        color: isDark ? 'rgba(255, 255, 255, 0.5)' : 'rgba(255, 255, 255, 0.9)',
      },
      '&.Mui-disabled + .MuiSwitch-track': {
        opacity: isDark ? 0.3 : 0.6,
      },
    },
    '& .MuiSwitch-thumb': {
      boxSizing: 'border-box',
      width: 20,
      height: 20,
      borderRadius: 9999,
      boxShadow: '0 1px 3px rgba(15, 23, 42, 0.24)',
      transition: 'width 140ms cubic-bezier(0.2, 0, 0, 1)',
    },
    '& .MuiSwitch-track': {
      borderRadius: 9999,
      backgroundColor: isDark
        ? 'rgba(255, 255, 255, 0.22)'
        : 'rgba(15, 23, 42, 0.2)',
      opacity: 1,
      transition: 'background-color 200ms cubic-bezier(0.2, 0, 0, 1)',
    },
  }
})
