import { ClearRounded } from '@mui/icons-material'
import { alpha, Box, IconButton, styled, TextField } from '@mui/material'
import Tooltip from '@mui/material/Tooltip'
import {
  type ChangeEvent,
  type MouseEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useTranslation } from 'react-i18next'

import {
  MatchCaseIcon,
  MatchWholeWordIcon,
  RegexIcon,
} from '@/ui/icons/search-icons'
import { buildRegex, compileStringMatcher } from '@/utils/search-matcher'

export type SearchState = {
  text: string
  matchCase: boolean
  matchWholeWord: boolean
  useRegularExpression: boolean
}

type SearchOptionState = Omit<SearchState, 'text'>

type SearchProps = {
  inputRef?: React.RefObject<HTMLInputElement | null>
  value?: string
  defaultValue?: string
  autoFocus?: boolean
  placeholder?: string
  matchCase?: boolean
  matchWholeWord?: boolean
  useRegularExpression?: boolean
  searchState?: Partial<SearchOptionState>
  onSearch: (match: (content: string) => boolean, state: SearchState) => void
  onClick?: (e: MouseEvent<HTMLDivElement>) => void
}

const StyledTextField = styled(TextField)(({ theme }) => ({
  '& .MuiInputBase-root': {
    backgroundColor:
      theme.palette.mode === 'light' ? '#FFFFFF' : 'rgba(255, 255, 255, 0.04)',
    paddingRight: '4px',
    borderRadius: 8,
  },
}))

const useControllableState = <T,>(options: {
  controlled: T | undefined
  defaultValue: T
}) => {
  const { controlled, defaultValue } = options
  const [uncontrolled, setUncontrolled] = useState(defaultValue)
  const isControlled = controlled !== undefined

  const value = isControlled ? controlled : uncontrolled

  const setValue = useCallback(
    (next: T) => {
      if (!isControlled) setUncontrolled(next)
    },
    [isControlled],
  )

  return [value, setValue] as const
}

const toggleBtnSx = (active: boolean) => ({
  width: 24,
  height: 24,
  borderRadius: '6px',
  p: 0.35,
  color: active ? 'primary.main' : 'text.secondary',
  bgcolor: (theme: { palette: { primary: { main: string } } }) =>
    active ? alpha(theme.palette.primary.main, 0.14) : 'transparent',
  transition:
    'background-color 120ms cubic-bezier(0.2, 0, 0, 1), color 120ms cubic-bezier(0.2, 0, 0, 1)',
  '&:hover': {
    bgcolor: (theme: {
      palette: { mode: string; primary: { main: string } }
    }) =>
      active
        ? alpha(theme.palette.primary.main, 0.22)
        : theme.palette.mode === 'dark'
          ? 'rgba(255, 255, 255, 0.08)'
          : 'rgba(15, 23, 42, 0.06)',
  },
})

