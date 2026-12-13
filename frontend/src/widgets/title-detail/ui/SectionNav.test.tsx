import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import type { DetailSectionDescriptor } from '../model/detailSections'
import { SectionNav } from './SectionNav'
import { renderWithProviders } from '@/test/renderWithProviders'

const items: readonly DetailSectionDescriptor[] = [
  { id: 'overview', labelKey: 'detail.sections.overview', order: 1, render: true },
  { id: 'videos', labelKey: 'detail.sections.videos', order: 2, render: true },
  { id: 'cast', labelKey: 'detail.sections.cast', order: 5, render: true },
]

const renderNav = (onActivate = vi.fn(), activeId: 'overview' | 'videos' | 'cast' = 'overview') =>
  renderWithProviders(
    <div>
      <SectionNav items={items} activeId={activeId} onActivate={onActivate} />
      <div id="overview" tabIndex={-1} />
      <div id="videos" tabIndex={-1} />
      <div id="cast" tabIndex={-1} />
    </div>
  )

describe('SectionNav', () => {
  it('renders nothing with fewer than two sections', async () => {
    const { container } = await renderWithProviders(
      <SectionNav items={[items[0]!]} activeId="overview" onActivate={vi.fn()} />
    )
    expect(container).toBeEmptyDOMElement()
  })

  it('renders one labelled landmark with registry-derived items and one current item', async () => {
    await renderNav(vi.fn(), 'videos')
    const nav = screen.getByRole('navigation', { name: 'Sections on this page' })
    expect(nav).toBeInTheDocument()
    expect(screen.getAllByRole('link')).toHaveLength(3)
    expect(screen.getByRole('link', { name: 'Videos' })).toHaveAttribute('aria-current', 'location')
    expect(screen.getByRole('link', { name: 'Overview' })).not.toHaveAttribute('aria-current')
  })

  it('uses a horizontally scrollable list and 44px targets without menus', async () => {
    await renderNav()
    const list = screen.getByRole('list')
    expect(list.className).toContain('overflow-x-auto')
    for (const link of screen.getAllByRole('link')) {
      expect(link.className).toContain('min-h-11')
      expect(link.className).toContain('focus-visible:outline-2')
      expect(link.className).toContain('--motion-press-scale')
      expect(link.className).toContain('motion-reduce:transform-none')
      expect(link).not.toHaveAttribute('title')
    }
    expect(screen.queryByRole('menu')).toBeNull()
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('activates a section without history mutation and moves focus to the target', async () => {
    const onActivate = vi.fn()
    const scrollIntoView = vi.fn()
    HTMLElement.prototype.scrollIntoView = scrollIntoView
    const historyLength = window.history.length
    await renderNav(onActivate)

    await userEvent.click(screen.getByRole('link', { name: 'Videos' }))

    expect(onActivate).toHaveBeenCalledWith('videos')
    expect(document.activeElement).toBe(document.getElementById('videos'))
    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'start', behavior: 'smooth' })
    expect(window.location.hash).toBe('')
    expect(window.history.length).toBe(historyLength)
  })

  it('tolerates a navigation item whose target is missing', async () => {
    await renderWithProviders(
      <SectionNav
        items={[
          items[0]!,
          { id: 'collection', labelKey: 'detail.sections.collection', order: 7, render: true },
        ]}
        activeId="overview"
        onActivate={vi.fn()}
      />
    )

    await expect(
      userEvent.click(screen.getByRole('link', { name: 'Collection' }))
    ).resolves.toBeUndefined()
  })
})
