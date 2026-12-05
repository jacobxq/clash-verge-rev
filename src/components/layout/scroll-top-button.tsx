import KeyboardArrowUpRoundedIcon from '@mui/icons-material/KeyboardArrowUpRounded'
import { Fade, IconButton, type SxProps, type Theme } from '@mui/material'

interface Props {
  onClick: () => void
  show: boolean
  sx?: SxProps<Theme>
}

export const ScrollTopButton = ({ onClick, show, sx }: Props) => {
  return (
    <Fade in={show} timeout={180}>
      <IconButton
        onClick={onClick}
        sx={[
          {
            position: 'absolute',
            bottom: 20,
            right: 20,
            width: 38,
            height: 38,
            borderRadius: '9999px',
            bgcolor: 'background.paper',
            color: 'text.primary',
            border: '1px solid var(--border-default)',
            boxShadow: 'var(--shadow-popover)',
            visibility: show ? 'visible' : 'hidden',
            transition:
              'transform 140ms cubic-bezier(0.2, 0, 0, 1), background-color 140ms cubic-bezier(0.2, 0, 0, 1)',
            '&:hover': {
              bgcolor: 'background.paper',
              transform: 'translateY(-2px)',
            },
          },
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
      >
        <KeyboardArrowUpRoundedIcon fontSize="small" />
      </IconButton>
    </Fade>
  )
}
