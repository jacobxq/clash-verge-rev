import { describe, expect, it } from 'vitest'

import { filterCommandItems, type CommandItem } from './command-palette-model'

const noop = () => {}

const SAMPLE_ITEMS: CommandItem[] = [
  {
    id: 'nav-proxies',
    group: 'Navigation',
    title: 'Proxies Workbench',
    subtitle: 'Switch nodes and measure latency',
    keywords: ['代理', '节点', 'delay'],
    onSelect: noop,
  },
  {
    id: 'action-dns',
    group: 'Settings',
    title: 'DNS Overwrite Settings',
    subtitle: 'Configure fake-ip and nameservers',
    keywords: ['dns', '域名解析'],
    onSelect: noop,
  },
  {
    id: 'action-proxy-mode',
    group: 'Control',
    title: 'Switch to Global Mode',
    keywords: ['proxies', '全局'],
    onSelect: noop,
  },
]

describe('filterCommandItems', () => {
  it('returns all items when query is empty or whitespace', () => {
    expect(filterCommandItems(SAMPLE_ITEMS, '   ')).toEqual(SAMPLE_ITEMS)
  })

  it('ranks title prefix matches ahead of keyword-only matches across tokens', () => {
    const matches = filterCommandItems(SAMPLE_ITEMS, 'proxies')
    expect(matches.map((item) => item.id)).toEqual([
      'nav-proxies',
      'action-proxy-mode',
    ])
  })

  it('matches bilingual multi-token queries across keywords and subtitles', () => {
    const matches = filterCommandItems(SAMPLE_ITEMS, '域名解析 fake-ip')
    expect(matches.map((item) => item.id)).toEqual(['action-dns'])
  })

  it('returns empty array when any token fails to match', () => {
    expect(filterCommandItems(SAMPLE_ITEMS, 'dns nonexistent')).toEqual([])
  })
})
