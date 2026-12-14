import { createRef } from 'react'
import type { Ref } from 'react'
import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import type { CollectionId, SavedEntry, SavedLibraryStore } from '@/entities/saved-library'
import { createSavedLibraryStore } from '@/entities/saved-library'
import type { SavedStorage } from '@/entities/saved-library'
import { savedEnvelope, savedEntry, savedSnapshot, SAVED_AT } from '@/test/fixtures/saved'
import { installMatchMediaMock } from '@/test/matchMedia'
import { renderWithProviders } from '@/test/renderWithProviders'

import { SaveToListIconControl } from './SaveToListIconControl'

const emptySnapshot = () => ({
  status: 'ready' as const,
  watchlist: [],
  favorites: [],
  counts: { watchlist: 0, favorites: 0 },
  mutationError: null,
  recoveryReason: null,
})

const getSnapshot = emptySnapshot()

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

const createStorage = (initial: string | null) => {
  let value = initial
  const storage: SavedStorage = {
    getItem: () => value,
    setItem: (_key, next) => {
      value = next
    },
    removeItem: () => {
      value = null
    },
  }
  return storage
}

const createSeededStore = (
  watchlist: readonly SavedEntry[] = [],
  favorites: readonly SavedEntry[] = []
) =>
  createSavedLibraryStore({
    storage: createStorage(
      JSON.stringify(savedEnvelope({ watchlist: [...watchlist], favorites: [...favorites] }))
    ),
    now: () => SAVED_AT,
  })

const iconPath = (button: HTMLElement): string | null | undefined =>
  button.querySelector('path')?.getAttribute('d')

const renderControl = (
  options: {
    readonly collection?: CollectionId
    readonly store?: SavedLibraryStore
    readonly onAnnounce?: (message: string) => void
    readonly controlRef?: Ref<HTMLButtonElement>
    readonly onBeforeToggle?: () => void
  } = {}
) =>
  renderWithProviders(
    <SaveToListIconControl
      collection={options.collection ?? 'watchlist'}
      title="Fight Club"
      snapshot={savedSnapshot()}
      {...(options.store === undefined ? {} : { store: options.store })}
      {...(options.onAnnounce === undefined ? {} : { onAnnounce: options.onAnnounce })}
      {...(options.controlRef === undefined ? {} : { controlRef: options.controlRef })}
      {...(options.onBeforeToggle === undefined ? {} : { onBeforeToggle: options.onBeforeToggle })}
    />
  )

describe('SaveToListIconControl', () => {
  it('announces a failure without turning the control into a text button', async () => {
    const user = userEvent.setup()
    await renderControl({ store: failingStore() })

    const control = screen.getByRole('button', { name: 'Add Fight Club to watchlist' })
    expect(control.className).toContain('h-11')
    expect(control.querySelector('svg')).not.toBeNull()

    await user.click(control)
    expect(
      await screen.findByText('Fight Club could not be saved on this device. Try again.')
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Remove' })).toBeNull()
  })

  it('keeps the favorites control distinct from the watchlist control', async () => {
    await renderControl({ collection: 'favorites', store: createSeededStore() })
    expect(screen.getByRole('button', { name: 'Add Fight Club to favorites' })).toBeInTheDocument()
  })

  it('forwards controlRef to the underlying button', async () => {
    const controlRef = createRef<HTMLButtonElement>()
    await renderControl({ store: createSeededStore(), controlRef })

    expect(controlRef.current).toBe(
      screen.getByRole('button', { name: 'Add Fight Club to watchlist' })
    )
  })

  it('calls onBeforeToggle before the toggle and routes announcements externally', async () => {
    const order: string[] = []
    const onAnnounce = vi.fn(() => order.push('announce'))
    const seeded = createSeededStore()
    const store: SavedLibraryStore = {
      ...seeded,
      toggle: (collection, snapshot) => {
        order.push('toggle')
        return seeded.toggle(collection, snapshot)
      },
    }
    const onBeforeToggle = vi.fn(() => order.push('before'))

    await renderControl({ store, onAnnounce, onBeforeToggle })
    fireEvent.click(screen.getByRole('button', { name: 'Add Fight Club to watchlist' }))

    await vi.waitFor(() => expect(onAnnounce).toHaveBeenCalledTimes(1))
    expect(onBeforeToggle).toHaveBeenCalledTimes(1)
    expect(order).toEqual(['before', 'toggle', 'announce'])
    expect(onAnnounce).toHaveBeenCalledWith('Fight Club added to your watchlist.')
    expect(screen.queryByText('Fight Club added to your watchlist.')).toBeNull()
  })

  it('renders a pressed bookmark for a saved watchlist entry', async () => {
    await renderControl({ store: createSeededStore([savedEntry()]) })

    const control = await screen.findByRole('button', {
      name: 'Remove Fight Club from watchlist',
    })
    expect(control).toHaveAttribute('aria-pressed', 'true')
    expect(iconPath(control)).toContain('M6 4h12')
    expect(control).not.toBeDisabled()
  })

  it('renders a pressed heart for a saved favorites entry', async () => {
    await renderControl({
      collection: 'favorites',
      store: createSeededStore([], [savedEntry()]),
    })

    const control = await screen.findByRole('button', {
      name: 'Remove Fight Club from favorites',
    })
    expect(control).toHaveAttribute('aria-pressed', 'true')
    expect(iconPath(control)).toContain('M20.8')
  })

  it('exposes aria-busy while a toggle is pending', async () => {
    await renderControl({ store: createSeededStore() })
    const control = screen.getByRole('button', { name: 'Add Fight Club to watchlist' })

    fireEvent.click(control)

    expect(control).toHaveAttribute('aria-busy', 'true')
    await vi.waitFor(() => expect(control).not.toHaveAttribute('aria-busy'))
  })

  it('pops once on a saved-state change and never on mount', async () => {
    await renderControl({ store: createSeededStore() })
    const control = screen.getByRole('button', { name: 'Add Fight Club to watchlist' })

    expect(control.querySelector('[data-pop="true"]')).toBeNull()
    fireEvent.click(control)

    await vi.waitFor(() => expect(control.querySelector('[data-pop="true"]')).not.toBeNull())
  })

  it('renders resting under reduced motion', async () => {
    installMatchMediaMock(true)
    await renderControl({ store: createSeededStore() })
    const control = screen.getByRole('button', { name: 'Add Fight Club to watchlist' })

    fireEvent.click(control)
    await screen.findByRole('button', { name: 'Remove Fight Club from watchlist' })
    expect(control.querySelector('[data-pop="true"]')).toBeNull()
  })
})
