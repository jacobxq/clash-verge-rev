import { alpha, useTheme } from '@mui/material'
import { useEffect, useImperativeHandle, useRef, type Ref } from 'react'
import { Traffic } from 'tauri-plugin-mihomo-api'

const maxPoint = 30

const refLineAlpha = 0.55
const refLineWidth = 1

const upLineAlpha = 0.8
const upLineWidth = 1.75

const downLineAlpha = 0.95
const downLineWidth = 2
const sampleIntervalMs = 1000
const animationDurationMs = 260
const scrollTransform = `translateX(${-100 / (maxPoint + 1)}%)`

const zeroTraffic: Traffic = { up: 0, down: 0, upTotal: 0, downTotal: 0 }
const createDefaultList = () =>
  Array.from({ length: maxPoint + 2 }, () => ({ ...zeroTraffic }))

const hasTraffic = (traffic?: Traffic | null) =>
  (traffic?.up ?? 0) !== 0 || (traffic?.down ?? 0) !== 0

const hasRetainedTraffic = (list: Traffic[]) => list.some(hasTraffic)

export interface TrafficRef {
  appendData: (data: Traffic) => void
  toggleStyle: () => void
}

type TrafficValueKey = 'up' | 'down'

/**
 * draw the traffic graph
 */
export function TrafficGraph({ ref }: { ref?: Ref<TrafficRef> }) {
  const animationStartRef = useRef<number | null>(null)
  const styleRef = useRef(true)
  const listRef = useRef<Traffic[]>(createDefaultList())
  const canvasRef = useRef<HTMLCanvasElement>(null!)

  const cacheRef = useRef<Traffic | null>(null)
  const requestDrawRef = useRef<(animate?: boolean) => void>(() => {})

  const { palette } = useTheme()

  useImperativeHandle(ref, () => ({
    appendData: (data: Traffic) => {
      cacheRef.current = data
    },
    toggleStyle: () => {
      styleRef.current = !styleRef.current
      requestDrawRef.current(false)
    },
  }))

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null

    const handleData = () => {
      const data = cacheRef.current ?? zeroTraffic
      cacheRef.current = null

      const list = listRef.current
      const shouldAppend = hasTraffic(data) || hasRetainedTraffic(list)

      if (shouldAppend) {
        if (list.length > maxPoint + 2) list.shift()
        list.push(data)
        requestDrawRef.current(true)
      }

      timer = setTimeout(handleData, sampleIntervalMs)
    }

    handleData()

    return () => {
      if (timer) clearTimeout(timer)
    }
  }, [])

  useEffect(() => {
    let animation: Animation | null = null
    let resizeObserver: ResizeObserver | null = null
    const canvas = canvasRef.current

    if (!canvas) return

    const context = canvas.getContext('2d')
    if (!context) return

    const { primary, secondary, divider } = palette
    const refLineColor = divider || 'rgba(15, 23, 42, 0.1)'
    const upLineColor = secondary.main
    const downLineColor = primary.main

    const drawGraph = () => {
      const list = listRef.current
      const lineStyle = styleRef.current

      const rect = canvas.getBoundingClientRect()
      const cssWidth = rect.width > 0 ? rect.width : 190
      const cssHeight = rect.height > 0 ? rect.height : 54
      const dpr = window.devicePixelRatio || 1
      const pixelWidth = Math.max(1, Math.round(cssWidth * dpr))
      const pixelHeight = Math.max(1, Math.round(cssHeight * dpr))

      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth
        canvas.height = pixelHeight
      }

      context.setTransform(dpr, 0, 0, dpr, 0, 0)

      const width = cssWidth
      const height = cssHeight
      const dx = width / (maxPoint + 1)
      const dy = height / 7
      const l1 = dy * 1.5
      const l2 = dy * 4.25

      const countY = (v: number) => {
        const h = height
        if (v === 0) return h - 1.5
        if (v <= 10) return h - (v / 10) * dy
        if (v <= 100) return h - (v / 100 + 1) * dy
        if (v <= 1024) return h - (v / 1024 + 2) * dy
        if (v <= 10240) return h - (v / 10240 + 3) * dy
        if (v <= 102400) return h - (v / 102400 + 4) * dy
        if (v <= 1048576) return h - (v / 1048576 + 5) * dy
        if (v <= 10485760) return h - (v / 10485760 + 6) * dy
        return 2
      }

      const traceBezier = (points: Traffic[], valueKey: TrafficValueKey) => {
        if (points.length === 0) return
        const firstX = dx * -1 + 2
        const firstY = countY(points[0]?.[valueKey] ?? 0)
        context.moveTo(firstX, firstY)

        for (let i = 1; i < points.length; i++) {
          const p1x = dx * (i - 1) + 2
          const p1y = countY(points[i]?.[valueKey] ?? 0)
          const hasNext = i + 1 < points.length
          const p2x = hasNext ? dx * i + 2 : p1x
          const p2y = hasNext ? countY(points[i + 1]?.[valueKey] ?? 0) : p1y
          context.quadraticCurveTo(p1x, p1y, (p1x + p2x) / 2, (p1y + p2y) / 2)
        }
      }

      const traceLine = (points: Traffic[], valueKey: TrafficValueKey) => {
        if (points.length === 0) return
        context.moveTo(dx * -1, countY(points[0]?.[valueKey] ?? 0))
        for (let i = 1; i < points.length; i++) {
          context.lineTo(dx * (i - 1), countY(points[i]?.[valueKey] ?? 0))
        }
      }

      const drawSeries = (
        valueKey: TrafficValueKey,
        color: string,
        lineWidth: number,
        lineAlpha: number,
      ) => {
        if (list.length === 0) return

        // Soft vertical area gradient under the curve
        const gradient = context.createLinearGradient(0, 0, 0, height)
        gradient.addColorStop(0, alpha(color, 0.2))
        gradient.addColorStop(1, alpha(color, 0))

        context.save()
        context.beginPath()
        if (lineStyle) {
          traceBezier(list, valueKey)
        } else {
          traceLine(list, valueKey)
        }
        context.lineTo(width, height)
        context.lineTo(dx * -1, height)
        context.closePath()
        context.fillStyle = gradient
        context.fill()
        context.restore()

        context.save()
        context.beginPath()
        context.globalAlpha = lineAlpha
        context.lineWidth = lineWidth
        context.lineCap = 'round'
        context.lineJoin = 'round'
        context.strokeStyle = color
        if (lineStyle) {
          traceBezier(list, valueKey)
        } else {
          traceLine(list, valueKey)
        }
        context.stroke()
        context.restore()
      }

      context.clearRect(0, 0, width, height)

      // Dashed reference lines
      context.save()
      context.beginPath()
      context.globalAlpha = refLineAlpha
      context.lineWidth = refLineWidth
      context.setLineDash([3, 3])
      context.strokeStyle = refLineColor
      context.moveTo(0, l1)
      context.lineTo(width, l1)
      context.moveTo(0, l2)
      context.lineTo(width, l2)
      context.stroke()
      context.restore()

      drawSeries('up', upLineColor, upLineWidth, upLineAlpha)
      drawSeries('down', downLineColor, downLineWidth, downLineAlpha)
    }

    const requestDraw = (animate = false) => {
      if (animate) animationStartRef.current = performance.now()
      animation?.cancel()
      drawGraph()

      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

      if (reducedMotion) {
        animationStartRef.current = null
        return
      }

      const elapsed =
        animationStartRef.current === null
          ? 0
          : Math.min(
              performance.now() - animationStartRef.current,
              animationDurationMs,
            )
      animation = canvas.animate(
        [{ transform: 'translateX(0)' }, { transform: scrollTransform }],
        {
          duration: animationDurationMs,
          easing: 'cubic-bezier(0.2, 0, 0, 1)',
          fill: 'forwards',
        },
      )
      animation.currentTime = elapsed
      if (animationStartRef.current === null) animation.pause()
    }

    requestDrawRef.current = requestDraw
    requestDraw(false)

    if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
      resizeObserver = new ResizeObserver(() => requestDraw(false))
      resizeObserver.observe(canvas.parentElement)
    }

    return () => {
      if (requestDrawRef.current === requestDraw) {
        requestDrawRef.current = () => {}
      }
      resizeObserver?.disconnect()
      animation?.cancel()
    }
  }, [palette])

  return (
    <div style={{ width: '100%', height: '100%', overflow: 'hidden' }}>
      <canvas
        ref={canvasRef}
        style={{
          display: 'block',
          width: `${((maxPoint + 1) / maxPoint) * 100}%`,
          height: '100%',
        }}
      />
    </div>
  )
}
