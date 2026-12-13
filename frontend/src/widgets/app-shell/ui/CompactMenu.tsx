import { useCallback, useEffect, useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useLocation } from 'react-router'

import { Button } from '@/shared/ui'
import { ModalSurface } from '@/shared/ui/ModalSurface'

export interface CompactMenuProps {
  triggerLabel: string
  closeLabel: string
  title: string
  children: ReactNode
}

/**
 * Focus-safe mobile drawer built on the shared modal surface. It owns trigger
 * state and route/breakpoint closing; the surface owns focus, inert, scroll,
 * entrance/exit, and immediate cleanup.
 */
export const CompactMenu = ({ triggerLabel, closeLabel, title, children }: CompactMenuProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const location = useLocation()
  const panelId = useId()
  const titleId = useId()
  const previousPathname = useRef(location.pathname)

  const close = useCallback(() => {
    setIsOpen(false)
  }, [])

  useEffect(() => {
    if (previousPathname.current === location.pathname) {
      return
    }
    previousPathname.current = location.pathname
    setIsOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return
    }

    const mediaQueryList = window.matchMedia('(min-width: 768px)')
    const handleChange = (event: MediaQueryListEvent): void => {
      if (event.matches) {
        setIsOpen(false)
      }
    }

    mediaQueryList.addEventListener('change', handleChange)
    return () => mediaQueryList.removeEventListener('change', handleChange)
  }, [])

  return (
    <>
      <Button
        ref={triggerRef}
        variant="ghost"
        aria-expanded={isOpen}
        aria-controls={panelId}
        aria-label={triggerLabel}
        onClick={() => setIsOpen(true)}
        className="md:hidden"
      >
        <span aria-hidden="true" className="flex flex-col gap-1">
          <span className="block h-0.5 w-5 rounded-full bg-primary" />
          <span className="block h-0.5 w-5 rounded-full bg-primary" />
          <span className="block h-0.5 w-5 rounded-full bg-primary" />
        </span>
      </Button>

      <ModalSurface
        open={isOpen}
        onClose={close}
        id={panelId}
        titleId={titleId}
        variant="drawer"
        initialFocus="first-navigation-item"
        className="m-0 p-6"
      >
        <div className="flex items-center justify-between gap-4">
          <h2 id={titleId} className="text-title text-text">
            {title}
          </h2>
          <Button variant="ghost" onClick={close} aria-label={closeLabel}>
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
              className="text-primary"
            >
              <path d="M5 5 L15 15 M15 5 L5 15" />
            </svg>
          </Button>
        </div>
        <div className="mt-6">{children}</div>
      </ModalSurface>
    </>
  )
}
