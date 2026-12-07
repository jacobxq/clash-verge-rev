import { Box } from '@mui/material'
import type { KeyboardEvent, ReactNode } from 'react'

export interface ConsoleTabOption<T extends string> {
  value: T
  label: ReactNode
  icon?: ReactNode
  count?: number
  disabled?: boolean
  title?: string
}

interface ConsoleTabsProps<T extends string> {
  options: readonly ConsoleTabOption<T>[]
  value: T
  onChange: (nextValue: T) => void
  variant?: 'segmented' | 'underline'
  size?: 'xs' | 'sm' | 'md'
  fullWidth?: boolean
  disabled?: boolean
  ariaLabel?: string
}

const ITEM_METRICS: Record<
  'xs' | 'sm' | 'md',
  { padding: string; fontSize: string; minHeight: number }
> = {
  xs: { padding: '3px 8px', fontSize: 'var(--text-xs)', minHeight: 22 },
  sm: { padding: '4px 10px', fontSize: 'var(--text-sm)', minHeight: 26 },
  md: { padding: '6px 12px', fontSize: 'var(--text-md)', minHeight: 30 },
}

/**
 * Accessible segmented or underline tab switcher with Left/Right keyboard navigation.
 */
export const ConsoleTabs = <T extends string>({
  options,
  value,
  onChange,
  variant = 'segmented',
  size = 'sm',
  fullWidth = false,
  disabled = false,
  ariaLabel,
}: ConsoleTabsProps<T>) => {
  const metrics = ITEM_METRICS[size]
  const isUnderline = variant === 'underline'

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    currentIndex: number,
  ) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()

    const step = event.key === 'ArrowRight' ? 1 : -1
    const total = options.length
    for (let offset = 1; offset <= total; offset += 1) {
      const nextIndex = (currentIndex + step * offset + total) % total
      const candidate = options[nextIndex]
      if (candidate && !candidate.disabled && !disabled) {
        onChange(candidate.value)
        return
      }
    }
  }

  const rootClasses = ['cs-tabs']
  if (isUnderline) rootClasses.push('cs-tabs--underline')
  if (fullWidth) rootClasses.push('cs-tabs--full')

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={rootClasses.join(' ')}
    >
      {options.map((option, index) => {
        const isActive = option.value === value
        const isDisabled = disabled || Boolean(option.disabled)
        const itemClasses = ['cs-tabs__item']
        if (isActive) itemClasses.push('cs-tabs__item--active')
        if (fullWidth) itemClasses.push('cs-tabs__item--full')
        if (isUnderline) itemClasses.push('cs-tabs__item--underline')

        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={isActive}
            disabled={isDisabled}
            title={option.title}
            className={itemClasses.join(' ')}
            style={metrics}
            onClick={() => {
              if (!isDisabled && !isActive) {
                onChange(option.value)
              }
            }}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            {option.icon && (
              <Box
                component="span"
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  lineHeight: 0,
                }}
              >
                {option.icon}
              </Box>
            )}
            <span>{option.label}</span>
            {option.count !== undefined && (
              <Box
                component="span"
                className="tabular-nums"
                sx={{
                  px: '5px',
                  py: '1px',
                  borderRadius: 'var(--cs-radius-pill)',
                  fontSize: 'var(--text-2xs)',
                  fontWeight: 700,
                  bgcolor: isActive
                    ? 'var(--cs-accent-soft)'
                    : 'var(--status-neutral-bg)',
                  color: isActive ? 'var(--cs-accent)' : 'var(--cs-text-muted)',
                }}
              >
                {option.count}
              </Box>
            )}
          </button>
        )
      })}
    </div>
  )
}
