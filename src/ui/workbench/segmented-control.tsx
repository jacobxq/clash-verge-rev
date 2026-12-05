import { Box } from '@mui/material'
import type { KeyboardEvent, ReactNode } from 'react'

export interface SegmentedOption<T extends string> {
  value: T
  label: ReactNode
  icon?: ReactNode
  count?: number
  disabled?: boolean
  title?: string
}

interface SegmentedControlProps<T extends string> {
  options: readonly SegmentedOption<T>[]
  value: T
  onChange: (nextValue: T) => void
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
 * Accessible radio-group segmented switcher with arrow-key navigation.
 */
export const SegmentedControl = <T extends string>({
  options,
  value,
  onChange,
  size = 'sm',
  fullWidth = false,
  disabled = false,
  ariaLabel,
}: SegmentedControlProps<T>) => {
  const metrics = ITEM_METRICS[size]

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

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={fullWidth ? 'wb-segmented wb-segmented--full' : 'wb-segmented'}
    >
      {options.map((option, index) => {
        const isActive = option.value === value
        const isDisabled = disabled || Boolean(option.disabled)
        const classes = ['wb-segmented__item']
        if (isActive) classes.push('wb-segmented__item--active')
        if (fullWidth) classes.push('wb-segmented__item--full')

        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={isActive}
            disabled={isDisabled}
            title={option.title}
            className={classes.join(' ')}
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
                  borderRadius: 'var(--radius-pill)',
                  fontSize: 'var(--text-2xs)',
                  fontWeight: 700,
                  bgcolor: isActive
                    ? 'var(--primary-soft)'
                    : 'var(--status-neutral-bg)',
                  color: isActive ? 'var(--primary-main)' : 'var(--text-muted)',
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
