import { constellationsById } from '@/data/constellations'
import { DEG_TO_RAD } from '@/domain/angles'
import { screenAzimuth } from '@/domain/heading'
import type { SkyModel } from '@/domain/sky-model'

const CARDINALS: Array<{ label: string; azimuth: number }> = [
  { label: 'N', azimuth: 0 },
  { label: 'E', azimuth: 90 },
  { label: 'S', azimuth: 180 },
  { label: 'W', azimuth: 270 },
]

const ALT_GRID_DEGREES = [30, 60]

export type DrawSkyOptions = {
  model: SkyModel
  selectedConstellationId: string | null
  accent: string
  fog: string
  line: string
  highlight: string
  headingDegrees?: number
  showLines?: boolean
  showLabels?: boolean
  showAltGrid?: boolean
}

function starRadius(magnitude: number): number {
  return Math.max(0.8, 3.6 - magnitude * 0.55)
}

export function drawSky(
  ctx: CanvasRenderingContext2D,
  {
    model,
    selectedConstellationId,
    accent,
    fog,
    line,
    highlight,
    headingDegrees = 0,
    showLines = true,
    showLabels = true,
    showAltGrid = false,
  }: DrawSkyOptions,
): void {
  const { frame, projectedStars, lines } = model
  const selectedMembers = new Set(
    selectedConstellationId
      ? (constellationsById[selectedConstellationId]?.memberStarIds ?? [])
      : [],
  )

  ctx.clearRect(0, 0, frame.width, frame.height)

  const gradient = ctx.createRadialGradient(
    frame.centerX,
    frame.centerY,
    frame.radius * 0.1,
    frame.centerX,
    frame.centerY,
    frame.radius * 1.2,
  )
  gradient.addColorStop(0, '#241917')
  gradient.addColorStop(0.55, '#1b110f')
  gradient.addColorStop(1, '#160c0a')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, frame.width, frame.height)

  ctx.beginPath()
  ctx.arc(frame.centerX, frame.centerY, frame.radius, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(87, 66, 61, 0.9)'
  ctx.lineWidth = 1
  ctx.stroke()

  if (showAltGrid) {
    for (const altitude of ALT_GRID_DEGREES) {
      const zenithDistance = 90 - altitude
      const r = frame.radius * Math.tan((zenithDistance / 2) * DEG_TO_RAD)
      if (r <= 0 || r >= frame.radius) {
        continue
      }
      ctx.beginPath()
      ctx.arc(frame.centerX, frame.centerY, r, 0, Math.PI * 2)
      ctx.strokeStyle = 'rgba(166, 139, 133, 0.28)'
      ctx.lineWidth = 1
      ctx.stroke()
    }
  }

  for (const { label, azimuth } of CARDINALS) {
    const rad = screenAzimuth(azimuth, headingDegrees) * DEG_TO_RAD
    const labelRadius = Math.max(0, frame.radius - 16)
    const x = frame.centerX + Math.sin(rad) * labelRadius
    const y = frame.centerY - Math.cos(rad) * labelRadius
    ctx.fillStyle = accent
    ctx.font = '600 12px "Mona Sans", sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(label, x, y)
  }

  if (showLines) {
    for (const segment of lines) {
      const selected = segment.constellationId === selectedConstellationId
      ctx.beginPath()
      ctx.moveTo(segment.from.x, segment.from.y)
      ctx.lineTo(segment.to.x, segment.to.y)
      ctx.strokeStyle = selected ? highlight : line
      ctx.lineWidth = selected ? 2 : 1
      ctx.stroke()
    }
  }

  const labeledStars = new Set<string>()
  for (const item of projectedStars) {
    const selected = selectedMembers.has(item.star.id)
    const radius = starRadius(item.star.magnitude) * (selected ? 1.35 : 1)
    ctx.beginPath()
    ctx.arc(item.point.x, item.point.y, radius, 0, Math.PI * 2)
    ctx.fillStyle = selected ? highlight : fog
    ctx.fill()

    // Skip member star names when a constellation title is shown — they collide.
    const shouldLabel
      = showLabels
        && !selected
        && item.star.magnitude <= 1.2
        && labeledStars.size < 10
        && !labeledStars.has(item.star.id)
    if (shouldLabel) {
      labeledStars.add(item.star.id)
      ctx.fillStyle = accent
      ctx.font = '500 11px Commissioner, sans-serif'
      ctx.textAlign = 'left'
      ctx.textBaseline = 'bottom'
      ctx.fillText(item.star.name, item.point.x + 6, item.point.y - 4)
    }
  }

  if (showLabels && selectedConstellationId) {
    const selectedStars = projectedStars.filter((item) => selectedMembers.has(item.star.id))
    if (selectedStars.length > 0) {
      const xs = selectedStars.map((item) => item.point.x)
      const ys = selectedStars.map((item) => item.point.y)
      const cx = (Math.min(...xs) + Math.max(...xs)) / 2
      const top = Math.min(...ys)
      const name = constellationsById[selectedConstellationId]?.name ?? selectedConstellationId
      ctx.fillStyle = highlight
      ctx.font = '600 14px "Mona Sans", sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'bottom'
      ctx.fillText(name, cx, top - 10)
    }
  }
}
