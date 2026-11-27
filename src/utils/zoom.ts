// F4: zoom percentages for the document viewer. Pure so the controls and the
// wheel/keyboard handlers share one set of rules.
export const MIN_ZOOM = 25
export const MAX_ZOOM = 400
export const ZOOM_STEP = 25
export const DEFAULT_ZOOM = 100

export function clampZoom(value: unknown): number {
  const numeric = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(numeric)) return DEFAULT_ZOOM
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(numeric)))
}

/** direction > 0 zooms in, < 0 zooms out, 0 is a no-op. */
export function nextZoomStep(current: unknown, direction: number): number {
  const base = clampZoom(current)
  if (!Number.isFinite(direction) || direction === 0) return base
  return clampZoom(base + (direction > 0 ? ZOOM_STEP : -ZOOM_STEP))
}

/** Percentage that makes the content exactly fill the container width. */
export function fitWidthScale(contentWidth: unknown, containerWidth: unknown): number {
  const content = Number(contentWidth)
  const container = Number(containerWidth)
  if (!Number.isFinite(content) || !Number.isFinite(container) || content <= 0 || container <= 0) {
    return DEFAULT_ZOOM
  }
  return clampZoom((container / content) * 100)
}
