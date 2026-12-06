import { useId, useState } from 'react'

import { cn } from '@/shared/lib/cn'

export interface ExpandableTextProps {
  readonly text: string
  readonly previewCodePoints: number
  readonly showMoreLabel: string
  readonly showLessLabel: string
  readonly className?: string
}

const truncateToCodePoints = (text: string, limit: number): string =>
  `${Array.from(text).slice(0, limit).join('')}…`

export const ExpandableText = ({
  text,
  previewCodePoints,
  showMoreLabel,
  showLessLabel,
  className,
}: ExpandableTextProps) => {
  const [expanded, setExpanded] = useState(false)
  const textId = useId()
  const codePoints = Array.from(text)
  const exceedsPreview = codePoints.length > previewCodePoints
  const visibleText =
    expanded || !exceedsPreview ? text : truncateToCodePoints(text, previewCodePoints)

  return (
    <div className={cn('flex min-w-0 flex-col items-start gap-2', className)}>
      <p id={textId} className="max-w-prose whitespace-pre-line text-body text-text-muted">
        {visibleText}
      </p>
      {exceedsPreview ? (
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={textId}
          onClick={() => setExpanded((current) => !current)}
          className="min-h-11 rounded-control px-1 text-caption font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          {expanded ? showLessLabel : showMoreLabel}
        </button>
      ) : null}
    </div>
  )
}
