import {
  CloseRounded,
  CropSquareRounded,
  FilterNoneRounded,
  HorizontalRuleRounded,
} from '@mui/icons-material'
import { alpha, Box, IconButton } from '@mui/material'
import { type PointerEvent, useCallback } from 'react'

import { useWindowControls } from '@/hooks/use-window'
import getSystem from '@/utils/get-system'

const OS = getSystem()

const RESIZE_HANDLES = [
  { direction: 'North', position: 'north' },
  { direction: 'NorthEast', position: 'north-east' },
  { direction: 'East', position: 'east' },
  { direction: 'SouthEast', position: 'south-east' },
  { direction: 'South', position: 'south' },
  { direction: 'SouthWest', position: 'south-west' },
  { direction: 'West', position: 'west' },
  { direction: 'NorthWest', position: 'north-west' },
] as const

export const WindowResizeHandles = () => {
  const { currentWindow, maximized } = useWindowControls()

  const startResizeDragging = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (event.button !== 0) return

      event.preventDefault()
      const direction = event.currentTarget.dataset.resizeDirection
      const handle = RESIZE_HANDLES.find((item) => item.direction === direction)

      if (handle) {
        void currentWindow
          .startResizeDragging(handle.direction)
          .catch((error) =>
            console.warn('[WindowResizeHandles] 调整窗口大小失败:', error),
          )
      }
    },
    [currentWindow],
  )

  if (OS !== 'linux' || maximized) return null

  return (
    <div
      className="window-resize-handles"
      data-tauri-drag-region="false"
      aria-hidden="true"
    >
      {RESIZE_HANDLES.map(({ direction, position }) => (
        <div
          key={direction}
          className={`window-resize-handle window-resize-handle--${position}`}
          data-resize-direction={direction}
          onPointerDown={startResizeDragging}
        />
      ))}
    </div>
  )
}

export const WindowControls = () => {
  const { maximized, minimize, close, toggleMaximize } = useWindowControls()

  const controlButtonSx = {
    width: 28,
    height: 28,
    borderRadius: '7px',
    fontSize: 15,
    color: 'text.secondary',
    '&:hover': {
      color: 'text.primary',
      bgcolor: (theme: { palette: { mode: string } }) =>
        theme.palette.mode === 'dark'
          ? 'rgba(255, 255, 255, 0.08)'
          : 'rgba(15, 23, 42, 0.06)',
    },
  }

  const closeButtonSx = {
    width: 28,
    height: 28,
    borderRadius: '7px',
    fontSize: 15,
    color: 'text.secondary',
    '&:hover': {
      bgcolor: (theme: { palette: { error: { main: string } } }) =>
        alpha(theme.palette.error.main, 0.9),
      color: '#FFFFFF',
    },
  }

  return (
    <Box
      sx={{
        display: 'flex',
        gap: 0.5,
        alignItems: 'center',
        '> button': {
          cursor: 'default',
        },
      }}
    >
      {OS === 'macos' && (
        <>
          <IconButton size="small" sx={closeButtonSx} onClick={close}>
            <CloseRounded fontSize="inherit" color="inherit" />
          </IconButton>
          <IconButton size="small" sx={controlButtonSx} onClick={minimize}>
            <HorizontalRuleRounded fontSize="inherit" color="inherit" />
          </IconButton>
          <IconButton
            size="small"
            sx={controlButtonSx}
            onClick={toggleMaximize}
          >
            {maximized ? (
              <FilterNoneRounded fontSize="inherit" color="inherit" />
            ) : (
              <CropSquareRounded fontSize="inherit" color="inherit" />
            )}
          </IconButton>
        </>
      )}

      {(OS === 'windows' || OS === 'linux') && (
        <>
          <IconButton size="small" sx={controlButtonSx} onClick={minimize}>
            <HorizontalRuleRounded fontSize="inherit" color="inherit" />
          </IconButton>
          <IconButton
            size="small"
            sx={controlButtonSx}
            onClick={toggleMaximize}
          >
            {maximized ? (
              <FilterNoneRounded fontSize="inherit" color="inherit" />
            ) : (
              <CropSquareRounded fontSize="inherit" color="inherit" />
            )}
          </IconButton>
          <IconButton size="small" sx={closeButtonSx} onClick={close}>
            <CloseRounded fontSize="inherit" color="inherit" />
          </IconButton>
        </>
      )}
    </Box>
  )
}
