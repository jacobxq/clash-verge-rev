import { Box, CircularProgress, Fade } from '@mui/material'

interface BaseLoadingOverlayProps {
  isLoading: boolean
}

export const BaseLoadingOverlay: React.FC<BaseLoadingOverlayProps> = ({
  isLoading,
}) => {
  if (!isLoading) return null

  return (
    <Fade in={isLoading} timeout={180}>
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: (theme) =>
            theme.palette.mode === 'dark'
              ? 'rgba(18, 21, 28, 0.65)'
              : 'rgba(243, 245, 248, 0.72)',
          backdropFilter: 'blur(4px)',
          borderRadius: 'inherit',
          zIndex: 1000,
        }}
      >
        <CircularProgress size={30} thickness={4} />
      </Box>
    </Fade>
  )
}
