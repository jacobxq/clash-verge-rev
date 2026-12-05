export function normalizeProxyDomain(raw: string): string | null {
  let domain = raw.trim().replace(/^https?:\/\//i, '')
  const slashIdx = domain.indexOf('/')
  if (slashIdx !== -1) domain = domain.slice(0, slashIdx)
  const colonIdx = domain.indexOf(':')
  if (colonIdx !== -1) domain = domain.slice(0, colonIdx)
  while (domain.startsWith('*.') || domain.startsWith('.')) {
    domain = domain.startsWith('*.') ? domain.slice(2) : domain.slice(1)
  }
  domain = domain.trim().toLowerCase()
  if (!domain || domain.includes(',') || /\s/.test(domain)) {
    return null
  }
  return domain
}

export function parseProxyDomainsInput(input: string): {
  valid: string[]
  invalid: string[]
} {
  const tokens = input
    .split(/[\s,]+/)
    .map((item) => item.trim())
    .filter(Boolean)

  const valid: string[] = []
  const invalid: string[] = []
  for (const token of tokens) {
    const normalized = normalizeProxyDomain(token)
    if (normalized) {
      if (!valid.includes(normalized)) valid.push(normalized)
    } else {
      invalid.push(token)
    }
  }
  return { valid, invalid }
}

export function formatProxyDomainRulePreview(domain: string): string {
  if (domain.endsWith('.com') && domain.length > 4) {
    const stem = domain.slice(0, -4)
    return `*.${stem}.com / .com.* / .co.*`
  }
  for (const tld of ['net', 'org'] as const) {
    const suffix = `.${tld}`
    if (domain.endsWith(suffix) && domain.length > suffix.length) {
      const stem = domain.slice(0, -suffix.length)
      return `*.${stem}${suffix} / ${suffix}.*`
    }
  }
  return `DOMAIN-SUFFIX,${domain}`
}

/** Forced-direct entries accept domains and address ranges alike, so they keep their slashes and colons. */
export function parseDirectEntriesInput(input: string): string[] {
  return [
    ...new Set(
      input
        .split(/[\s,]+/)
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  ]
}

export function formatDirectEntryRulePreview(entry: string): string {
  const address = entry.split('/')[0]
  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(address)) return `IP-CIDR,${entry},DIRECT`
  if (address.includes(':')) return `IP-CIDR6,${entry},DIRECT`
  return `DOMAIN-SUFFIX,${entry},DIRECT`
}
