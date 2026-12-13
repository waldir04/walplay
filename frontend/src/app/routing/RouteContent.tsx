import { useTranslation } from 'react-i18next'

import { ReadinessFailureScreen, ReadinessWakingScreen, useReadiness } from '@/entities/readiness'
import { ErrorState, RouteLoadingState } from '@/shared/ui'

import type { PageImporter } from './usePageModule'
import { usePageModule } from './usePageModule'

export interface RouteContentProps {
  readonly importer: PageImporter
  readonly requiresReadiness?: boolean
}

export const RouteContent = ({ importer, requiresReadiness = true }: RouteContentProps) => {
  const { t } = useTranslation()
  const { phase, retry: retryReadiness } = useReadiness()
  const { status, Component, retry } = usePageModule(importer)

  if (requiresReadiness) {
    if (phase === 'checking') {
      return <RouteLoadingState heading={t('states.loading.title')} busyLabel={t('a11y.loading')} />
    }

    if (phase === 'waking') {
      return <ReadinessWakingScreen />
    }

    if (phase === 'failed' || phase === 'offline') {
      return <ReadinessFailureScreen phase={phase} onRetry={retryReadiness} />
    }
  }

  if (status === 'loading') {
    return <RouteLoadingState heading={t('states.loading.title')} busyLabel={t('a11y.loading')} />
  }

  if (status === 'error' || !Component) {
    return (
      <ErrorState
        title={t('states.error.title')}
        description={t('states.error.description')}
        retry={{ label: t('states.error.retry'), onRetry: retry }}
        homeAction={{ label: t('states.notFound.home'), href: '/' }}
      />
    )
  }

  return <Component />
}
