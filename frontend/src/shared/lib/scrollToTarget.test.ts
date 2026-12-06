import { describe, expect, it, vi } from 'vitest'

import { scrollToTarget } from './scrollToTarget'
import { installMatchMediaMock } from '@/test/matchMedia'

const makeTarget = () => {
  const target = document.createElement('div')
  const scrollIntoView = vi.fn()
  const focus = vi.fn()
  target.scrollIntoView = scrollIntoView
  target.focus = focus
  return { target, scrollIntoView, focus }
}

describe('scrollToTarget', () => {
  it('scrolls to the start and focuses the target without history mutation', () => {
    const { target, scrollIntoView, focus } = makeTarget()
    const pushState = vi.spyOn(window.history, 'pushState')
    const replaceState = vi.spyOn(window.history, 'replaceState')

    scrollToTarget(target)

    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'start', behavior: 'smooth' })
    expect(focus).toHaveBeenCalledWith({ preventScroll: true })
    expect(pushState).not.toHaveBeenCalled()
    expect(replaceState).not.toHaveBeenCalled()
    expect(window.location.hash).toBe('')
  })

  it('uses immediate scrolling under reduced motion', () => {
    installMatchMediaMock(true)
    const { target, scrollIntoView } = makeTarget()

    scrollToTarget(target)

    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'start', behavior: 'auto' })
  })

  it('can scroll without moving focus', () => {
    const { target, focus } = makeTarget()
    scrollToTarget(target, { focus: false })
    expect(focus).not.toHaveBeenCalled()
  })

  it('tolerates a missing target', () => {
    expect(() => scrollToTarget(null)).not.toThrow()
    expect(() => scrollToTarget(undefined)).not.toThrow()
  })
})
