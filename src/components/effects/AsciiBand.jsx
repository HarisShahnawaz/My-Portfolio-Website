import React, { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useTheme } from '../../context/useTheme'

const GLYPHS = ' .:-=+*#%@'

const AsciiBand = () => {
  const shouldReduceMotion = useReducedMotion()
  const { theme } = useTheme()
  const wrapperRef = useRef(null)
  const canvasRef = useRef(null)

  useEffect(() => {
    const wrapper = wrapperRef.current
    const canvas = canvasRef.current
    if (!wrapper || !canvas) return

    let rafId = null
    let isVisible = true
    let isTabActive = !document.hidden
    let t = 0
    let lastDraw = 0

    const drawFrame = (now = 0) => {
      rafId = null
      if (!isVisible || !isTabActive) return

      // Throttle to ~20fps for ultra-light CPU usage
      if (!shouldReduceMotion && now - lastDraw < 50) {
        rafId = window.requestAnimationFrame(drawFrame)
        return
      }
      lastDraw = now

      const rect = wrapper.getBoundingClientRect()
      const w = Math.max(200, Math.round(rect.width))
      const h = Math.max(56, Math.round(rect.height))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr)
        canvas.height = Math.round(h * dpr)
      }

      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      const styles = getComputedStyle(document.documentElement)
      const accent = styles.getPropertyValue('--accent-color').trim() || '#0f766e'
      const muted = styles.getPropertyValue('--text-muted').trim() || '#71717a'

      const cellW = 11
      const cellH = 14
      const cols = Math.ceil(w / cellW)
      const rows = Math.floor(h / cellH)

      ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
      ctx.textBaseline = 'middle'
      ctx.textAlign = 'center'

      for (let r = 0; r < rows; r++) {
        const y = r * cellH + cellH / 2 + 2
        for (let c = 0; c < cols; c++) {
          const wave =
            Math.sin(c * 0.22 + t + r * 0.7) * 0.5 +
            Math.cos(c * 0.11 - t * 0.7 + r * 1.1) * 0.5
          const norm = (wave + 1) / 2
          const idx = Math.min(GLYPHS.length - 1, Math.max(0, Math.floor(norm * (GLYPHS.length - 1))))
          const ch = GLYPHS[idx]
          if (ch === ' ') continue

          ctx.fillStyle = norm > 0.62 ? accent : muted
          ctx.globalAlpha = 0.16 + norm * 0.34
          ctx.fillText(ch, c * cellW + cellW / 2, y)
        }
      }
      ctx.globalAlpha = 1

      if (!shouldReduceMotion) {
        t += 0.025
        rafId = window.requestAnimationFrame(drawFrame)
      }
    }

    const wake = () => {
      if (shouldReduceMotion) {
        drawFrame(0)
      } else if (!rafId && isVisible && isTabActive) {
        rafId = window.requestAnimationFrame(drawFrame)
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true
        if (!isVisible && rafId) {
          window.cancelAnimationFrame(rafId)
          rafId = null
        } else if (isVisible && isTabActive) {
          wake()
        }
      },
      { threshold: 0.05 }
    )

    const onVisChange = () => {
      isTabActive = !document.hidden
      if (!isTabActive && rafId) {
        window.cancelAnimationFrame(rafId)
        rafId = null
      } else if (isTabActive && isVisible) {
        wake()
      }
    }

    const ro = new ResizeObserver(() => {
      drawFrame(performance.now())
    })

    observer.observe(wrapper)
    ro.observe(wrapper)
    document.addEventListener('visibilitychange', onVisChange)
    wake()

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      observer.disconnect()
      ro.disconnect()
      document.removeEventListener('visibilitychange', onVisChange)
    }
  }, [shouldReduceMotion, theme])

  return (
    <div
      ref={wrapperRef}
      aria-hidden='true'
      className='w-full h-14 sm:h-16 overflow-hidden border-t border-theme-border/60 bg-theme-bg select-none pointer-events-none'
    >
      <canvas ref={canvasRef} className='w-full h-full block' />
    </div>
  )
}

export default AsciiBand
