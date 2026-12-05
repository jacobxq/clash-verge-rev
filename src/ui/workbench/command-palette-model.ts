import type { ReactNode } from 'react'

export interface CommandItem {
  id: string
  group: string
  title: string
  subtitle?: string
  keywords?: readonly string[]
  shortcut?: string
  icon?: ReactNode
  disabled?: boolean
  onSelect: () => void
}

const scoreCommandItem = (item: CommandItem, tokens: readonly string[]) => {
  const titleLower = item.title.toLowerCase()
  const subtitleLower = (item.subtitle ?? '').toLowerCase()
  const groupLower = item.group.toLowerCase()
  const keywordsLower = (item.keywords ?? []).join(' ').toLowerCase()
  const haystack = `${titleLower} ${subtitleLower} ${groupLower} ${keywordsLower}`

  let score = 0
  for (const token of tokens) {
    if (!haystack.includes(token)) {
      return -1
    }
    if (titleLower.startsWith(token)) {
      score += 4
    } else if (titleLower.includes(token)) {
      score += 2
    } else {
      score += 1
    }
  }
  return score
}

/**
 * Filters and ranks command palette items across title, subtitle, group, and keywords.
 */
export const filterCommandItems = (
  items: readonly CommandItem[],
  query: string,
): CommandItem[] => {
  const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean)

  if (tokens.length === 0) {
    return [...items]
  }

  const scored: { item: CommandItem; score: number; index: number }[] = []
  for (let index = 0; index < items.length; index += 1) {
    const item = items[index]
    const score = scoreCommandItem(item, tokens)
    if (score >= 0) {
      scored.push({ item, score, index })
    }
  }

  scored.sort((left, right) => {
    if (right.score !== left.score) {
      return right.score - left.score
    }
    return left.index - right.index
  })

  return scored.map((entry) => entry.item)
}
