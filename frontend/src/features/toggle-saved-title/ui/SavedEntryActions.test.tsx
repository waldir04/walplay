import { fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { createSavedLibraryStore } from '@/entities/saved-library'
import type { CollectionId, SavedEntry, SavedStorage } from '@/entities/saved-library'
import { savedEnvelope, savedEntry, SAVED_AT } from '@/test/fixtures/saved'
import { renderWithProviders } from '@/test/renderWithProviders'

import { SavedEntryActions } from './SavedEntryActions'

const createStorage = (initial: string | null = null) => {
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

const renderActions = (
  options: {
    readonly collection?: CollectionId
    readonly watchlist?: readonly SavedEntry[]
    readonly favorites?: readonly SavedEntry[]
    readonly onAnnounce?: (message: string) => void
    readonly showOther?: boolean
  } = {}
) => {
  const store = createSeededStore(options.watchlist, options.favorites)
  renderWithProviders(
    <SavedEntryActions
      collection={options.collection ?? 'watchlist'}
      entry={savedEntry()}
      store={store}
      {...(options.onAnnounce === undefined ? {} : { onAnnounce: options.onAnnounce })}
      {...(options.showOther === undefined ? {} : { showOther: options.showOther })}
    />
  )
  return store
}

const iconPath = (button: HTMLElement): string | null | undefined =>
  button.querySelector('path')?.getAttribute('d')

describe('SavedEntryActions', () => {
  it('removes the entry from the current collection with a collection-aware name', async () => {
    const store = renderActions({ watchlist: [savedEntry()] })
    const remove = await screen.findByRole('button', {
      name: 'Remove Fight Club from watchlist',
    })

    fireEvent.click(remove)

    expect(await screen.findByText('Fight Club removed from your watchlist.')).toBeInTheDocument()
    await waitFor(() => expect(store.getSnapshot().counts.watchlist).toBe(0))
  })

  it('shows a pressed bookmark for the current collection and a heart for the other', async () => {
    renderActions({ watchlist: [savedEntry()] })

    const current = await screen.findByRole('button', {
      name: 'Remove Fight Club from watchlist',
    })
    expect(current).toHaveAttribute('aria-pressed', 'true')
    expect(iconPath(current)).toContain('M6 4h12')

    const other = screen.getByRole('button', { name: 'Add Fight Club to favorites' })
    expect(other).toHaveAttribute('aria-pressed', 'false')
    expect(iconPath(other)).toContain('M20.8')
  })

  it('shows a heart for the current favorites collection and a bookmark for the other', async () => {
    renderActions({ collection: 'favorites', favorites: [savedEntry()] })

    const current = await screen.findByRole('button', {
      name: 'Remove Fight Club from favorites',
    })
    expect(current).toHaveAttribute('aria-pressed', 'true')
    expect(iconPath(current)).toContain('M20.8')

    const other = screen.getByRole('button', { name: 'Add Fight Club to watchlist' })
    expect(iconPath(other)).toContain('M6 4h12')
  })

  it('adds the entry to the other collection without leaving the page', async () => {
    const store = renderActions({ watchlist: [savedEntry()] })

    fireEvent.click(await screen.findByRole('button', { name: 'Add Fight Club to favorites' }))

    expect(await screen.findByText('Fight Club added to favorites.')).toBeInTheDocument()
    await waitFor(() => expect(store.getSnapshot().counts.favorites).toBe(1))
  })

  it('offers removal from the other collection when it is already there', async () => {
    renderActions({ watchlist: [savedEntry()], favorites: [savedEntry()] })

    const other = await screen.findByRole('button', {
      name: 'Remove Fight Club from favorites',
    })
    expect(other).toHaveAttribute('aria-pressed', 'true')
  })

  it('shows only the current control for an unreadable entry', async () => {
    renderActions({ watchlist: [savedEntry()], showOther: false })

    expect(
      await screen.findByRole('button', { name: 'Remove Fight Club from watchlist' })
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /favorites/ })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Remove' })).toBeNull()
  })

  it('announces once through onAnnounce and renders no local live region', async () => {
    const onAnnounce = vi.fn()
    renderActions({ watchlist: [savedEntry()], onAnnounce })

    fireEvent.click(await screen.findByRole('button', { name: 'Remove Fight Club from watchlist' }))

    await waitFor(() => expect(onAnnounce).toHaveBeenCalledTimes(1))
    expect(onAnnounce).toHaveBeenCalledWith('Fight Club removed from your watchlist.')
    expect(screen.queryByText('Fight Club removed from your watchlist.')).toBeNull()
  })

  it('renders exactly one fallback live region when no onAnnounce is supplied', async () => {
    const user = userEvent.setup()
    renderActions({ watchlist: [savedEntry()] })

    await user.click(
      await screen.findByRole('button', { name: 'Remove Fight Club from watchlist' })
    )

    await waitFor(() =>
      expect(screen.getAllByText('Fight Club removed from your watchlist.')).toHaveLength(1)
    )
  })

  it('exposes busy state and blocks duplicate activation while pending', async () => {
    renderActions({ watchlist: [savedEntry()] })
    const remove = await screen.findByRole('button', {
      name: 'Remove Fight Club from watchlist',
    })

    fireEvent.click(remove)

    expect(remove).toHaveAttribute('aria-busy', 'true')
    expect(remove).toBeDisabled()
    await waitFor(() => expect(remove).not.toBeDisabled())
  })

  it('never uses the generic removal name', async () => {
    renderActions({ watchlist: [savedEntry()] })
    await screen.findByRole('button', { name: 'Remove Fight Club from watchlist' })

    expect(screen.queryByRole('button', { name: 'Remove Fight Club' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Remove' })).toBeNull()
    expect(screen.queryByText('Remove')).toBeNull()
  })
})
