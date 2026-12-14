import { useTranslation } from 'react-i18next'

import { Button } from '@/shared/ui'

export interface ReadinessFailureScreenProps {
  readonly phase: 'failed' | 'offline'
  readonly onRetry: () => void
}

export const ReadinessFailureScreen = ({ phase, onRetry }: ReadinessFailureScreenProps) => {
  const { t } = useTranslation()

  if (phase === 'offline') {
    return (
      <section
        role="alert"
        aria-live="assertive"
        className="rounded-card border border-border bg-surface p-6 sm:p-8"
      >
        <h2 className="text-title text-text">{t('states.error.title')}</h2>
        <p className="mt-stack max-w-prose text-text-muted">{t('states.error.description')}</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button type="button" onClick={onRetry}>
            {t('states.error.retry')}
          </Button>
        </div>
      </section>
    )
  }

  return (
    <section
      role="alert"
      aria-live="assertive"
      className="rounded-card border border-border bg-surface p-6 sm:p-8"
    >
      <p className="max-w-prose text-text">{t('readiness.failure.message')}</p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button type="button" onClick={onRetry}>
          {t('states.error.retry')}
        </Button>
      </div>
    </section>
  )
}
