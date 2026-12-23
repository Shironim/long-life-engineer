import assert from 'node:assert/strict'
import test from 'node:test'
import {
  deriveOkfTrustTier,
  parseOkfFrontmatter,
  stripFrontmatter,
} from '../src/lib/frontmatter.ts'

test('stripFrontmatter removes YAML block cleanly without touching markdown body', () => {
  const input = `---
type: Learning Lesson
title: Big-O
tags: [algorithm]
---

# Big-O

Body paragraph.
`
  const stripped = stripFrontmatter(input)
  assert.equal(stripped.startsWith('# Big-O'), true)
  assert.equal(stripped.includes('type: Learning Lesson'), false)
  assert.equal(stripped.includes('Body paragraph.'), true)
})

test('parseOkfFrontmatter preserves unknown fields and derives OKF v0.2 trust tier', () => {
  const input = `---
type: Glossary Term
title: Idempotency
x-custom-tool:
  version: 2
verified:
  by: human:shironim
  at: "2026-12-23T00:00:00Z"
---

# Idempotency
`
  const parsed = parseOkfFrontmatter(input)
  assert.equal(parsed.hasFrontmatter, true)
  assert.equal(parsed.trustTier, 'human-reviewed')
  assert.deepEqual(parsed.data['x-custom-tool'], { version: 2 })
  assert.equal(
    deriveOkfTrustTier({ verified: { by: 'agent/v1', at: '2026-12-23' } }),
    'machine-confirmed',
  )
  assert.equal(deriveOkfTrustTier({}), 'unverified')
})
