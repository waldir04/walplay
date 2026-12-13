import { useTranslation } from 'react-i18next'

import { Carousel } from '@/shared/ui'
import { CREW_PREVIEW_LIMIT } from '@/shared/config/constants'

import { crewRoleLabelKey } from '../../model/titleDetail'
import type { CrewCredit } from '../../model/titleDetail'
import { PersonProfileLink } from './PersonProfileLink'

export interface CrewListProps {
  readonly crew: readonly CrewCredit[]
}

export const CrewList = ({ crew }: CrewListProps) => {
  const { t } = useTranslation()
  const visible = crew.slice(0, CREW_PREVIEW_LIMIT)

  return (
    <Carousel label={t('detail.sections.crew')} landmark={false}>
      {visible.map((credit, index) => (
        <li
          key={`${credit.name}-${credit.role}-${index}`}
          className="flex w-64 shrink-0 snap-start items-center gap-3 rounded-card border border-border bg-surface p-3 sm:w-72"
        >
          <PersonProfileLink
            name={credit.name}
            profile={credit.profile}
            personId={credit.personId}
            variant="crew"
            sublabel={
              <span className="text-caption text-text-muted">
                {t(crewRoleLabelKey(credit.role))}
              </span>
            }
          />
        </li>
      ))}
    </Carousel>
  )
}
