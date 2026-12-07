import { useState } from 'react'
import type { Ref } from 'react'

import type { CollectionId, SavedEntry, SavedLibraryStore } from '@/entities/saved-library'
import { snapshotFromEntry } from '@/entities/saved-library'
import { LiveRegion } from '@/shared/ui'

import { SaveToListIconControl } from './SaveToListIconControl'

export interface SavedEntryActionsProps {
  readonly collection: CollectionId
  readonly entry: SavedEntry
  readonly onRemoveStart?: () => void
  readonly onAnnounce?: (message: string) => void
  readonly store?: SavedLibraryStore
  readonly removeButtonRef?: Ref<HTMLButtonElement>
  readonly showOther?: boolean
}

export const SavedEntryActions = ({
  collection,
  entry,
  onRemoveStart,
  onAnnounce,
  store,
  removeButtonRef,
  showOther = true,
}: SavedEntryActionsProps) => {
  const [localAnnouncement, setLocalAnnouncement] = useState('')
  const snapshot = snapshotFromEntry(entry)
  const otherCollection: CollectionId = collection === 'watchlist' ? 'favorites' : 'watchlist'

  const announce = (message: string): void => {
    setLocalAnnouncement(message)
    onAnnounce?.(message)
  }
  const sharedAnnounce = onAnnounce ?? announce

  return (
    <div className="flex items-center gap-2">
      <SaveToListIconControl
        collection={collection}
        title={entry.title}
        snapshot={snapshot}
        onAnnounce={sharedAnnounce}
        onBeforeToggle={onRemoveStart}
        {...(store === undefined ? {} : { store })}
        {...(removeButtonRef === undefined ? {} : { controlRef: removeButtonRef })}
      />
      {showOther ? (
        <SaveToListIconControl
          collection={otherCollection}
          title={entry.title}
          snapshot={snapshot}
          onAnnounce={sharedAnnounce}
          {...(store === undefined ? {} : { store })}
        />
      ) : null}
      {onAnnounce === undefined ? <LiveRegion message={localAnnouncement} /> : null}
    </div>
  )
}
