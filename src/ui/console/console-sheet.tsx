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

export type ConsoleSheetWidth = 'narrow' | 'default' | 'wide'
type ConsoleSheetMode = 'overlay' | 'docked'

interface ConsoleSheetProps {
  open: boolean
  mode?: ConsoleSheetMode
  width?: ConsoleSheetWidth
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

const WIDTH_VAR: Record<ConsoleSheetWidth, string> = {
  narrow: 'var(--cs-sheet-narrow)',
  default: 'var(--cs-sheet-default)',
  wide: 'var(--cs-sheet-wide)',
}

/**
 * Right-hand inspector sheet supporting docked side-by-side and portal overlay modes.
 */
export const ConsoleSheet = ({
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
}: ConsoleSheetProps) => {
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

  const sheetStyle = {
    '--cs-sheet-size': WIDTH_VAR[width],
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

  const sheetNode = (
    <Box
      role={mode === 'overlay' ? 'dialog' : 'complementary'}
      aria-modal={mode === 'overlay' ? true : undefined}
      className={`cs-sheet cv-drawer-enter ${
        mode === 'docked' ? 'cs-sheet--docked' : 'cs-sheet--overlay'
      }`}
      style={sheetStyle}
      data-settings-dialog={dialogId}
      data-search-ready={
        searchReady === undefined ? undefined : String(searchReady)
      }
    >
      <div className="cs-sheet__header">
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
                  fontSize: 'var(--text-base)',
                  fontWeight: 700,
                  color: 'var(--cs-text-primary)',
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
                  fontSize: 'var(--text-base)',
                  fontWeight: 700,
                  color: 'var(--cs-text-primary)',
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
                color: 'var(--cs-text-secondary)',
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
        className="cs-sheet__body"
        sx={Array.isArray(contentSx) ? contentSx : [contentSx]}
      >
        {children}
      </Box>

      {!disableFooter && (
        <div className="cs-sheet__footer">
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
    return sheetNode
  }

  return (
    <Portal>
      <div
        className="cs-sheet-backdrop cv-backdrop-enter"
        onClick={handleBackdropClick}
      >
        {sheetNode}
      </div>
    </Portal>
  )
}
