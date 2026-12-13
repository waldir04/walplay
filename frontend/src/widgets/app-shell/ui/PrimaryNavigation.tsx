import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router'

import { cn } from '@/shared/lib/cn'
import { Link } from '@/shared/ui'

export interface PrimaryNavigationItem {
  readonly to: string
  readonly label: string
  readonly matchPrefix?: string
}

export interface PrimaryNavigationProps {
  items: readonly PrimaryNavigationItem[]
  ariaLabel: string
  onNavigate?: () => void
}

export const PrimaryNavigation = ({ items, ariaLabel, onNavigate }: PrimaryNavigationProps) => {
  const { t } = useTranslation()
  const location = useLocation()

  return (
    <nav aria-label={ariaLabel}>
      <ul className="flex flex-col gap-1 md:flex-row md:items-center md:gap-2">
        {items.map((item) => {
          const isActive =
            location.pathname === item.to ||
            (item.matchPrefix !== undefined && location.pathname.startsWith(item.matchPrefix))
          return (
            <li key={item.to}>
              <Link
                to={item.to}
                onClick={onNavigate}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'relative flex min-h-11 w-full items-center gap-2 rounded-control border border-transparent px-3 py-2 text-caption font-medium transition-[color,background-color,border-color,transform] duration-[var(--motion-fast)] ease-[var(--motion-ease-standard)] hover:bg-surface-raised hover:text-primary-strong active:[transform:scale(var(--motion-press-scale))] motion-reduce:transform-none motion-reduce:transition-none md:w-auto',
                  isActive && 'border-border bg-surface-raised font-semibold text-primary'
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute left-1 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-primary transition-opacity duration-[var(--motion-fast)] ease-[var(--motion-ease-standard)] motion-reduce:transition-none',
                    isActive ? 'opacity-100' : 'opacity-0'
                  )}
                />
                <span>{item.label}</span>
                {isActive ? <span className="sr-only">({t('a11y.currentPage')})</span> : null}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
