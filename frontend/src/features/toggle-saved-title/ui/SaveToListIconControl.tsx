import { useTranslation } from 'react-i18next'

import type { CollectionId, SavedLibraryStore, SavedSnapshotInput } from '@/entities/saved-library'
import { SAVED_ACTION_KEYS } from '@/entities/saved-library'
import { BookmarkIcon, CircleIconControl, HeartIcon, LiveRegion } from '@/shared/ui'

import { useSavedTitleControls } from '../model/useSavedTitleControls'

export interface SaveToListIconControlProps {
  readonly collection: CollectionId
  readonly title: string
  readonly snapshot: SavedSnapshotInput
  readonly store?: SavedLibraryStore
  readonly className?: string
}

/**
 * Icon-only presentation over the existing saved-title hook. Storage behavior,
 * pending state, failure announcements, and capability gating stay in the hook.
 */
export const SaveToListIconControl = ({
  collection,
  title,
  snapshot,
  store,
  className,
}: SaveToListIconControlProps) => {
  const { t } = useTranslation()
  const controls = useSavedTitleControls({
    collection,
    title,
    snapshot,
    ...(store === undefined ? {} : { store }),
  })
  const actionKeys = SAVED_ACTION_KEYS[collection]
  const visibleKey = controls.isSaved ? actionKeys.remove : actionKeys.add
  const accessibleKey = controls.isSaved ? actionKeys.a11yRemove : actionKeys.a11yAdd

  return (
    <>
      <CircleIconControl
        as="button"
        label={t(accessibleKey, { title })}
        tooltip={t(visibleKey)}
        icon={
          collection === 'watchlist' ? (
            <BookmarkIcon fill={controls.isSaved ? 'currentColor' : 'none'} />
          ) : (
            <HeartIcon fill={controls.isSaved ? 'currentColor' : 'none'} />
          )
        }
        pressed={controls.isSaved}
        busy={controls.pending}
        onClick={controls.toggle}
        className={className}
      />
      <LiveRegion message={controls.announcement} />
    </>
  )
}
