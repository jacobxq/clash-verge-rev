import { RestartAltRounded } from '@mui/icons-material'
import { useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'

import { navItems } from '@/pages/_navigation'
import { restartCore } from '@/services/cmds'
import { mutate } from '@/services/mutate'
import { CommandPalette, type CommandItem } from '@/ui/workbench'
import getSystem from '@/utils/get-system'

interface WorkbenchCommandPaletteProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const OS = getSystem()

/**
 * Global Cmd/Ctrl+K palette: page navigation plus core actions that have no
 * other global entry. Proxy protection, mode, theme and layout toggles live in
 * the top bar only, so they are intentionally absent here.
 */
export const WorkbenchCommandPalette = ({
  open,
  onOpenChange,
}: WorkbenchCommandPaletteProps) => {
  const { t } = useTranslation()
  const navigate = useNavigate()

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        !event.altKey &&
        event.key.toLowerCase() === 'k'
      ) {
        event.preventDefault()
        onOpenChange(!open)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, onOpenChange])

  const items = useMemo<CommandItem[]>(() => {
    const navCommands: CommandItem[] = navItems.map((item) => ({
      id: `nav:${item.path}`,
      group: '',
      title: t(item.label),
      subtitle: item.path,
      keywords: [item.path],
      icon: item.icon[0],
      onSelect: () => {
        void navigate(item.path)
      },
    }))

    const coreCommands: CommandItem[] = [
      {
        id: 'action:restart-core',
        group: '',
        title: t('proxies.page.empty.actions.restartCore'),
        keywords: ['restart', 'core', 'mihomo'],
        icon: <RestartAltRounded fontSize="small" />,
        onSelect: () => {
          void mutate(() => restartCore(), { id: 'restart-core' })
        },
      },
    ]

    return [...navCommands, ...coreCommands]
  }, [t, navigate])

  const shortcutHint = OS === 'macos' ? '⌘K' : 'Ctrl+K'

  return (
    <CommandPalette
      open={open}
      onClose={() => onOpenChange(false)}
      items={items}
      placeholder={`${t('shared.placeholders.filter')} (${shortcutHint})`}
      emptyText={t('shared.statuses.empty')}
    />
  )
}
