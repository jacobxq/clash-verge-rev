import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  type SxProps,
  type Theme,
} from '@mui/material'
import { ReactNode } from 'react'

import { ConsoleSheet, useUiShellMode } from '@/ui/console'
import {
  WorkbenchDrawer,
  type WorkbenchDrawerMode,
  type WorkbenchDrawerWidth,
} from '@/ui/workbench'

interface Props {
  title: ReactNode
  open: boolean
  okBtn?: ReactNode
  cancelBtn?: ReactNode
  disableEnforceFocus?: boolean
  disableOk?: boolean
  disableCancel?: boolean
  disableFooter?: boolean
  contentSx?: SxProps<Theme>
  children?: ReactNode
  loading?: boolean
  presentation?: 'modal' | 'drawer'
  drawerWidth?: WorkbenchDrawerWidth
  drawerMode?: WorkbenchDrawerMode
  searchReady?: boolean
  dialogId?: string
  onOk?: () => void
  onCancel?: () => void
  onClose?: () => void
}

export interface DialogRef {
  open: () => void
  close: () => void
}

export const BaseDialog: React.FC<Props> = ({
  open,
  title,
  children,
  okBtn,
  cancelBtn,
  disableEnforceFocus,
  contentSx,
  disableCancel,
  disableOk,
  disableFooter,
  loading,
  presentation = 'modal',
  drawerWidth = 'default',
  drawerMode = 'overlay',
  searchReady,
  dialogId,
  onOk,
  onCancel,
  onClose,
}) => {
  const shellMode = useUiShellMode()

  if (presentation === 'drawer') {
    const normalizedDrawerContentSx = [
      ...(Array.isArray(contentSx) ? contentSx : contentSx ? [contentSx] : []),
      {
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
        height: 'auto',
        maxHeight: 'none',
      },
    ]

    if (shellMode === 'console') {
      return (
        <ConsoleSheet
          open={open}
          mode={drawerMode}
          width={drawerWidth}
          title={title}
          okBtn={okBtn}
          cancelBtn={cancelBtn}
          disableOk={disableOk}
          disableCancel={disableCancel}
          disableFooter={disableFooter}
          loading={loading}
          contentSx={normalizedDrawerContentSx}
          searchReady={searchReady}
          dialogId={dialogId}
          onOk={onOk}
          onCancel={onCancel}
          onClose={onClose}
        >
          {children}
        </ConsoleSheet>
      )
    }

    return (
      <WorkbenchDrawer
        open={open}
        mode={drawerMode}
        width={drawerWidth}
        title={title}
        okBtn={okBtn}
        cancelBtn={cancelBtn}
        disableOk={disableOk}
        disableCancel={disableCancel}
        disableFooter={disableFooter}
        loading={loading}
        contentSx={normalizedDrawerContentSx}
        searchReady={searchReady}
        dialogId={dialogId}
        onOk={onOk}
        onCancel={onCancel}
        onClose={onClose}
      >
        {children}
      </WorkbenchDrawer>
    )
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      disableEnforceFocus={disableEnforceFocus}
      transitionDuration={{ enter: 200, exit: 150 }}
    >
      <DialogTitle
        sx={{
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        {title}
      </DialogTitle>

      <DialogContent
        sx={[
          {
            pt: '16px !important',
          },
          ...(Array.isArray(contentSx) ? contentSx : [contentSx]),
        ]}
      >
        {children}
      </DialogContent>

      {!disableFooter && (
        <DialogActions
          sx={{
            borderTop: '1px solid var(--border-subtle)',
          }}
        >
          {!disableCancel && (
            <Button variant="outlined" onClick={onCancel}>
              {cancelBtn}
            </Button>
          )}
          {!disableOk && (
            <Button loading={loading} variant="contained" onClick={onOk}>
              {okBtn}
            </Button>
          )}
        </DialogActions>
      )}
    </Dialog>
  )
}
