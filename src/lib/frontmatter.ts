import { parse as parseYaml } from 'yaml'

export type OkfTrustTier = 'unverified' | 'machine-confirmed' | 'human-reviewed'

export interface ParsedFrontmatter {
  data: Record<string, unknown>
  body: string
  hasFrontmatter: boolean
  trustTier: OkfTrustTier
}

export function stripFrontmatter(markdown: string): string {
  const normalized = markdown.replace(/\r\n/g, '\n')
  if (!normalized.startsWith('---\n')) return normalized
  const endIndex = normalized.indexOf('\n---\n', 4)
  if (endIndex === -1) return normalized
  return normalized.slice(endIndex + 5).replace(/^\n+/, '')
}

export function deriveOkfTrustTier(data: Record<string, unknown>): OkfTrustTier {
  const verified = data.verified
  if (!verified || typeof verified !== 'object' || Array.isArray(verified)) {
    return 'unverified'
  }
  const by = (verified as Record<string, unknown>).by
  if (typeof by !== 'string' || !by.trim()) return 'unverified'
  return by.trim().startsWith('human:') ? 'human-reviewed' : 'machine-confirmed'
}

/**
 * Parses YAML frontmatter using the standard `yaml` parser.
 * Follows OKF v0.2 interoperability rule: unknown fields are always preserved.
 */
export function parseOkfFrontmatter(markdown: string): ParsedFrontmatter {
  const normalized = markdown.replace(/\r\n/g, '\n')
  if (!normalized.startsWith('---\n')) {
    return {
      data: {},
      body: normalized,
      hasFrontmatter: false,
      trustTier: 'unverified',
    }
  }

  const endIndex = normalized.indexOf('\n---\n', 4)
  if (endIndex === -1) {
    return {
      data: {},
      body: normalized,
      hasFrontmatter: false,
      trustTier: 'unverified',
    }
  }

  const yamlText = normalized.slice(4, endIndex)
  const body = normalized.slice(endIndex + 5).replace(/^\n+/, '')

  try {
    const parsed: unknown = parseYaml(yamlText)
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const data = parsed as Record<string, unknown>
      return {
        data,
        body,
        hasFrontmatter: true,
        trustTier: deriveOkfTrustTier(data),
      }
    }
  } catch {
    // Fall back safely to empty metadata while still stripping malformed frontmatter from render output
  }

  return {
    data: {},
    body,
    hasFrontmatter: true,
    trustTier: 'unverified',
  }
}
