import { useMediaQuery } from '@mui/material'
import type { ReactNode } from 'react'

import { WorkbenchDrawer, type WorkbenchDrawerWidth } from './workbench-drawer'

interface SplitWorkbenchProps {
  leftPane?: ReactNode
  leftWidth?: number | string
  mainPane: ReactNode
  inspector?: ReactNode
  inspectorOpen?: boolean
  inspectorTitle?: ReactNode
  inspectorSubtitle?: ReactNode
  inspectorHeaderExtra?: ReactNode
  inspectorFooter?: ReactNode
  inspectorWidth?: WorkbenchDrawerWidth
  inspectorDisableClose?: boolean
  onCloseInspector?: () => void
  dockMinWidth?: number
}

/**
 * Responsive master-detail container that docks the inspector on wide screens and overlays on narrow viewports.
 */
export const SplitWorkbench = ({
  leftPane,
  leftWidth = 256,
  mainPane,
  inspector,
  inspectorOpen = false,
  inspectorTitle = '',
  inspectorSubtitle,
  inspectorHeaderExtra,
  inspectorFooter,
  inspectorWidth = 'default',
  inspectorDisableClose = false,
  onCloseInspector,
  dockMinWidth = 1200,
}: SplitWorkbenchProps) => {
  const canDock = useMediaQuery(`(min-width: ${dockMinWidth}px)`)
  const showInspector = Boolean(inspectorOpen && inspector)

  return (
    <div className="wb-split">
      {leftPane && (
        <aside className="wb-split__left" style={{ width: leftWidth }}>
          {leftPane}
        </aside>
      )}

      <div className="wb-split__main">{mainPane}</div>

      {showInspector && (
        <WorkbenchDrawer
          open
          mode={canDock ? 'docked' : 'overlay'}
          width={inspectorWidth}
          title={inspectorTitle}
          subtitle={inspectorSubtitle}
          headerExtra={inspectorHeaderExtra}
          footer={inspectorFooter}
          disableFooter={!inspectorFooter}
          disableClose={inspectorDisableClose}
          onClose={onCloseInspector}
        >
          {inspector}
        </WorkbenchDrawer>
      )}
    </div>
  )
}
