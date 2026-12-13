import { act, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { DetailSectionId } from './detailSections'
import { useSectionNavigation } from './useSectionNavigation'
import { renderWithProviders } from '@/test/renderWithProviders'
import { setMatchMediaMatches } from '@/test/matchMedia'

type ResizeCallback = (entries: ResizeObserverEntry[]) => void

class TestResizeObserver {
  static instances: TestResizeObserver[] = []
  private readonly callback: ResizeCallback

  constructor(callback: ResizeCallback) {
    this.callback = callback
    TestResizeObserver.instances.push(this)
  }

  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}

  trigger(): void {
    this.callback([])
  }
}

let renderCount = 0
let restoreGetComputedStyle: (() => void) | null = null

const Harness = ({ ids }: { readonly ids: readonly DetailSectionId[] }) => {
  const navigation = useSectionNavigation({ ids })
  renderCount += 1
  return (
    <div>
      <div ref={navigation.navRef} data-testid="nav" />
      <p data-testid="active">{navigation.activeId}</p>
      <p data-testid="height">{navigation.navHeight}</p>
      <button type="button" onClick={() => navigation.setActiveId(ids[1] ?? 'overview')}>
        activate second
      </button>
      {ids.map((id) => (
        <button key={`activate-${id}`} type="button" onClick={() => navigation.setActiveId(id)}>
          activate {id}
        </button>
      ))}
      {ids.map((id) => (
        <div key={id} id={id} />
      ))}
    </div>
  )
}

const setRect = (element: HTMLElement, top: number, height = 10): void => {
  element.getBoundingClientRect = () =>
    ({
      top,
      height,
      width: 100,
      left: 0,
      right: 100,
      bottom: top + height,
      x: 0,
      y: top,
      toJSON: () => ({}),
    }) as DOMRect
}

const setTop = (element: HTMLElement, top: number): void => setRect(element, top)

const stubDocumentHeight = (height = 5000): void => {
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: 768 })
  Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 })
  Object.defineProperty(document.documentElement, 'scrollHeight', {
    configurable: true,
    value: height,
  })
}

const ids: readonly DetailSectionId[] = ['overview', 'videos', 'cast']

afterEach(() => {
  TestResizeObserver.instances = []
  renderCount = 0
  vi.unstubAllGlobals()
  restoreGetComputedStyle?.()
  restoreGetComputedStyle = null
})

