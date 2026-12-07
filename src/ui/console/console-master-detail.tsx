import type { ReactNode } from 'react'

import { ConsoleSheet, type ConsoleSheetWidth } from './console-sheet'

interface ConsoleMasterDetailProps {
  leftPane?: ReactNode
  leftWidth?: number | string
  mainPane: ReactNode
  inspector?: ReactNode
  inspectorOpen?: boolean
  inspectorTitle?: ReactNode
  inspectorSubtitle?: ReactNode
  inspectorWidth?: ConsoleSheetWidth
  inspectorDisableClose?: boolean
  onCloseInspector?: () => void
}

/**
 * Workspace container presenting inspector details in a centered modal dialog.
 */
export const ConsoleMasterDetail = ({
  leftPane,
  leftWidth = 240,
  mainPane,
  inspector,
  inspectorOpen = false,
  inspectorTitle = '',
  inspectorSubtitle,
  inspectorWidth = 'default',
  inspectorDisableClose = false,
  onCloseInspector,
}: ConsoleMasterDetailProps) => {
  const showInspector = Boolean(inspectorOpen && inspector)

  return (
    <div className="cs-master-detail">
      {leftPane && (
        <aside className="cs-master-detail__left" style={{ width: leftWidth }}>
          {leftPane}
        </aside>
      )}

      <div className="cs-master-detail__main">{mainPane}</div>

      {showInspector && (
        <ConsoleSheet
          open
          mode="overlay"
          width={inspectorWidth}
          title={inspectorTitle}
          subtitle={inspectorSubtitle}
          disableFooter
          disableClose={inspectorDisableClose}
          onClose={onCloseInspector}
        >
          {inspector}
        </ConsoleSheet>
      )}
    </div>
  )
}
