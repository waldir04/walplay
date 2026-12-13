import { describe, expect, it } from 'vitest'

import {
  mapMovieCredits,
  mapTvCredits,
} from './tmdb.detail.mapper.js'
import {
  invalidPersonIdCredits,
  largeMovieCredits,
  movieCredits,
  tvAggregateCredits,
} from '../../test/fixtures/tmdb/detail.js'

const artwork = {
  profile: (path: string | null | undefined) =>
    typeof path === 'string' && path.trim() !== ''
      ? { url: `https://image.example.test/w185${path}` }
      : undefined,
}

describe('movie credits mapping', () => {
  it('preserves provider order and bounds the cast preview', () => {
    const credits = mapMovieCredits(movieCredits(), artwork)
    expect(credits.cast.map((credit) => credit.name)).toEqual([
      'Edward Norton',
      'Brad Pitt',
      'Helena Bonham Carter',
    ])
    expect(credits.cast[0]).toEqual({
      name: 'Edward Norton',
      character: 'The Narrator',
      profile: { url: 'https://image.example.test/w185/n.jpg' },
      personId: 1,
    })
    expect(credits.cast[2]).not.toHaveProperty('character')
  })

  it('maps only supported crew jobs and bounds the preview', () => {
    const credits = mapMovieCredits(movieCredits(), artwork)
    expect(credits.crew).toEqual([
      {
        name: 'David Fincher',
        role: 'director',
        profile: { url: 'https://image.example.test/w185/f.jpg' },
        personId: 4,
      },
      { name: 'Jim Uhls', role: 'writer', personId: 5 },
    ])
  })

  it('drops unnamed credits and deduplicates person plus role', () => {
    const credits = mapMovieCredits(
      {
        cast: [{ id: 1, name: '', character: 'Nobody' }, { id: 2, name: 'Real', character: null }],
        crew: [
          { id: 3, name: 'Same', job: 'Director' },
          { id: 3, name: 'Same', job: 'Director' },
          { id: 3, name: 'Same', job: 'Writer' },
        ],
      },
      artwork
    )
    expect(credits.cast).toEqual([{ name: 'Real', personId: 2 }])
    expect(credits.crew).toEqual([
      { name: 'Same', role: 'director', personId: 3 },
      { name: 'Same', role: 'writer', personId: 3 },
    ])
  })

  it('bounds a large provider list to ten cast and six crew', () => {
    const credits = mapMovieCredits(largeMovieCredits(), artwork)
    expect(credits.cast).toHaveLength(10)
    expect(credits.crew).toHaveLength(6)
    expect(credits.cast[0]?.name).toBe('Performer 1')
    expect(credits.cast[9]?.name).toBe('Performer 10')
  })

  it('never exposes internal ordering fields', () => {
    const credits = mapMovieCredits(movieCredits(), artwork)
    expect(JSON.stringify(credits)).not.toContain('billingOrder')
    expect(JSON.stringify(credits)).not.toContain('department')
  })
})

describe('tv aggregate credits mapping', () => {
  it('uses the first usable role character', () => {
    const credits = mapTvCredits(tvAggregateCredits(), artwork)
    expect(credits.cast[0]).toEqual({
      name: 'Louis Hofmann',
      character: 'Jonas Kahnwald',
      profile: { url: 'https://image.example.test/w185/lh.jpg' },
      personId: 7,
    })
    expect(credits.cast[1]).not.toHaveProperty('character')
  })

  it('maps jobs per member with person-plus-role deduplication', () => {
    const credits = mapTvCredits(tvAggregateCredits(), artwork)
    expect(credits.crew).toEqual([
      {
        name: 'Baran bo Odar',
        role: 'director',
        profile: { url: 'https://image.example.test/w185/b.jpg' },
        personId: 9,
      },
      {
        name: 'Baran bo Odar',
        role: 'writer',
        profile: { url: 'https://image.example.test/w185/b.jpg' },
        personId: 9,
      },
      { name: 'Jantje Friese', role: 'creator', personId: 10 },
    ])
  })
})

describe('credit person identifiers', () => {
  it('carries a positive safe integer provider id as personId', () => {
    const credits = mapMovieCredits(
      {
        cast: [{ id: 819, name: 'Person', character: null }],
        crew: [],
      },
      artwork
    )
    expect(credits.cast[0]?.personId).toBe(819)
  })

  it.each([0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, Number.MAX_SAFE_INTEGER + 1])(
    'omits an unavailable person id of %s',
    (id) => {
      const credits = mapMovieCredits(
        {
          cast: [{ id, name: 'Person', character: null }],
          crew: [{ id, name: 'Crew Person', job: 'Director' }],
        },
        artwork
      )
      expect(credits.cast[0]).toEqual({ name: 'Person' })
      expect(credits.cast[0]).not.toHaveProperty('personId')
      expect(credits.crew[0]).not.toHaveProperty('personId')
    }
  )

  it('omits every unavailable identifier from a provider credit fixture', () => {
    const credits = mapMovieCredits(invalidPersonIdCredits(), artwork)
    expect(credits.cast.map((credit) => credit.name)).toEqual([
      'Zero Identifier',
      'Negative Identifier',
      'Fractional Identifier',
      'Valid Identifier',
    ])
    expect(credits.cast[0]).not.toHaveProperty('personId')
    expect(credits.cast[1]).not.toHaveProperty('personId')
    expect(credits.cast[2]).not.toHaveProperty('personId')
    expect(credits.cast[3]?.personId).toBe(819)
    expect(credits.crew[0]).not.toHaveProperty('personId')
  })

  it('keeps tv aggregate crew identifiers per job without adding fields', () => {
    const credits = mapTvCredits(tvAggregateCredits(), artwork)
    expect(credits.crew[0]?.personId).toBe(9)
    expect(credits.crew[2]?.personId).toBe(10)
    expect(JSON.stringify(credits)).not.toContain('profile_path')
    expect(JSON.stringify(credits)).not.toContain('jobs')
  })
})
