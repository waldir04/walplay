import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

const stylesPath = join(process.cwd(), 'src', 'app', 'styles', 'index.css')
const styles = readFileSync(stylesPath, 'utf8')

const token = (name: string): string | undefined =>
  new RegExp(`--color-${name}:\\s*([^;]+);`).exec(styles)?.[1]?.trim()

const motionToken = (name: string): string | undefined =>
  new RegExp(`--motion-${name}:\\s*([^;]+);`).exec(styles)?.[1]?.trim()

const motionMs = (name: string): number => {
  const raw = motionToken(name)
  if (raw === undefined) {
    throw new Error(`missing --motion-${name}`)
  }
  return Number.parseFloat(raw.replace('ms', ''))
}

const motionNumber = (name: string): number => {
  const raw = motionToken(name)
  if (raw === undefined) {
    throw new Error(`missing --motion-${name}`)
  }
  return Number.parseFloat(raw)
}

describe('design tokens', () => {
  it.each([
    ['canvas', '#0b1215'],
    ['surface', '#131d22'],
    ['surface-raised', '#152026'],
    ['surface-subtle', '#152026'],
    ['border', '#23323a'],
    ['border-strong', '#5b6b73'],
    ['text', '#f3f4f6'],
    ['text-muted', '#8b9ba3'],
    ['text-inverse', '#0b1215'],
    ['primary', '#34d399'],
    ['primary-strong', '#10b981'],
    ['success', '#34d399'],
    ['warning', '#fbbf24'],
    ['danger', '#f87171'],
    ['focus', '#34d399'],
    ['tag-border', '#2a3b44'],
    ['tag-text', '#9ca3af'],
  ])('defines %s with the canonical value', (name, value) => {
    expect(token(name)?.toLowerCase()).toBe(value)
  })

  it('never uses pure black as the canvas', () => {
    expect(token('canvas')?.toLowerCase()).not.toBe('#000000')
    expect(token('canvas')?.toLowerCase()).not.toBe('#000')
  })

  it('defines the shared radii and spacing scale', () => {
    expect(styles).toContain('--radius-card: 1rem')
    expect(styles).toContain('--radius-control: 0.5rem')
    expect(styles).toContain('--spacing-page: 1rem')
    expect(styles).toContain('--spacing-page-sm: 1.5rem')
    expect(styles).toContain('--spacing-section: 1.5rem')
  })

  it('self-hosts Inter and respects reduced motion', () => {
    expect(styles).toContain("@import '@fontsource-variable/inter'")
    expect(styles).toContain('prefers-reduced-motion: reduce')
    expect(styles).toContain('tabular-nums')
  })
})

describe('motion tokens', () => {
  it('defines the required and recipe tokens with canonical values', () => {
    expect(motionToken('fast')).toBe('150ms')
    expect(motionToken('enter')).toBe('160ms')
    expect(motionToken('reveal')).toBe('360ms')
    expect(motionToken('stagger-step')).toBe('30ms')
    expect(motionToken('ease-standard')).toBe('cubic-bezier(0.2, 0, 0, 1)')
    expect(motionToken('hover-lift')).toBe('2px')
    expect(motionToken('overlay-offset')).toBe('8px')
    expect(motionToken('reveal-offset')).toBe('16px')
    expect(motionToken('reveal-scale')).toBe('0.99')
    expect(motionToken('image-zoom')).toBe('1.03')
    expect(motionToken('press-scale')).toBe('0.98')
    expect(motionToken('icon-pop')).toBe('1.08')
    expect(motionToken('stagger-max-items')).toBe('6')
    expect(motionToken('stagger-spread')).toBe('150ms')
  })

  it('keeps every value inside the permitted constitutional range', () => {
    const between = (value: number, min: number, max: number): void => {
      expect(value).toBeGreaterThanOrEqual(min)
      expect(value).toBeLessThanOrEqual(max)
    }

    between(motionMs('fast'), 100, 200)
    between(motionMs('enter'), 120, 200)
    between(motionMs('reveal'), 250, 450)
    between(motionMs('stagger-step'), 20, 50)
    expect(motionMs('stagger-spread')).toBeLessThanOrEqual(180)
    expect(motionNumber('stagger-max-items')).toBeLessThanOrEqual(6)
    between(motionNumber('hover-lift'), 1, 4)
    between(motionNumber('overlay-offset'), 4, 12)
    between(motionNumber('reveal-offset'), 8, 24)
    between(motionNumber('reveal-scale'), 0.98, 1)
    between(motionNumber('image-zoom'), 1.01, 1.05)
    between(motionNumber('press-scale'), 0.96, 0.99)
    between(motionNumber('icon-pop'), 1.04, 1.12)
  })

  it('uses an ease-out family standard curve without bounce', () => {
    const easing = motionToken('ease-standard')
    expect(easing).toContain('cubic-bezier')
    expect(easing).not.toMatch(/bounce|elastic/i)
    const values = easing?.match(/-?\d*\.?\d+/g)?.map(Number) ?? []
    const [, y1, , y2] = values
    expect(y1).toBeGreaterThanOrEqual(0)
    expect(y1).toBeLessThanOrEqual(0.4)
    expect(y2).toBeGreaterThanOrEqual(0.6)
    expect(y2).toBeLessThanOrEqual(1.2)
  })

  it('hides reveal content only through the armed state', () => {
    expect(styles).toContain("[data-reveal='armed']")
    const hiddenRules = styles.match(/[^{}]*data-reveal[^{}]*\{[^}]*opacity:\s*0;[^}]*\}/g) ?? []
    for (const rule of hiddenRules) {
      expect(rule.split('{')[0]).toContain("[data-reveal='armed']")
    }
    expect(styles).not.toMatch(/\[data-reveal=['"]idle['"]\][^{]*\{[^}]*opacity:\s*0/)
  })

  it('disables animation and transitions under reduced motion and keeps a stable gutter', () => {
    expect(styles).toContain('scrollbar-gutter: stable')
    const reduced = styles.slice(styles.indexOf('@media (prefers-reduced-motion: reduce)'))
    expect(reduced).toContain('animation: none')
    expect(reduced).toContain('transition: none')
  })
})
