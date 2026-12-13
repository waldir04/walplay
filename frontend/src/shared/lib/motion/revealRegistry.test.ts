import { describe, expect, it } from 'vitest'

import { consumeRevealKey, isRevealKeyConsumed, resetRevealRegistry } from './revealRegistry'

describe('revealRegistry', () => {
  it('records consumed keys for the page load', () => {
    resetRevealRegistry()
    expect(isRevealKeyConsumed('browse:movie:trending')).toBe(false)
    consumeRevealKey('browse:movie:trending')
    expect(isRevealKeyConsumed('browse:movie:trending')).toBe(true)
    expect(isRevealKeyConsumed('search-results')).toBe(false)
  })

  it('is idempotent and resets only through the explicit reset', () => {
    resetRevealRegistry()
    consumeRevealKey('home:recommendations')
    consumeRevealKey('home:recommendations')
    expect(isRevealKeyConsumed('home:recommendations')).toBe(true)
    resetRevealRegistry()
    expect(isRevealKeyConsumed('home:recommendations')).toBe(false)
  })
})
