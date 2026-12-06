import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import type { SavedLibraryStore } from '@/entities/saved-library'
import { toSavedSnapshot } from '@/features/toggle-saved-title'
import { movieDetail } from '@/test/fixtures/detail'
import { renderWithProviders } from '@/test/renderWithProviders'

import { SaveToListIconControl } from './SaveToListIconControl'

const snapshot = () => ({
  status: 'ready' as const,
  watchlist: [],
  favorites: [],
  counts: { watchlist: 0, favorites: 0 },
  mutationError: null,
  recoveryReason: null,
})

const getSnapshot = snapshot()

const failingStore = (): SavedLibraryStore => ({
  getSnapshot: () => getSnapshot,
  subscribe: () => () => undefined,
  add: () => ({ outcome: 'write-failed' }),
  remove: () => ({ outcome: 'write-failed' }),
  toggle: () => ({ outcome: 'write-failed' }),
  clearCollection: () => ({ outcome: 'write-failed' }),
  clearAll: () => ({ outcome: 'write-failed' }),
  resetUnreadable: () => ({ outcome: 'write-failed' }),
  reload: () => undefined,
  dispose: () => undefined,
})

describe('SaveToListIconControl', () => {
  it('announces a failure without turning the control into a text button', async () => {
    const user = userEvent.setup()
    await renderWithProviders(
      <SaveToListIconControl
        collection="watchlist"
        title="Fight Club"
        snapshot={toSavedSnapshot(movieDetail())}
        store={failingStore()}
      />
    )

    const control = screen.getByRole('button', { name: 'Add Fight Club to watchlist' })
    expect(control.className).toContain('h-11')
    expect(control.querySelector('svg')).not.toBeNull()

    await user.click(control)
    expect(
      await screen.findByText('Fight Club could not be saved on this device. Try again.')
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Add to watchlist' })).toBeNull()
  })

  it('keeps the favorites control distinct from the watchlist control', async () => {
    await renderWithProviders(
      <SaveToListIconControl
        collection="favorites"
        title="Fight Club"
        snapshot={toSavedSnapshot(movieDetail())}
        store={failingStore()}
      />
    )
    expect(screen.getByRole('button', { name: 'Add Fight Club to favorites' })).toBeInTheDocument()
  })
})
