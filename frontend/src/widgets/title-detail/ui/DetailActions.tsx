import { useTranslation } from 'react-i18next'

import { SaveToListControls, toSavedSnapshot } from '@/features/toggle-saved-title'
import { DETAIL_CAPABILITIES } from '@/shared/config/detailCapabilities'
import type { DetailCapabilities } from '@/shared/config/detailCapabilities'
import { scrollToTarget } from '@/shared/lib/scrollToTarget'

import type { TitleDetail } from '@/entities/catalog'

export interface DetailTrailerEntry {
  readonly targetId: string
}

export interface DetailActionsProps {
  readonly detail: TitleDetail
  readonly capabilities?: DetailCapabilities
  readonly trailerEntry?: DetailTrailerEntry | undefined
}

export const DetailActions = ({
  detail,
  capabilities = DETAIL_CAPABILITIES,
  trailerEntry,
}: DetailActionsProps) => {
  const { t } = useTranslation()

  const showTrailerEntry = capabilities.trailer && trailerEntry !== undefined
  const showPersonalLists = capabilities.personalLists

  if (!showTrailerEntry && !showPersonalLists) {
    return null
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-start gap-3">
        {showPersonalLists ? (
          <>
            <SaveToListControls
              collection="watchlist"
              title={detail.title}
              snapshot={toSavedSnapshot(detail)}
              showStorageNotice={false}
            />
            <SaveToListControls
              collection="favorites"
              title={detail.title}
              snapshot={toSavedSnapshot(detail)}
              showStorageNotice={false}
            />
          </>
        ) : null}
        {showTrailerEntry && trailerEntry !== undefined ? (
          <a
            href={`#${trailerEntry.targetId}`}
            onClick={(event) => {
              event.preventDefault()
              scrollToTarget(document.getElementById(trailerEntry.targetId), { focus: true })
            }}
            className="inline-flex min-h-11 w-fit items-center justify-center rounded-control border border-border-strong bg-surface px-4 py-2 font-semibold text-text transition-colors duration-150 ease-out hover:bg-surface-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus motion-reduce:transition-none"
          >
            {t('detail.trailers.entry')}
          </a>
        ) : null}
      </div>
      {showPersonalLists ? (
        <p className="text-caption text-text-muted">{t('saved.storageNotice.hint')}</p>
      ) : null}
    </div>
  )
}
