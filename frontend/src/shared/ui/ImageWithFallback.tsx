import { useEffect, useState } from 'react'
import type { ComponentPropsWithRef, ReactNode } from 'react'

import { cn } from '@/shared/lib/cn'

export interface ImageWithFallbackProps extends Omit<
  ComponentPropsWithRef<'img'>,
  'src' | 'onError'
> {
  readonly src: string | undefined
  readonly fallback: ReactNode
  readonly fallbackClassName?: string
  readonly onError?: () => void
}

type ImageState = 'loading' | 'loaded' | 'failed'

const initialState = (src: string | undefined): ImageState =>
  src === undefined ? 'failed' : 'loading'

/**
 * Renders an image until it fails, then swaps to the supplied fallback node in
 * the same container. The caller owns the container, dimensions, and aspect
 * ratio; the primitive only owns image state and the failure swap.
 */
export const ImageWithFallback = ({
  src,
  fallback,
  fallbackClassName,
  onError,
  className,
  alt,
  ...props
}: ImageWithFallbackProps) => {
  const [state, setState] = useState<ImageState>(() => initialState(src))

  useEffect(() => {
    setState(initialState(src))
  }, [src])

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

  return (
    <img
      src={src}
      alt={alt}
      data-image-state={state}
      className={className}
      onLoad={() => setState('loaded')}
      onError={() => {
        setState('failed')
        onError?.()
      }}
      {...props}
    />
  )
}
