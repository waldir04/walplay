import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ComponentPropsWithRef, ReactNode } from 'react'

import { cn } from '@/shared/lib/cn'
import { readMotionTimeSeconds } from '@/shared/lib/motion/motionTokens'

export interface ImageWithFallbackProps extends Omit<
  ComponentPropsWithRef<'img'>,
  'src' | 'onError'
> {
  readonly src: string | undefined
  readonly fallback: ReactNode
  readonly fallbackClassName?: string
  readonly onError?: () => void
  /** Above-the-fold/LCP: eager loading, high fetch priority, no fade. */
  readonly priority?: boolean
  /** Below-the-fold images fade when loaded; ignored for priority/above-fold. */
  readonly fadeIn?: boolean
}

type ImageState = 'loading' | 'loaded' | 'failed'

const initialState = (src: string | undefined): ImageState =>
  src === undefined ? 'failed' : 'loading'

/**
 * Renders an image until it fails, then swaps to the supplied fallback node in
 * the same container. The caller owns the container, dimensions, and aspect
 * ratio; the primitive only owns image state, optional below-the-fold fade, and
 * the failure swap. No hidden CSS is applied until the layout effect arms it.
 */
export const ImageWithFallback = ({
  src,
  fallback,
  fallbackClassName,
  onError,
  priority = false,
  fadeIn = true,
  className,
  alt,
  loading,
  fetchPriority,
  style,
  ...props
}: ImageWithFallbackProps) => {
  const [state, setState] = useState<ImageState>(() => initialState(src))
  const [armed, setArmed] = useState(false)
  const imageRef = useRef<HTMLImageElement | null>(null)
  const revealSeconds = readMotionTimeSeconds('--motion-reveal')

  useEffect(() => {
    setState(initialState(src))
  }, [src])

  useLayoutEffect(() => {
    if (src === undefined) {
      setArmed(false)
      return
    }
    const image = imageRef.current
    if (image === null) {
      return
    }
    const aboveFold =
      priority ||
      (typeof window !== 'undefined' && image.getBoundingClientRect().top < window.innerHeight)
    if (!fadeIn || aboveFold) {
      setArmed(false)
      return
    }
    if (image.complete) {
      setState('loaded')
      setArmed(false)
      return
    }
    setArmed(true)
  }, [fadeIn, priority, src])

  if (src === undefined || state === 'failed') {
    return (
      <span
        data-image-state="failed"
        data-testid="image-fallback"
        className={cn('contents', fallbackClassName)}
      >
        {fallback}
      </span>
    )
  }

  const fading = armed && fadeIn

  return (
    <img
      ref={imageRef}
      src={src}
      alt={alt}
      data-image-state={state}
      data-image-armed={fading ? 'true' : undefined}
      loading={loading ?? (priority ? 'eager' : undefined)}
      fetchPriority={fetchPriority ?? (priority ? 'high' : undefined)}
      className={cn(
        className,
        fading && 'transition-opacity motion-reduce:transition-none',
        fading && state === 'loading' ? 'opacity-0' : fading ? 'opacity-100' : undefined
      )}
      onLoad={() => setState('loaded')}
      onError={() => {
        setState('failed')
        onError?.()
      }}
      {...props}
      style={{
        ...style,
        ...(fading ? { transitionDuration: `${revealSeconds}s` } : {}),
      }}
    />
  )
}
