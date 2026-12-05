import { CloseRounded } from '@mui/icons-material'
import {
  Box,
  Button,
  IconButton,
  Portal,
  Typography,
  type SxProps,
  type Theme,
} from '@mui/material'
import {
  useEffect,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from 'react'

export type WorkbenchDrawerWidth = 'narrow' | 'default' | 'wide'
export type WorkbenchDrawerMode = 'overlay' | 'docked'

interface WorkbenchDrawerProps {
  open: boolean
  mode?: WorkbenchDrawerMode
  width?: WorkbenchDrawerWidth
  title: ReactNode
  subtitle?: ReactNode
  badge?: ReactNode
  headerExtra?: ReactNode
  children?: ReactNode
  footer?: ReactNode
  okBtn?: ReactNode
  cancelBtn?: ReactNode
  disableOk?: boolean
  disableCancel?: boolean
  disableFooter?: boolean
  loading?: boolean
  disableClose?: boolean
  onOk?: () => void
  onCancel?: () => void
  onClose?: () => void
  searchReady?: boolean
  dialogId?: string
  contentSx?: SxProps<Theme>
}

const WIDTH_VAR: Record<WorkbenchDrawerWidth, string> = {
  narrow: 'var(--wb-drawer-narrow-w)',
  default: 'var(--wb-drawer-w)',
  wide: 'var(--wb-drawer-wide-w)',
}

/**
 * Right-hand inspector drawer supporting docked side-by-side and portal overlay modes.
 */
export const WorkbenchDrawer = ({
  open,
  mode = 'overlay',
  width = 'default',
  title,
  subtitle,
  badge,
  headerExtra,
  children,
  footer,
  okBtn,
  cancelBtn,
  disableOk = false,
  disableCancel = false,
  disableFooter = false,
  loading = false,
  disableClose = false,
  onOk,
  onCancel,
  onClose,
  searchReady,
  dialogId,
  contentSx,
}: WorkbenchDrawerProps) => {
  const canDismiss = !loading && !disableClose

  useEffect(() => {
    if (!open || mode !== 'overlay' || !canDismiss || !onClose) return

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, mode, canDismiss, onClose])

  if (!open) return null

  const drawerStyle = {
    '--wb-drawer-size': WIDTH_VAR[width],
  } as CSSProperties

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget && canDismiss) {
      onClose?.()
    }
  }

  const handleCloseAction = () => {
    if (canDismiss) {
      onClose?.()
    }
  }

  const drawerNode = (
    <Box
      role={mode === 'overlay' ? 'dialog' : 'complementary'}
      aria-modal={mode === 'overlay' ? true : undefined}
      className={`wb-drawer cv-drawer-enter ${
        mode === 'docked' ? 'wb-drawer--docked' : 'wb-drawer--overlay'
      }`}
      style={drawerStyle}
      data-settings-dialog={dialogId}
      data-search-ready={
        searchReady === undefined ? undefined : String(searchReady)
      }
    >
      <div className="wb-drawer__header">
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              minWidth: 0,
            }}
          >
            {typeof title === 'string' || typeof title === 'number' ? (
              <Typography
                component="h2"
                noWrap
                sx={{
                  fontSize: 'var(--text-lg)',
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                }}
              >
                {title}
              </Typography>
            ) : (
              <Box
                component="div"
                sx={{
                  flex: 1,
                  minWidth: 0,
                  fontSize: 'var(--text-lg)',
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                }}
              >
                {title}
              </Box>
            )}
            {badge}
          </Box>
          {subtitle && (
            <Typography
              component="div"
              noWrap
              sx={{
                fontSize: 'var(--text-xs)',
                color: 'var(--text-secondary)',
                mt: 0.25,
              }}
            >
              {subtitle}
            </Typography>
          )}
        </Box>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.75,
            flexShrink: 0,
          }}
        >
          {headerExtra}
          {onClose && (
            <IconButton
              size="small"
              aria-label="Close"
              disabled={!canDismiss}
              onClick={handleCloseAction}
            >
              <CloseRounded fontSize="small" />
            </IconButton>
          )}
        </Box>
      </div>

      <Box
        className="wb-drawer__body"
        sx={Array.isArray(contentSx) ? contentSx : [contentSx]}
      >
        {children}
      </Box>

      {!disableFooter && (
        <div className="wb-drawer__footer">
          {footer ?? (
            <>
              {!disableCancel && (
                <Button
                  variant="outlined"
                  disabled={loading}
                  onClick={onCancel ?? handleCloseAction}
                >
                  {cancelBtn}
                </Button>
              )}
              {!disableOk && (
                <Button loading={loading} variant="contained" onClick={onOk}>
                  {okBtn}
                </Button>
              )}
            </>
          )}
        </div>
      )}
    </Box>
  )

  if (mode === 'docked') {
    return drawerNode
  }

  return (
    <Portal>
      <div
        className="wb-drawer-backdrop cv-backdrop-enter"
        onClick={handleBackdropClick}
      >
        {drawerNode}
      </div>
    </Portal>
  )
}
