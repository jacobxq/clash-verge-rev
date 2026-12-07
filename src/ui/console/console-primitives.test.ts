import { describe, expect, it, vi } from 'vitest'

import { rankOmniItems, type OmniItem } from './console-omni-model'
import {
  getUiShellMode,
  setUiShellMode,
  toggleUiShellMode,
  UI_SHELL_MODE_KEY,
} from './ui-shell-mode'

const noop = () => {}

const SAMPLE_ITEMS: OmniItem[] = [
  {
    id: 'nav-proxies',
    group: 'Navigation',
    title: 'Proxies Studio',
    subtitle: 'Switch nodes and measure latency',
    keywords: ['代理', '节点', 'delay'],
    onSelect: noop,
  },
  {
    id: 'setting-dns',
    group: 'Settings',
    title: 'DNS Overwrite Settings',
    subtitle: 'Configure fake-ip and nameservers',
    keywords: ['dns', '域名解析'],
    onSelect: noop,
  },
  {
    id: 'action-global',
    group: 'Actions',
    title: 'Switch to Global Mode',
    keywords: ['proxies', '全局'],
    onSelect: noop,
  },
]

describe('rankOmniItems', () => {
  it('returns all items when query is empty or whitespace', () => {
    expect(rankOmniItems(SAMPLE_ITEMS, '   ')).toEqual(SAMPLE_ITEMS)
  })

  it('ranks title prefix matches ahead of keyword-only matches', () => {
    const matches = rankOmniItems(SAMPLE_ITEMS, 'proxies')
    expect(matches.map((item) => item.id)).toEqual([
      'nav-proxies',
      'action-global',
    ])
  })

  it('matches bilingual multi-token queries across keywords and subtitles', () => {
    const matches = rankOmniItems(SAMPLE_ITEMS, '域名解析 fake-ip')
    expect(matches.map((item) => item.id)).toEqual(['setting-dns'])
  })

  it('returns empty array when any token fails to match', () => {
    expect(rankOmniItems(SAMPLE_ITEMS, 'dns nonexistent')).toEqual([])
  })
})

describe('ui-shell-mode', () => {
  it('defaults to console and toggles cleanly between console and legacy', () => {
    const storage = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
    })

    expect(getUiShellMode()).toBe('console')
    expect(toggleUiShellMode()).toBe('legacy')
    expect(storage.get(UI_SHELL_MODE_KEY)).toBe('legacy')
    expect(getUiShellMode()).toBe('legacy')

    setUiShellMode('console')
    expect(getUiShellMode()).toBe('console')

    vi.unstubAllGlobals()
  })
})
