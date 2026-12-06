/**
 * One selected-surface language shared by video cards, the featured cover, and
 * season controls. Built from semantic tokens only, and deliberately distinct
 * from the shared `focus-visible` outline treatment.
 */
export const SELECTED_SURFACE_CLASSES = 'border-primary bg-primary/10'

export const UNSELECTED_SURFACE_CLASSES = 'border-border bg-surface'

export const SELECTED_SURFACE_FOCUS_CLASSES =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus'

export const selectionSurfaceClasses = (
  selected: boolean,
  unselected: string = UNSELECTED_SURFACE_CLASSES
): string => (selected ? SELECTED_SURFACE_CLASSES : unselected)
