import { act, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useBackToTopVisibility } from './useBackToTopVisibility'

let renders = 0

const Probe = () => {
  renders += 1
  const visible = useBackToTopVisibility()
  return <output data-testid="visibility">{visible ? 'visible' : 'hidden'}</output>
}

const setViewport = (height: number, scrollY: number): void => {
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: height })
  Object.defineProperty(window, 'scrollY', { configurable: true, value: scrollY })
}

const scrollTo = (scrollY: number): void => {
  Object.defineProperty(window, 'scrollY', { configurable: true, value: scrollY })
  act(() => window.dispatchEvent(new Event('scroll')))
}

const resizeTo = (height: number, scrollY: number): void => {
  setViewport(height, scrollY)
  act(() => window.dispatchEvent(new Event('resize')))
}

const settleFrame = async (): Promise<void> => {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 40))
  })
}

describe('useBackToTopVisibility', () => {
  beforeEach(() => {
    renders = 0
    setViewport(800, 0)
  })

  afterEach(() => {
    setViewport(800, 0)
  })

  it('is hidden at the top of the document', () => {
    render(<Probe />)
    expect(screen.getByTestId('visibility')).toHaveTextContent('hidden')
  })

  it('becomes visible at exactly one viewport and hides above it', async () => {
    render(<Probe />)

    scrollTo(799)
    await settleFrame()
    expect(screen.getByTestId('visibility')).toHaveTextContent('hidden')

    scrollTo(800)
    await waitFor(() => expect(screen.getByTestId('visibility')).toHaveTextContent('visible'))

    scrollTo(0)
    await waitFor(() => expect(screen.getByTestId('visibility')).toHaveTextContent('hidden'))
  })

  it('re-evaluates the threshold after a resize', async () => {
    render(<Probe />)

    scrollTo(600)
    await settleFrame()
    expect(screen.getByTestId('visibility')).toHaveTextContent('hidden')

    resizeTo(500, 600)
    await waitFor(() => expect(screen.getByTestId('visibility')).toHaveTextContent('visible'))

    resizeTo(1000, 600)
    await waitFor(() => expect(screen.getByTestId('visibility')).toHaveTextContent('hidden'))
  })

  it('removes its listeners and cancels a pending frame on unmount', async () => {
    const { unmount } = render(<Probe />)
    const remove = vi.spyOn(window, 'removeEventListener')
    const cancel = vi.spyOn(window, 'cancelAnimationFrame')

    act(() => window.dispatchEvent(new Event('scroll')))
    unmount()

    expect(remove).toHaveBeenCalledWith('scroll', expect.any(Function))
    expect(remove).toHaveBeenCalledWith('resize', expect.any(Function))
    expect(cancel).toHaveBeenCalled()
  })

  it('does not write state when the threshold boolean is unchanged', async () => {
    render(<Probe />)
    expect(renders).toBe(1)

    for (let index = 0; index < 5; index += 1) {
      act(() => window.dispatchEvent(new Event('scroll')))
    }
    await settleFrame()

    expect(renders).toBe(1)
  })
})
