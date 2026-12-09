import { useEffect, useRef } from 'react'
import { drawSky } from '@/components/sky/draw-sky'
import type { Observer } from '@/domain/observe'
import { EMPTY_INSETS } from '@/domain/project'
import { buildSkyModel } from '@/domain/sky-model'

export type SkyMapDisplayOptions = {
  showLines: boolean
  showLabels: boolean
  showAltGrid: boolean
  zoom: number
}

type SkyCanvasProps = {
  observer: Observer
  date: Date
  selectedConstellationId: string | null
  headingDegrees?: number | null
  display: SkyMapDisplayOptions
}

const SKY_COLORS = {
  accent: 'rgba(232, 155, 72, 0.9)',
  fog: 'rgba(243, 222, 217, 0.88)',
  line: 'rgba(166, 139, 133, 0.4)',
  highlight: '#ffb4a4',
} as const

function paintSky(
  canvas: HTMLCanvasElement,
  {
    observer,
    date,
    selectedConstellationId,
    headingDegrees,
    display,
  }: {
    observer: Observer
    date: Date
    selectedConstellationId: string | null
    headingDegrees: number | null
    display: SkyMapDisplayOptions
  },
) {
  const context = canvas.getContext('2d')
  if (!context) {
    return
  }

  const rect = canvas.getBoundingClientRect()
  const dpr = window.devicePixelRatio || 1
  canvas.width = Math.max(1, Math.floor(rect.width * dpr))
  canvas.height = Math.max(1, Math.floor(rect.height * dpr))
  context.setTransform(dpr, 0, 0, dpr, 0, 0)

  const headingValue = headingDegrees ?? 0
  const model = buildSkyModel(observer, date, rect.width, rect.height, EMPTY_INSETS, headingValue)
  const scale = display.zoom
  model.frame.radius *= scale
  for (const star of model.projectedStars) {
    star.point.x = model.frame.centerX + (star.point.x - model.frame.centerX) * scale
    star.point.y = model.frame.centerY + (star.point.y - model.frame.centerY) * scale
  }
  for (const segment of model.lines) {
    segment.from.x = model.frame.centerX + (segment.from.x - model.frame.centerX) * scale
    segment.from.y = model.frame.centerY + (segment.from.y - model.frame.centerY) * scale
    segment.to.x = model.frame.centerX + (segment.to.x - model.frame.centerX) * scale
    segment.to.y = model.frame.centerY + (segment.to.y - model.frame.centerY) * scale
  }

  drawSky(context, {
    model,
    selectedConstellationId,
    ...SKY_COLORS,
    headingDegrees: headingValue,
    showLines: display.showLines,
    showLabels: display.showLabels,
    showAltGrid: display.showAltGrid,
  })
}

export function SkyCanvas({
  observer,
  date,
  selectedConstellationId,
  headingDegrees = null,
  display,
}: SkyCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const latestRef = useRef({ observer, date, selectedConstellationId, headingDegrees, display })
  latestRef.current = { observer, date, selectedConstellationId, headingDegrees, display }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) {
      return
    }

    let frameId = 0

    function schedulePaint() {
      cancelAnimationFrame(frameId)
      frameId = requestAnimationFrame(() => {
        const node = canvasRef.current
        if (!node) {
          return
        }
        paintSky(node, latestRef.current)
      })
    }

    schedulePaint()
    const resizeObserver = new ResizeObserver(schedulePaint)
    resizeObserver.observe(canvas)
    window.addEventListener('orientationchange', schedulePaint)
    return () => {
      cancelAnimationFrame(frameId)
      resizeObserver.disconnect()
      window.removeEventListener('orientationchange', schedulePaint)
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) {
      return
    }
    const frameId = requestAnimationFrame(() => {
      paintSky(canvas, latestRef.current)
    })
    return () => cancelAnimationFrame(frameId)
  }, [observer, date, selectedConstellationId, headingDegrees, display])

  return <canvas ref={canvasRef} className="absolute inset-0 size-full" aria-label="Night sky map" />
}
