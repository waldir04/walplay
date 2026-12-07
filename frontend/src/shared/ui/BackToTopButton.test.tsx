import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { setMatchMediaMatches } from '@/test/matchMedia'
import { renderWithProviders } from '@/test/renderWithProviders'

import { BackToTopButton } from './BackToTopButton'

const renderButton = (visible = true) =>
  renderWithProviders(
    <div>
      <h1 id="page-heading" tabIndex={-1}>
        Browse Movies
      </h1>
      <BackToTopButton
        visible={visible}
        labelKey="catalog.actions.backToTop"
        focusTargetId="page-heading"
      />
    </div>
  )

describe('BackToTopButton', () => {
  it('renders nothing when not visible', async () => {
    await renderButton(false)
    expect(screen.queryByRole('button', { name: 'Back to top' })).toBeNull()
  })

  it('scrolls to the top and moves focus to the page heading', async () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
    const user = userEvent.setup()
    await renderButton()

    await user.click(screen.getByRole('button', { name: 'Back to top' }))

    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })
    expect(document.activeElement).toBe(document.getElementById('page-heading'))
  })

  it('uses an immediate change when reduced motion is preferred', async () => {
    setMatchMediaMatches(true)
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
    const user = userEvent.setup()
    await renderButton()

    await user.click(screen.getByRole('button', { name: 'Back to top' }))

    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'auto' })
  })
})
