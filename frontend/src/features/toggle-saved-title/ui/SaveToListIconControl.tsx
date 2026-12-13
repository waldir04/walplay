import type { Ref } from 'react'
import { useTranslation } from 'react-i18next'

import type { CollectionId, SavedLibraryStore, SavedSnapshotInput } from '@/entities/saved-library'
import { SAVED_ACTION_KEYS } from '@/entities/saved-library'
import { BookmarkIcon, CircleIconControl, HeartIcon, LiveRegion } from '@/shared/ui'
import { useChangePop } from '@/shared/lib/motion/useChangePop'

import { useSavedTitleControls } from '../model/useSavedTitleControls'

export interface SaveToListIconControlProps {
  readonly collection: CollectionId
  readonly title: string
  readonly snapshot: SavedSnapshotInput
  readonly store?: SavedLibraryStore
  readonly className?: string
  /** Optional owner of announcements; suppresses the local live region when set. */
  readonly onAnnounce?: (message: string) => void
  /** Optional ref to the underlying button, merged with the tooltip anchor. */
  readonly controlRef?: Ref<HTMLButtonElement>
  /** Invoked before the toggle so the owner can record focus bookkeeping. */
  readonly onBeforeToggle?: () => void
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
  onAnnounce,
  controlRef,
  onBeforeToggle,
}: SaveToListIconControlProps) => {
  const { t } = useTranslation()
  const controls = useSavedTitleControls({
    collection,
    title,
    snapshot,
    ...(store === undefined ? {} : { store }),
    ...(onAnnounce === undefined ? {} : { onAnnounce }),
  })
  const actionKeys = SAVED_ACTION_KEYS[collection]
  const visibleKey = controls.isSaved ? actionKeys.remove : actionKeys.add
  const accessibleKey = controls.isSaved ? actionKeys.a11yRemove : actionKeys.a11yAdd
  const popping = useChangePop(controls.isSaved)

  return (
    <>
      <CircleIconControl
        as="button"
        label={t(accessibleKey, { title })}
        tooltip={t(visibleKey)}
        icon={
          <span
            className={popping ? 'inline-flex motion-safe:animate-icon-pop' : 'inline-flex'}
            data-pop={popping ? 'true' : 'false'}
          >
            {collection === 'watchlist' ? (
              <BookmarkIcon fill={controls.isSaved ? 'currentColor' : 'none'} />
            ) : (
              <HeartIcon fill={controls.isSaved ? 'currentColor' : 'none'} />
            )}
          </span>
        }
        pressed={controls.isSaved}
        busy={controls.pending}
        onClick={() => {
          onBeforeToggle?.()
          controls.toggle()
        }}
        className={className}
        {...(controlRef === undefined ? {} : { buttonRef: controlRef })}
      />
      {onAnnounce === undefined ? <LiveRegion message={controls.announcement} /> : null}
    </>
  )
}
