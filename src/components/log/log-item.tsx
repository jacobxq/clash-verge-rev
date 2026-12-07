import { ContentCopyRounded } from '@mui/icons-material'
import { alpha, Box, IconButton, styled } from '@mui/material'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import type { SearchState } from '@/components/base'
import { showNotice } from '@/services/notice-service'
import { buildRegex } from '@/utils/search-matcher'

const Item = styled(Box)(({ theme: { palette, typography } }) => ({
  position: 'relative',
  padding: '8px 16px',
  lineHeight: 1.4,
  borderBottom: '1px solid var(--cs-border-subtle)',
  fontSize: '0.84rem',
  fontFamily: typography.fontFamily,
  fontVariantNumeric: 'tabular-nums',
  userSelect: 'text',
  transition: 'background-color 120ms cubic-bezier(0.2, 0, 0, 1)',
  '&:hover': {
    backgroundColor: 'var(--cs-hover)',
  },
  '& .log-copy-btn': {
    position: 'absolute',
    top: 6,
    right: 8,
    opacity: 0,
    pointerEvents: 'none',
    transition: 'opacity 120ms cubic-bezier(0.2, 0, 0, 1)',
  },
  '&:hover .log-copy-btn, &:focus-within .log-copy-btn': {
    opacity: 1,
    pointerEvents: 'auto',
  },
  '& .time': {
    color: palette.text.secondary,
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
    fontVariantNumeric: 'tabular-nums',
  },
  '& .type': {
    display: 'inline-block',
    marginLeft: 8,
    padding: '0 6px',
    textAlign: 'center',
    borderRadius: 5,
    fontSize: '0.7rem',
    lineHeight: 1.55,
    textTransform: 'uppercase',
    fontWeight: 700,
    letterSpacing: '0.03em',
  },
  '& .type[data-type="error"], & .type[data-type="err"]': {
    color: palette.error.main,
    backgroundColor: alpha(palette.error.main, 0.12),
  },
  '& .type[data-type="warning"], & .type[data-type="warn"]': {
    color: palette.warning.main,
    backgroundColor: alpha(palette.warning.main, 0.12),
  },
  '& .type[data-type="info"], & .type[data-type="inf"]': {
    color: palette.info.main,
    backgroundColor: alpha(palette.info.main, 0.12),
  },
  '& .data': {
    color: palette.text.primary,
    overflowWrap: 'anywhere',
  },
  '& .highlight': {
    backgroundColor:
      palette.mode === 'dark'
        ? 'rgba(250, 204, 21, 0.28)'
        : 'rgba(250, 204, 21, 0.5)',
    borderRadius: 3,
    padding: '0 2px',
  },
}))

interface Props {
  value: ILogItem
  searchState?: SearchState
  showCopyButton?: boolean
}

// Compiling per row multiplied by high-frequency log appends; searchState is
// React state, so identity reuse is safe until the search inputs change.
let highlightRegexCache: { state: SearchState; regex: RegExp | null } | null =
  null

const getHighlightRegex = (searchState: SearchState): RegExp | null => {
  if (highlightRegexCache?.state === searchState)
    return highlightRegexCache.regex

  const searchText = searchState.text
  let pattern: string

  if (searchState.useRegularExpression) {
    try {
      new RegExp(searchText)
      pattern = searchText
    } catch {
      pattern = searchText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    }
  } else {
    const escaped = searchText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    pattern = searchState.matchWholeWord ? `\\b${escaped}\\b` : escaped
  }

  const flags = searchState.matchCase ? 'g' : 'gi'
  const regex = buildRegex(pattern, flags)
  highlightRegexCache = { state: searchState, regex }
  return regex
}

const LogItem = ({ value, searchState, showCopyButton = false }: Props) => {
  const { t } = useTranslation()

  const handleCopy = async () => {
    const line = [value.time, `[${value.type}]`, value.payload]
      .filter(Boolean)
      .join(' ')
    try {
      await navigator.clipboard.writeText(line)
      showNotice.success('shared.feedback.notifications.common.copySuccess')
    } catch {
      showNotice.error(
        'settings.sections.externalController.messages.copyFailed',
      )
    }
  }

  const renderHighlightText = (text: string) => {
    if (!searchState?.text.trim()) return text

    const regex = getHighlightRegex(searchState)
    if (!regex) return text

    const elements: ReactNode[] = []
    let lastIndex = 0
    let match: RegExpExecArray | null

    while ((match = regex.exec(text)) !== null) {
      const start = match.index
      const matchText = match[0]

      if (matchText === '') {
        regex.lastIndex += 1
        continue
      }

      if (start > lastIndex) {
        elements.push(text.slice(lastIndex, start))
      }

      elements.push(
        <span key={`highlight-${start}`} className="highlight">
          {matchText}
        </span>,
      )

      lastIndex = start + matchText.length
    }

    if (lastIndex < text.length) {
      elements.push(text.slice(lastIndex))
    }

    return elements.length ? elements : text
  }

  return (
    <Item sx={{ pr: showCopyButton ? 5.5 : undefined }}>
      <div>
        <span className="time">{renderHighlightText(value.time || '')}</span>
        <span className="type" data-type={value.type.toLowerCase()}>
          {renderHighlightText(value.type)}
        </span>
      </div>
      <div>
        <span className="data">{renderHighlightText(value.payload)}</span>
      </div>
      {showCopyButton && (
        <IconButton
          className="log-copy-btn"
          size="small"
          aria-label={t('settings.sections.externalController.tooltips.copy')}
          title={t('settings.sections.externalController.tooltips.copy')}
          onClick={() => void handleCopy()}
        >
          <ContentCopyRounded sx={{ fontSize: 14 }} />
        </IconButton>
      )}
    </Item>
  )
}

export default LogItem
