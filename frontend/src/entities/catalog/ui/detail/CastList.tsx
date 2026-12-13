import { useTranslation } from 'react-i18next'

import { Carousel } from '@/shared/ui'
import { CAST_PREVIEW_LIMIT } from '@/shared/config/constants'

import type { CastCredit } from '../../model/titleDetail'
import { PersonProfileLink } from './PersonProfileLink'

export interface CastListProps {
  readonly cast: readonly CastCredit[]
  readonly label?: string | undefined
}

export const CastList = ({ cast, label }: CastListProps) => {
  const { t } = useTranslation()
  const visible = cast.slice(0, CAST_PREVIEW_LIMIT)
  const resolvedLabel = label ?? t('detail.sections.cast')

  return (
    <Carousel label={resolvedLabel} landmark={false}>
      {visible.map((credit, index) => (
        <li
          key={`${credit.name}-${index}`}
          className="flex w-32 shrink-0 snap-start flex-col gap-2 sm:w-36"
        >
          <PersonProfileLink
            name={credit.name}
            profile={credit.profile}
            personId={credit.personId}
            variant="cast"
            sublabel={
              credit.character === undefined ? undefined : (
                <span className="line-clamp-2 text-caption text-text-muted">
                  {t('detail.credits.character', { character: credit.character })}
                </span>
              )
            }
          />
        </li>
      ))}
    </Carousel>
  )
}