describe('useSectionNavigation', () => {
  it('selects the last section whose top crossed the measured navigation bottom', async () => {
    vi.stubGlobal('ResizeObserver', TestResizeObserver)
    await renderWithProviders(<Harness ids={ids} />)

    stubDocumentHeight()
    setRect(screen.getByTestId('nav'), 0, 100)
    act(() => TestResizeObserver.instances[0]?.trigger())
    setTop(document.getElementById('overview') as HTMLElement, -500)
    setTop(document.getElementById('videos') as HTMLElement, 80)
    setTop(document.getElementById('cast') as HTMLElement, 300)

    act(() => window.dispatchEvent(new Event('scroll')))

    await waitFor(() => expect(screen.getByTestId('active').textContent).toBe('videos'))
  })

  it('clamps the active item to the last rendered section at the document end', async () => {
    stubDocumentHeight(1000)
    await renderWithProviders(<Harness ids={ids} />)
    setTop(document.getElementById('overview') as HTMLElement, 10)
    setTop(document.getElementById('videos') as HTMLElement, 20)
    setTop(document.getElementById('cast') as HTMLElement, 30)

    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 100 })
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 900 })

    act(() => window.dispatchEvent(new Event('scroll')))

    await waitFor(() => expect(screen.getByTestId('active').textContent).toBe('cast'))
  })

  it('writes state only when the active id changes', async () => {
    stubDocumentHeight()
    await renderWithProviders(<Harness ids={ids} />)
    setTop(document.getElementById('overview') as HTMLElement, -500)
    setTop(document.getElementById('videos') as HTMLElement, 0)
    setTop(document.getElementById('cast') as HTMLElement, 400)

    act(() => window.dispatchEvent(new Event('scroll')))
    await waitFor(() => expect(screen.getByTestId('active').textContent).toBe('videos'))
    const afterChange = renderCount

    act(() => window.dispatchEvent(new Event('scroll')))
    act(() => window.dispatchEvent(new Event('scroll')))

    expect(renderCount).toBe(afterChange)
  })

  it('supports immediate activation and removes listeners on unmount', async () => {
    stubDocumentHeight()
    const removeEventListener = vi.spyOn(window, 'removeEventListener')
    const { unmount } = await renderWithProviders(<Harness ids={ids} />)

    act(() => screen.getByRole('button', { name: 'activate second' }).click())
    expect(screen.getByTestId('active').textContent).toBe('videos')

    unmount()
    expect(removeEventListener).toHaveBeenCalledWith('scroll', expect.any(Function))
    expect(removeEventListener).toHaveBeenCalledWith('resize', expect.any(Function))
  })

  it('keeps the activated target while an activation scroll passes intermediate sections', async () => {
    vi.stubGlobal('ResizeObserver', TestResizeObserver)
    await renderWithProviders(<Harness ids={ids} />)
    stubDocumentHeight()
    setRect(screen.getByTestId('nav'), 0, 100)
    act(() => TestResizeObserver.instances[0]?.trigger())
    setTop(document.getElementById('overview') as HTMLElement, -500)
    setTop(document.getElementById('videos') as HTMLElement, 80)
    setTop(document.getElementById('cast') as HTMLElement, 300)

    act(() => screen.getByRole('button', { name: 'activate cast' }).click())
    expect(screen.getByTestId('active').textContent).toBe('cast')

    setTop(document.getElementById('videos') as HTMLElement, 80)
    act(() => window.dispatchEvent(new Event('scroll')))
    await new Promise((resolve) => setTimeout(resolve, 30))
    expect(screen.getByTestId('active').textContent).toBe('cast')

    act(() => window.dispatchEvent(new Event('scrollend')))
    await waitFor(() => expect(screen.getByTestId('active').textContent).toBe('videos'))
  })

  it('settles on a bounded no-scroll window when scrollend is unavailable', async () => {
    vi.stubGlobal('ResizeObserver', TestResizeObserver)
    await renderWithProviders(<Harness ids={ids} />)
    stubDocumentHeight()
    setRect(screen.getByTestId('nav'), 0, 100)
    act(() => TestResizeObserver.instances[0]?.trigger())
    setTop(document.getElementById('overview') as HTMLElement, -500)
    setTop(document.getElementById('videos') as HTMLElement, 80)
    setTop(document.getElementById('cast') as HTMLElement, 300)

    act(() => screen.getByRole('button', { name: 'activate cast' }).click())
    act(() => window.dispatchEvent(new Event('scroll')))

    await waitFor(() => expect(screen.getByTestId('active').textContent).toBe('videos'), {
      timeout: 1000,
    })
  })

  it.each(['wheel', 'touchstart', 'keydown'])(
    'cancels the pending lock on manual %s input',
    async (eventName) => {
      vi.stubGlobal('ResizeObserver', TestResizeObserver)
      await renderWithProviders(<Harness ids={ids} />)
      stubDocumentHeight()
      setRect(screen.getByTestId('nav'), 0, 100)
      act(() => TestResizeObserver.instances[0]?.trigger())
      setTop(document.getElementById('overview') as HTMLElement, -500)
      setTop(document.getElementById('videos') as HTMLElement, 80)
      setTop(document.getElementById('cast') as HTMLElement, 300)
      act(() => screen.getByRole('button', { name: 'activate cast' }).click())

      if (eventName === 'keydown') {
        act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown' })))
      } else {
        act(() => window.dispatchEvent(new Event(eventName)))
      }
      act(() => window.dispatchEvent(new Event('scroll')))

      await waitFor(() => expect(screen.getByTestId('active').textContent).toBe('videos'))
    }
  )

  it('recovers when the pending section disappears', async () => {
    vi.stubGlobal('ResizeObserver', TestResizeObserver)
    const { rerender } = await renderWithProviders(<Harness ids={ids} />)
    stubDocumentHeight()
    setRect(screen.getByTestId('nav'), 0, 100)
    act(() => TestResizeObserver.instances[0]?.trigger())
    setTop(document.getElementById('overview') as HTMLElement, -500)
    setTop(document.getElementById('videos') as HTMLElement, 80)
    setTop(document.getElementById('cast') as HTMLElement, 300)

    act(() => screen.getByRole('button', { name: 'activate cast' }).click())
    expect(screen.getByTestId('active').textContent).toBe('cast')

    rerender(<Harness ids={['overview', 'videos']} />)

    await waitFor(() => expect(screen.getByTestId('active').textContent).toBe('videos'))
  })

  it('recalculates the measured navigation offset after a navigation resize', async () => {
    vi.stubGlobal('ResizeObserver', TestResizeObserver)
    await renderWithProviders(<Harness ids={ids} />)
    stubDocumentHeight()
    setRect(screen.getByTestId('nav'), 0, 10)
    act(() => TestResizeObserver.instances[0]?.trigger())
    setTop(document.getElementById('overview') as HTMLElement, -10)
    setTop(document.getElementById('videos') as HTMLElement, 60)
    setTop(document.getElementById('cast') as HTMLElement, 300)

    act(() => window.dispatchEvent(new Event('scroll')))
    await waitFor(() => expect(screen.getByTestId('active').textContent).toBe('overview'))

    setRect(screen.getByTestId('nav'), 0, 120)
    act(() => TestResizeObserver.instances[0]?.trigger())

    await waitFor(() => expect(screen.getByTestId('height').textContent).toBe('120'))
    await waitFor(() => expect(screen.getByTestId('active').textContent).toBe('videos'))
  })

  it('counts the target scroll-margin so the activated section stays current after settling', async () => {
    const getComputedStyleSpy = vi.spyOn(window, 'getComputedStyle').mockReturnValue({
      scrollMarginTop: '25px',
    } as CSSStyleDeclaration)
    restoreGetComputedStyle = () => getComputedStyleSpy.mockRestore()
    vi.stubGlobal('ResizeObserver', TestResizeObserver)
    const { unmount } = await renderWithProviders(<Harness ids={ids} />)
    stubDocumentHeight()
    setRect(screen.getByTestId('nav'), 0, 100)
    act(() => TestResizeObserver.instances[0]?.trigger())
    setTop(document.getElementById('overview') as HTMLElement, -500)
    setTop(document.getElementById('videos') as HTMLElement, 80)
    setTop(document.getElementById('cast') as HTMLElement, 124)

    act(() => window.dispatchEvent(new Event('scroll')))

    await waitFor(() => expect(screen.getByTestId('active').textContent).toBe('cast'))
    unmount()
  })

  it('activates immediately with reduced motion and confirms the observed target', async () => {
    setMatchMediaMatches(true)
    vi.stubGlobal('ResizeObserver', TestResizeObserver)
    await renderWithProviders(<Harness ids={ids} />)
    stubDocumentHeight()
    setRect(screen.getByTestId('nav'), 0, 100)
    act(() => TestResizeObserver.instances[0]?.trigger())
    setTop(document.getElementById('overview') as HTMLElement, -500)
    setTop(document.getElementById('videos') as HTMLElement, 80)
    setTop(document.getElementById('cast') as HTMLElement, 300)

    act(() => screen.getByRole('button', { name: 'activate cast' }).click())
    expect(screen.getByTestId('active').textContent).toBe('cast')
  })
})