export const BaseSearchBox = ({
  inputRef,
  value,
  defaultValue,
  autoFocus,
  placeholder,
  searchState,
  matchCase: defaultMatchCase = false,
  matchWholeWord: defaultMatchWholeWord = false,
  useRegularExpression: defaultUseRegularExpression = false,
  onSearch,
  onClick,
}: SearchProps) => {
  const { t } = useTranslation()
  const onSearchRef = useRef(onSearch)
  const lastSearchStateRef = useRef<SearchState | null>({
    text: value ?? defaultValue ?? '',
    matchCase: searchState?.matchCase ?? defaultMatchCase,
    matchWholeWord: searchState?.matchWholeWord ?? defaultMatchWholeWord,
    useRegularExpression:
      searchState?.useRegularExpression ?? defaultUseRegularExpression,
  })

  const [text, setText] = useControllableState<string>({
    controlled: value,
    defaultValue: defaultValue ?? '',
  })

  const [matchCase, setMatchCase] = useControllableState<boolean>({
    controlled: searchState?.matchCase,
    defaultValue: defaultMatchCase,
  })

  const [matchWholeWord, setMatchWholeWord] = useControllableState<boolean>({
    controlled: searchState?.matchWholeWord,
    defaultValue: defaultMatchWholeWord,
  })

  const [useRegularExpression, setUseRegularExpression] =
    useControllableState<boolean>({
      controlled: searchState?.useRegularExpression,
      defaultValue: defaultUseRegularExpression,
    })

  useEffect(() => {
    onSearchRef.current = onSearch
  }, [onSearch])

  const emitSearch = useCallback((nextState: SearchState) => {
    const prevState = lastSearchStateRef.current
    const isSameState =
      !!prevState &&
      prevState.text === nextState.text &&
      prevState.matchCase === nextState.matchCase &&
      prevState.matchWholeWord === nextState.matchWholeWord &&
      prevState.useRegularExpression === nextState.useRegularExpression
    if (isSameState) return

    const compiled = compileStringMatcher(nextState.text, nextState)
    onSearchRef.current(compiled.matcher, nextState)

    lastSearchStateRef.current = nextState
  }, [])

  useEffect(() => {
    emitSearch({ text, matchCase, matchWholeWord, useRegularExpression })
  }, [emitSearch, matchCase, matchWholeWord, text, useRegularExpression])

  const effectiveErrorMessage = useMemo(() => {
    if (!useRegularExpression || !text) return ''
    const flags = matchCase ? '' : 'i'
    return buildRegex(text, flags) ? '' : t('shared.validation.invalidRegex')
  }, [matchCase, t, text, useRegularExpression])

  const handleChangeText = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const nextText = e.target?.value ?? ''
    setText(nextText)
    emitSearch({
      text: nextText,
      matchCase,
      matchWholeWord,
      useRegularExpression,
    })
  }

  const handleToggleUseRegularExpression = () => {
    const next = !useRegularExpression
    setUseRegularExpression(next)
    emitSearch({
      text,
      matchCase,
      matchWholeWord,
      useRegularExpression: next,
    })
  }

  const handleClearInput = () => {
    setText('')
    emitSearch({ text: '', matchCase, matchWholeWord, useRegularExpression })
  }

  const handleToggleMatchCase = () => {
    const next = !matchCase
    setMatchCase(next)
    emitSearch({ text, matchCase: next, matchWholeWord, useRegularExpression })
  }

  const handleToggleMatchWholeWord = () => {
    const next = !matchWholeWord
    setMatchWholeWord(next)
    emitSearch({ text, matchCase, matchWholeWord: next, useRegularExpression })
  }

  return (
    <Tooltip title={effectiveErrorMessage || ''} placement="bottom-start">
      <StyledTextField
        inputRef={inputRef}
        autoComplete="new-password"
        hiddenLabel
        fullWidth
        size="small"
        variant="outlined"
        autoFocus={autoFocus}
        spellCheck="false"
        placeholder={placeholder ?? t('shared.placeholders.filter')}
        sx={{ input: { py: 0.65, px: 1.25, fontSize: '0.875rem' } }}
        value={text}
        onClick={onClick}
        onChange={handleChangeText}
        error={!!effectiveErrorMessage}
        slotProps={{
          input: {
            sx: { pr: 0.75 },
            endAdornment: (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.35 }}>
                {!!text && (
                  <Tooltip title={t('shared.placeholders.resetInput')}>
                    <IconButton
                      size="small"
                      sx={toggleBtnSx(false)}
                      onClick={handleClearInput}
                      aria-label={t('shared.placeholders.resetInput')}
                    >
                      <ClearRounded sx={{ fontSize: 16 }} />
                    </IconButton>
                  </Tooltip>
                )}
                <Tooltip title={t('shared.placeholders.matchCase')}>
                  <IconButton
                    size="small"
                    sx={toggleBtnSx(matchCase)}
                    aria-label={t('shared.placeholders.matchCase')}
                    aria-pressed={matchCase}
                    onClick={handleToggleMatchCase}
                  >
                    <MatchCaseIcon width={17} height={17} />
                  </IconButton>
                </Tooltip>
                <Tooltip title={t('shared.placeholders.matchWholeWord')}>
                  <IconButton
                    size="small"
                    sx={toggleBtnSx(matchWholeWord)}
                    aria-label={t('shared.placeholders.matchWholeWord')}
                    aria-pressed={matchWholeWord}
                    onClick={handleToggleMatchWholeWord}
                  >
                    <MatchWholeWordIcon width={17} height={17} />
                  </IconButton>
                </Tooltip>
                <Tooltip title={t('shared.placeholders.useRegex')}>
                  <IconButton
                    size="small"
                    sx={toggleBtnSx(useRegularExpression)}
                    aria-label={t('shared.placeholders.useRegex')}
                    aria-pressed={useRegularExpression}
                    onClick={handleToggleUseRegularExpression}
                  >
                    <RegexIcon width={17} height={17} />
                  </IconButton>
                </Tooltip>
              </Box>
            ),
          },
        }}
      />
    </Tooltip>
  )
}
