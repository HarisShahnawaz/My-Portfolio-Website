import React, { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useTheme } from '../../context/useTheme'

const DitherBurst = () => {
  const shouldReduceMotion = useReducedMotion()
  const { burstCount } = useTheme()
  const canvasRef = useRef(null)

  useEffect(() => {
    if (shouldReduceMotion || burstCount === 0) return

    const canvas = canvasRef.current
    if (!canvas) return

    let rafId = null
    let cancelled = false
    const duration = 850
    const startTime = performance.now()

    const w = window.innerWidth
    const h = window.innerHeight
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const cellSize = w < 640 ? 22 : 26
    const cols = Math.ceil(w / cellSize)
    const rows = Math.ceil(h / cellSize)
    const originX = w * 0.85
    const originY = 40
    const maxDist = Math.hypot(w, h)

    // Precompute deterministic thresholds per cell so there is no rapid random flashing
    const cells = []
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = c * cellSize + cellSize / 2
        const cy = r * cellSize + cellSize / 2
        const distNorm = Math.hypot(cx - originX, cy - originY) / Math.max(maxDist, 1)
        const bayer = ((r % 2) * 2 + (c % 2)) * 0.15
        cells.push({
          x: c * cellSize,
          y: r * cellSize,
          threshold: distNorm * 0.65 + bayer * 0.35,
          accent: (r + c) % 3 === 0,
        })
      }
    }

    let accentColor = null
    let borderColor = null

    const draw = (now) => {
      if (cancelled || document.hidden) {
        ctx.clearRect(0, 0, w, h)
        return
      }

      if (!accentColor) {
        const styles = getComputedStyle(document.documentElement)
        accentColor = styles.getPropertyValue('--accent-color').trim() || '#0f766e'
        borderColor = styles.getPropertyValue('--border-color').trim() || '#27272a'
      }

      const elapsed = now - startTime
      const progress = Math.min(1, elapsed / duration)

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      // Smooth single-wave bell curve across the screen (no rapid flashing)
      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i]
        const local = 1 - Math.abs(progress - cell.threshold) * 2.8
        if (local <= 0) continue

        ctx.fillStyle = cell.accent ? accentColor : borderColor
        ctx.globalAlpha = Math.min(0.22, local * 0.22)
        const inset = (1 - local) * (cellSize * 0.3)
        const size = Math.max(2, cellSize - inset * 2)
        ctx.fillRect(cell.x + inset, cell.y + inset, size, size)
      }
      ctx.globalAlpha = 1

      if (progress < 1) {
        rafId = window.requestAnimationFrame(draw)
      } else {
        ctx.clearRect(0, 0, w, h)
      }
    }

    rafId = window.requestAnimationFrame(draw)

    return () => {
      cancelled = true
      if (rafId) window.cancelAnimationFrame(rafId)
      ctx.clearRect(0, 0, w, h)
    }
  }, [burstCount, shouldReduceMotion])

  if (shouldReduceMotion || burstCount === 0) return null

  return (
    <canvas
      ref={canvasRef}
      aria-hidden='true'
      className='pointer-events-none fixed inset-0 w-full h-full z-[60]'
    />
  )
}

export default DitherBurst
