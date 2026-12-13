import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { createSavedLibraryStore } from '@/entities/saved-library'
import type { SavedEntry, SavedStorage } from '@/entities/saved-library'
import { SAVED_AT, savedEnvelope, savedEntry } from '@/test/fixtures/saved'
import { renderWithProviders } from '@/test/renderWithProviders'

import { SavedCollectionManage } from './SavedCollectionManage'

const createStore = (
  watchlist: readonly SavedEntry[] = [savedEntry()],
  favorites: readonly SavedEntry[] = [savedEntry()]
) => {
  let value: string | null = JSON.stringify(
    savedEnvelope({ watchlist: [...watchlist], favorites: [...favorites] })
  )
  const storage: SavedStorage = {
    getItem: () => value,
    setItem: (_key, next) => {
      value = next
    },
    removeItem: () => {
      value = null
    },
  }
  const store = createSavedLibraryStore({ storage, now: () => SAVED_AT })
  store.reload()
  return store
}

describe('SavedCollectionManage', () => {
  it('starts with delete actions and no confirmation step', async () => {
    await renderWithProviders(
      <SavedCollectionManage collection="watchlist" store={createStore()} />
    )

    expect(screen.getByRole('button', { name: 'Delete watchlist' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Delete all saved titles' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /confirm/i })).toBeNull()
  })

  it('requires a second step before deleting a collection', async () => {
    const user = userEvent.setup()
    const store = createStore()
    await renderWithProviders(<SavedCollectionManage collection="watchlist" store={store} />)

    await user.click(screen.getByRole('button', { name: 'Delete watchlist' }))
    expect(store.getSnapshot().counts.watchlist).toBe(1)
    expect(screen.getByRole('button', { name: 'Confirm delete watchlist' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Confirm delete watchlist' }))

    await waitFor(() => expect(store.getSnapshot().counts.watchlist).toBe(0))
    expect(store.getSnapshot().counts.favorites).toBe(1)
    expect(
      await screen.findByText('Your watchlist was deleted from this device.')
    ).toBeInTheDocument()
  })

  it('cancels the confirmation without deleting', async () => {
    const user = userEvent.setup()
    const store = createStore()
    await renderWithProviders(<SavedCollectionManage collection="favorites" store={store} />)

    await user.click(screen.getByRole('button', { name: 'Delete favorites' }))
    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(store.getSnapshot().counts.favorites).toBe(1)
    expect(screen.getByRole('button', { name: 'Delete favorites' })).toBeInTheDocument()
  })

  it('deletes all saved titles after confirmation', async () => {
    const user = userEvent.setup()
    const store = createStore()
    await renderWithProviders(<SavedCollectionManage collection="watchlist" store={store} />)

    await user.click(screen.getByRole('button', { name: 'Delete all saved titles' }))
    await user.click(screen.getByRole('button', { name: 'Confirm delete all saved titles' }))

    await waitFor(() => expect(store.getSnapshot().status).toBe('empty'))
    expect(
      await screen.findByText('All saved titles were deleted from this device.')
    ).toBeInTheDocument()
  })

  it.each([
    ['watchlist', 'Delete watchlist', 'Confirm delete watchlist'],
    ['favorites', 'Delete favorites', 'Confirm delete favorites'],
  ] as const)(
    'shares equal full-width stacked actions below sm in every %s state',
    async (collection, deleteCollection, confirmCollection) => {
      const user = userEvent.setup()
      const store = createStore()
      await renderWithProviders(<SavedCollectionManage collection={collection} store={store} />)

      const assertActionPair = (firstName: string): void => {
        const container = screen.getByRole('button', { name: firstName })
          .parentElement as HTMLElement
        expect(container.className).toBe('flex flex-col gap-2 sm:flex-row')
        const buttons = within(container).getAllByRole('button')
        expect(buttons).toHaveLength(2)
        for (const button of buttons) {
          expect(button.className).toContain('w-full')
          expect(button.className).toContain('sm:w-auto')
        }
      }

      expect(screen.getByRole('button', { name: deleteCollection })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Delete all saved titles' })).toBeInTheDocument()
      assertActionPair(deleteCollection)

      await user.click(screen.getByRole('button', { name: deleteCollection }))
      expect(screen.getByRole('button', { name: confirmCollection })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument()
      assertActionPair(confirmCollection)

      await user.click(screen.getByRole('button', { name: 'Cancel' }))
      await user.click(screen.getByRole('button', { name: 'Delete all saved titles' }))
      expect(
        screen.getByRole('button', { name: 'Confirm delete all saved titles' })
      ).toBeInTheDocument()
      assertActionPair('Confirm delete all saved titles')

      await user.click(screen.getByRole('button', { name: 'Confirm delete all saved titles' }))
      await waitFor(() => expect(store.getSnapshot().status).toBe('empty'))
    }
  )

  it('is operable from the keyboard', async () => {
    const user = userEvent.setup()
    const store = createStore()
    await renderWithProviders(<SavedCollectionManage collection="watchlist" store={store} />)

    await user.tab()
    expect(screen.getByRole('button', { name: 'Delete watchlist' })).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(screen.getByRole('button', { name: 'Confirm delete watchlist' })).toBeInTheDocument()
  })
})
