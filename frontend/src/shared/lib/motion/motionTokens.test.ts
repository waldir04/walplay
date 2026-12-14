import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

import {
  MAX_STAGGER_ITEMS,
  MAX_STAGGER_SPREAD_MS,
  MOTION_TOKEN_NAMES,
  getMotionLimits,
  readMotionEasing,
  readMotionNumber,
  readMotionTimeSeconds,
  resetMotionTokenCache,
} from './motionTokens'

const styles = readFileSync(join(process.cwd(), 'src', 'app', 'styles', 'index.css'), 'utf8')

describe('motionTokens', () => {
  it('lists every required and recipe token', () => {
    expect(MOTION_TOKEN_NAMES).toEqual(
      expect.arrayContaining([
        '--motion-fast',
        '--motion-enter',
        '--motion-reveal',
        '--motion-stagger-step',
        '--motion-ease-standard',
        '--motion-hover-lift',
        '--motion-overlay-offset',
        '--motion-reveal-offset',
        '--motion-reveal-scale',
        '--motion-image-zoom',
        '--motion-press-scale',
        '--motion-icon-pop',
        '--motion-stagger-max-items',
        '--motion-stagger-spread',
      ])
    )
  })

  it('parses milliseconds into seconds', () => {
    resetMotionTokenCache()
    expect(readMotionTimeSeconds('--motion-fast')).toBeCloseTo(0.15)
    expect(readMotionTimeSeconds('--motion-enter')).toBeCloseTo(0.16)
    expect(readMotionTimeSeconds('--motion-reveal')).toBeCloseTo(0.36)
    expect(readMotionTimeSeconds('--motion-stagger-step')).toBeCloseTo(0.03)
    expect(readMotionTimeSeconds('--motion-stagger-spread')).toBeCloseTo(0.15)
  })

  it('parses lengths, scales, and counts without NaN', () => {
    resetMotionTokenCache()
    expect(readMotionNumber('--motion-hover-lift')).toBe(2)
    expect(readMotionNumber('--motion-overlay-offset')).toBe(8)
    expect(readMotionNumber('--motion-reveal-offset')).toBe(16)
    expect(readMotionNumber('--motion-reveal-scale')).toBeCloseTo(0.99)
    expect(readMotionNumber('--motion-image-zoom')).toBeCloseTo(1.03)
    expect(readMotionNumber('--motion-press-scale')).toBeCloseTo(0.98)
    expect(readMotionNumber('--motion-icon-pop')).toBeCloseTo(1.08)
    expect(readMotionNumber('--motion-stagger-max-items')).toBe(6)
    for (const name of MOTION_TOKEN_NAMES) {
      if (name === '--motion-ease-standard') {
        continue
      }
      expect(Number.isNaN(readMotionNumber(name))).toBe(false)
    }
  })

  it('resolves the canonical ease-out curve', () => {
    resetMotionTokenCache()
    expect(readMotionEasing()).toBe('cubic-bezier(0.2, 0, 0, 1)')
  })

  it('exposes centralized stagger limits', () => {
    expect(getMotionLimits()).toEqual({
      maxStaggerItems: MAX_STAGGER_ITEMS,
      maxStaggerSpreadMs: MAX_STAGGER_SPREAD_MS,
    })
    expect(getMotionLimits()).toEqual({ maxStaggerItems: 6, maxStaggerSpreadMs: 180 })
  })

  it('keeps non-DOM fallbacks in parity with index.css', () => {
    resetMotionTokenCache()
    for (const name of MOTION_TOKEN_NAMES) {
      const cssValue = new RegExp(`${name}:\\s*([^;]+);`).exec(styles)?.[1]?.trim()
      expect(cssValue).toBeDefined()
    }
    expect(readMotionTimeSeconds('--motion-fast')).toBeCloseTo(
      Number.parseFloat(new RegExp(`--motion-fast:\\s*([^;]+);`).exec(styles)?.[1] ?? '0') / 1000
    )
  })
})
