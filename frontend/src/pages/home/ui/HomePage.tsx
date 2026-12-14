import { useLayoutEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'

import { getAppConfig } from '@/shared/config/env'
import { PAGE_HEADING_ID } from '@/shared/lib/domIds'
import { useFreshPageLoad } from '@/shared/lib/motion/useFreshPageLoad'
import { Link } from '@/shared/ui'
import { RecommendationArea } from '@/widgets/recommendation-area'

const heroIndex = (index: number): CSSProperties => ({ '--hero-index': index }) as CSSProperties

export const HomePage = () => {
  const { t } = useTranslation()
  const { recommendationsEnabled } = getAppConfig()
  const freshPageLoad = useFreshPageLoad()
  const [playing, setPlaying] = useState(false)

  useLayoutEffect(() => {
    if (freshPageLoad) {
      setPlaying(true)
    }
  }, [freshPageLoad])

  return (
    <div className="flex flex-col gap-section" {...(playing ? { 'data-hero': 'playing' } : {})}>
      <div className="flex flex-col gap-1" data-hero-item="" style={heroIndex(0)}>
        <h1 id={PAGE_HEADING_ID} tabIndex={-1} className="text-display text-text">
          {t('home.title')}
        </h1>
        <p className="max-w-prose text-text-muted">{t('app.tagline')}</p>
      </div>

      {recommendationsEnabled ? (
        <RecommendationArea heroItem={playing} />
      ) : (
        <section
          data-hero-item=""
          style={heroIndex(1)}
          className="flex flex-col items-start gap-stack rounded-card border border-border bg-surface p-6 sm:p-8"
        >
          <h2 className="text-title text-text">{t('home.browse.title')}</h2>
          <p className="max-w-prose text-text-muted">{t('home.browse.description')}</p>
          <Link to="/browse" className="min-h-11 px-1 font-semibold">
            {t('home.browse.action')}
          </Link>
        </section>
      )}
    </div>
  )
}
