import { useEffect, useRef } from 'react'
import { drawSky } from '@/components/sky/draw-sky'
import type { Observer } from '@/domain/observe'
import { skyInsetsForViewport } from '@/domain/project'
import { buildSkyModel } from '@/domain/sky-model'

type SkyCanvasProps = {
  observer: Observer
  date: Date
  selectedConstellationId: string | null
  headingDegrees?: number | null
}

export function SkyCanvas({
  observer,
  date,
  selectedConstellationId,
  headingDegrees = null,
}: SkyCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const latestRef = useRef({ observer, date, selectedConstellationId, headingDegrees })
  latestRef.current = { observer, date, selectedConstellationId, headingDegrees }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) {
      return
    }

    let frameId = 0

    function paint() {
      const node = canvasRef.current
      const context = node?.getContext('2d')
      if (!node || !context) {
        return
      }

      const { observer: obs, date: when, selectedConstellationId: selected, headingDegrees: heading } =
        latestRef.current
      const rect = node.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1
      node.width = Math.max(1, Math.floor(rect.width * dpr))
      node.height = Math.max(1, Math.floor(rect.height * dpr))
      context.setTransform(dpr, 0, 0, dpr, 0, 0)

      const headingValue = heading ?? 0
      const insets = skyInsetsForViewport(rect.width, rect.height)
      const model = buildSkyModel(obs, when, rect.width, rect.height, insets, headingValue)
      drawSky(context, {
        model,
        selectedConstellationId: selected,
        accent: 'rgba(232, 164, 92, 0.85)',
        fog: 'rgba(232, 210, 180, 0.9)',
        line: 'rgba(232, 180, 120, 0.35)',
        highlight: '#e8a45c',
        headingDegrees: headingValue,
      })
    }

    function schedulePaint() {
      cancelAnimationFrame(frameId)
      frameId = requestAnimationFrame(paint)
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
      const context = canvas.getContext('2d')
      if (!context) {
        return
      }
      const { observer: obs, date: when, selectedConstellationId: selected, headingDegrees: heading } =
        latestRef.current
      const rect = canvas.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1
      canvas.width = Math.max(1, Math.floor(rect.width * dpr))
      canvas.height = Math.max(1, Math.floor(rect.height * dpr))
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      const headingValue = heading ?? 0
      const insets = skyInsetsForViewport(rect.width, rect.height)
      const model = buildSkyModel(obs, when, rect.width, rect.height, insets, headingValue)
      drawSky(context, {
        model,
        selectedConstellationId: selected,
        accent: 'rgba(232, 164, 92, 0.85)',
        fog: 'rgba(232, 210, 180, 0.9)',
        line: 'rgba(232, 180, 120, 0.35)',
        highlight: '#e8a45c',
        headingDegrees: headingValue,
      })
    })
    return () => cancelAnimationFrame(frameId)
  }, [observer, date, selectedConstellationId, headingDegrees])

  return <canvas ref={canvasRef} className="absolute inset-0 size-full" aria-label="Night sky map" />
}
