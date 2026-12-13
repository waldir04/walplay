import { useTranslation } from 'react-i18next'

import { SaveToListIconControl, toSavedSnapshot } from '@/features/toggle-saved-title'
import { DETAIL_CAPABILITIES } from '@/shared/config/detailCapabilities'
import type { DetailCapabilities } from '@/shared/config/detailCapabilities'
import { scrollToTarget } from '@/shared/lib/scrollToTarget'
import { CircleIconControl, PlayIcon } from '@/shared/ui'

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
            <SaveToListIconControl
              collection="watchlist"
              title={detail.title}
              snapshot={toSavedSnapshot(detail)}
            />
            <SaveToListIconControl
              collection="favorites"
              title={detail.title}
              snapshot={toSavedSnapshot(detail)}
            />
          </>
        ) : null}
        {showTrailerEntry && trailerEntry !== undefined ? (
          <CircleIconControl
            as="button"
            label={t('detail.trailers.entry')}
            tooltip={t('detail.trailers.entry')}
            icon={<PlayIcon />}
            onClick={() => {
              scrollToTarget(document.getElementById(trailerEntry.targetId), { focus: true })
            }}
          />
        ) : null}
      </div>
      {showPersonalLists ? (
        <p className="text-caption text-text-muted">{t('saved.storageNotice.hint')}</p>
      ) : null}
    </div>
  )
}
