import { describe, expect, it } from 'vitest'

import { buildPersonProfileUrl } from './personProfile'

describe('buildPersonProfileUrl', () => {
  it('derives the TMDB person profile from a valid identifier', () => {
    expect(buildPersonProfileUrl(819)).toBe('https://www.themoviedb.org/person/819')
  })

  it.each([
    undefined,
    0,
    -1,
    1.5,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.MAX_SAFE_INTEGER + 1,
  ])('returns undefined for the unavailable identifier %s', (personId) => {
    expect(buildPersonProfileUrl(personId)).toBeUndefined()
  })
})
