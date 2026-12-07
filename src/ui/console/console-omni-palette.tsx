import { SearchRounded } from '@mui/icons-material'
import { Box, InputBase, Portal, Typography } from '@mui/material'
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from 'react'

import { rankOmniItems, type OmniItem } from './console-omni-model'

interface ConsoleOmniPaletteProps {
  open: boolean
  onClose: () => void
  items: readonly OmniItem[]
  placeholder?: string
  emptyText?: string
  footerHint?: string
}

/**
 * Keyboard-driven Aero Console Omni-Palette overlay (`Cmd/Ctrl+K`).
 */
export const ConsoleOmniPalette = ({
  open,
  onClose,
  items,
  placeholder = 'Search pages, actions, or settings...',
  emptyText = 'No matching commands',
  footerHint = '↑↓ Navigate · Enter Select · Esc Close',
}: ConsoleOmniPaletteProps) => {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const itemMapRef = useRef<Map<string, HTMLButtonElement>>(new Map())

  const filteredItems = useMemo(
    () => rankOmniItems(items, query),
    [items, query],
  )

  const groupedItems = useMemo(() => {
    const groups: {
      name: string
      entries: { item: OmniItem; flatIndex: number }[]
    }[] = []
    const groupMap = new Map<
      string,
      { name: string; entries: { item: OmniItem; flatIndex: number }[] }
    >()

    filteredItems.forEach((item, flatIndex) => {
      let bucket = groupMap.get(item.group)
      if (!bucket) {
        bucket = { name: item.group, entries: [] }
        groupMap.set(item.group, bucket)
        groups.push(bucket)
      }
      bucket.entries.push({ item, flatIndex })
    })

    return groups
  }, [filteredItems])

  const firstEnabledIndex = useMemo(
    () => filteredItems.findIndex((item) => !item.disabled),
    [filteredItems],
  )

  const clampedActiveIndex =
    filteredItems[activeIndex] && !filteredItems[activeIndex].disabled
      ? activeIndex
      : firstEnabledIndex

  useEffect(() => {
    if (!open) return
    const frameId = requestAnimationFrame(() => {
      inputRef.current?.focus()
    })
    return () => {
      cancelAnimationFrame(frameId)
    }
  }, [open])

  useEffect(() => {
    if (!open || clampedActiveIndex < 0) return
    const activeItem = filteredItems[clampedActiveIndex]
    if (!activeItem) return
    itemMapRef.current.get(activeItem.id)?.scrollIntoView({ block: 'nearest' })
  }, [open, clampedActiveIndex, filteredItems])

  if (!open) return null

  const resetAndClose = () => {
    setQuery('')
    setActiveIndex(0)
    onClose()
  }

  const runItem = (item: OmniItem) => {
    if (item.disabled) return
    resetAndClose()
    item.onSelect()
  }

  const moveSelection = (direction: 1 | -1) => {
    const total = filteredItems.length
    if (total === 0) return
    const start = clampedActiveIndex >= 0 ? clampedActiveIndex : 0
    for (let step = 1; step <= total; step += 1) {
      const candidateIndex = (start + direction * step + total) % total
      if (!filteredItems[candidateIndex]?.disabled) {
        setActiveIndex(candidateIndex)
        return
      }
    }
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      resetAndClose()
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      moveSelection(1)
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      moveSelection(-1)
      return
    }
    if (event.key === 'Enter' && clampedActiveIndex >= 0) {
      const selected = filteredItems[clampedActiveIndex]
      if (selected && !selected.disabled) {
        event.preventDefault()
        runItem(selected)
      }
    }
  }

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      resetAndClose()
    }
  }

  return (
    <Portal>
      <div
        className="cs-omni-backdrop cv-backdrop-enter"
        onClick={handleBackdropClick}
        onKeyDown={handleKeyDown}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Omni-Palette"
          className="cs-omni cv-palette-enter"
        >
          <div className="cs-omni__search">
            <SearchRounded
              sx={{
                fontSize: 18,
                color: 'var(--cs-text-muted)',
                flexShrink: 0,
              }}
            />
            <InputBase
              inputRef={inputRef}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value)
                setActiveIndex(0)
              }}
              placeholder={placeholder}
              fullWidth
              inputProps={{
                autoComplete: 'off',
                spellCheck: false,
                'aria-label': placeholder,
              }}
              sx={{
                fontSize: 'var(--text-base)',
                color: 'var(--cs-text-primary)',
              }}
            />
          </div>

          <div className="cs-omni__list" role="listbox">
            {groupedItems.length === 0 ? (
              <Box
                sx={{
                  py: 5,
                  px: 2,
                  textAlign: 'center',
                  color: 'var(--cs-text-muted)',
                  fontSize: 'var(--text-sm)',
                }}
              >
                {emptyText}
              </Box>
            ) : (
              groupedItems.map((group) => (
                <Box key={group.name} sx={{ mb: 1.25 }}>
                  {group.name && (
                    <Typography
                      component="div"
                      sx={{
                        px: 1.25,
                        py: 0.45,
                        fontSize: 'var(--text-2xs)',
                        fontWeight: 700,
                        letterSpacing: '0.06em',
                        textTransform: 'uppercase',
                        color: 'var(--cs-text-muted)',
                      }}
                    >
                      {group.name}
                    </Typography>
                  )}

                  {group.entries.map(({ item, flatIndex }) => {
                    const isActive = flatIndex === clampedActiveIndex

                    return (
                      <Box
                        key={item.id}
                        component="button"
                        type="button"
                        role="option"
                        aria-selected={isActive}
                        disabled={item.disabled}
                        ref={(element: HTMLButtonElement | null) => {
                          if (element) {
                            itemMapRef.current.set(item.id, element)
                          } else {
                            itemMapRef.current.delete(item.id)
                          }
                        }}
                        onMouseEnter={() => {
                          if (!item.disabled) {
                            setActiveIndex(flatIndex)
                          }
                        }}
                        onClick={() => runItem(item)}
                        sx={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 1.5,
                          px: 1.25,
                          py: 0.85,
                          border: 0,
                          borderRadius: 'var(--cs-radius-sm)',
                          textAlign: 'left',
                          cursor: item.disabled ? 'not-allowed' : 'pointer',
                          opacity: item.disabled ? 0.45 : 1,
                          backgroundColor: isActive
                            ? 'var(--cs-accent-soft)'
                            : 'transparent',
                          color: isActive
                            ? 'var(--cs-accent)'
                            : 'var(--cs-text-primary)',
                        }}
                      >
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1.25,
                            minWidth: 0,
                            flex: 1,
                          }}
                        >
                          {item.icon && (
                            <Box
                              component="span"
                              sx={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                color: isActive
                                  ? 'var(--cs-accent)'
                                  : 'var(--cs-text-secondary)',
                                flexShrink: 0,
                              }}
                            >
                              {item.icon}
                            </Box>
                          )}
                          <Box sx={{ minWidth: 0, flex: 1 }}>
                            <Typography
                              component="div"
                              noWrap
                              sx={{
                                fontSize: 'var(--text-md)',
                                fontWeight: 600,
                                color: 'inherit',
                              }}
                            >
                              {item.title}
                            </Typography>
                            {item.subtitle && (
                              <Typography
                                component="div"
                                noWrap
                                sx={{
                                  fontSize: 'var(--text-xs)',
                                  color: 'var(--cs-text-secondary)',
                                }}
                              >
                                {item.subtitle}
                              </Typography>
                            )}
                          </Box>
                        </Box>

                        {item.shortcut && (
                          <Box
                            component="kbd"
                            sx={{
                              px: 0.75,
                              py: 0.25,
                              borderRadius: 'var(--cs-radius-xs)',
                              border: '1px solid var(--cs-border-default)',
                              backgroundColor: 'var(--cs-surface)',
                              color: 'var(--cs-text-secondary)',
                              fontFamily: 'var(--font-mono)',
                              fontSize: 'var(--text-2xs)',
                              fontWeight: 600,
                              flexShrink: 0,
                            }}
                          >
                            {item.shortcut}
                          </Box>
                        )}
                      </Box>
                    )
                  })}
                </Box>
              ))
            )}
          </div>

          <div className="cs-omni__footer">
            <span>{footerHint}</span>
            <span className="tabular-nums">{filteredItems.length}</span>
          </div>
        </div>
      </div>
    </Portal>
  )
}
