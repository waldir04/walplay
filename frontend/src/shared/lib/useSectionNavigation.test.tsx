import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { useSectionNavigation } from './useSectionNavigation'

interface HarnessProps {
  readonly ids: readonly string[]
  readonly order?: readonly string[]
  readonly resetKey?: string
}

const Harness = ({ ids, order, resetKey }: HarnessProps) => {
  const navigation = useSectionNavigation<string>({
    ids,
    fallbackId: 'a',
    ...(order === undefined ? {} : { order }),
    ...(resetKey === undefined ? {} : { resetKey }),
  })

  return (
    <div>
      <p data-testid="active">{navigation.activeId}</p>
      <button type="button" onClick={() => navigation.setActiveId('a')}>
        activate a
      </button>
      <button type="button" onClick={() => navigation.setActiveId('b')}>
        activate b
      </button>
      <button type="button" onClick={() => navigation.setActiveId('c')}>
        activate c
      </button>
    </div>
  )
}

describe('useSectionNavigation (shared)', () => {
  it('falls back to the provided id when no section is rendered', () => {
    render(<Harness ids={[]} />)
    expect(screen.getByTestId('active').textContent).toBe('a')
  })

  it('uses the canonical order to pick the nearest remaining section', async () => {
    const user = userEvent.setup()
    render(<Harness ids={['a', 'c']} order={['a', 'b', 'c']} />)

    await user.click(screen.getByRole('button', { name: 'activate b' }))

    await waitFor(() => expect(screen.getByTestId('active').textContent).toBe('c'))
  })

  it('resets to the first rendered section when the reset key changes', async () => {
    const user = userEvent.setup()
    const { rerender } = render(<Harness ids={['a', 'b', 'c']} resetKey="movies" />)

    await user.click(screen.getByRole('button', { name: 'activate c' }))
    expect(screen.getByTestId('active').textContent).toBe('c')

    rerender(<Harness ids={['a', 'b', 'c']} resetKey="tv" />)

    await waitFor(() => expect(screen.getByTestId('active').textContent).toBe('a'))
  })

  it('clamps instead of resetting when only the rendered ids change', async () => {
    const user = userEvent.setup()
    const canonicalOrder = ['a', 'b', 'c'] as const
    const { rerender } = render(
      <Harness ids={['a', 'b', 'c']} order={canonicalOrder} resetKey="movies" />
    )

    await user.click(screen.getByRole('button', { name: 'activate c' }))
    expect(screen.getByTestId('active').textContent).toBe('c')

    rerender(<Harness ids={['a', 'b']} order={canonicalOrder} resetKey="movies" />)

    await waitFor(() => expect(screen.getByTestId('active').textContent).toBe('b'))
  })
})
