import React, { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'

const HeroParallaxBg = ({ containerRef }) => {
  const shouldReduceMotion = useReducedMotion()
  const layerBackRef = useRef(null)
  const layerMidRef = useRef(null)
  const layerFrontRef = useRef(null)

  useEffect(() => {
    if (shouldReduceMotion) return

    const container = containerRef?.current
    if (!container) return

    let isVisible = true
    let isTabActive = !document.hidden
    let rafId = null
    let targetX = 0
    let targetY = 0
    let currentX = 0
    let currentY = 0
    let scrollOffset = 0

    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches

    const applyTransforms = (x, y) => {
      if (layerBackRef.current) {
        layerBackRef.current.style.transform = `translate3d(${(x * 12).toFixed(2)}px, ${(y * 12).toFixed(2)}px, 0)`
      }
      if (layerMidRef.current) {
        layerMidRef.current.style.transform = `translate3d(${(x * -20).toFixed(2)}px, ${(y * -18).toFixed(2)}px, 0)`
      }
      if (layerFrontRef.current) {
        layerFrontRef.current.style.transform = `translate3d(${(x * 26).toFixed(2)}px, ${(y * 24).toFixed(2)}px, 0)`
      }
    }

    const tick = () => {
      rafId = null
      if (!isVisible || !isTabActive) return

      currentX += (targetX - currentX) * 0.045
      currentY += (targetY - currentY) * 0.045
      applyTransforms(currentX, currentY + scrollOffset)

      if (Math.abs(targetX - currentX) > 0.002 || Math.abs(targetY - currentY) > 0.002) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    const scheduleTick = () => {
      if (!rafId && isVisible && isTabActive) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    const handlePointerMove = (e) => {
      if (isCoarsePointer || !isVisible || !isTabActive) return
      const rect = container.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      targetX = (e.clientX - rect.left) / rect.width - 0.5
      targetY = (e.clientY - rect.top) / rect.height - 0.5
      scheduleTick()
    }

    const handlePointerLeave = () => {
      if (isCoarsePointer) return
      targetX = 0
      targetY = 0
      scheduleTick()
    }

    const handleScroll = () => {
      if (!isVisible || !isTabActive) return
      const rect = container.getBoundingClientRect()
      const progress = Math.max(-1, Math.min(1, -rect.top / Math.max(window.innerHeight, 1)))
      scrollOffset = isCoarsePointer ? progress * 0.85 : progress * 0.35
      scheduleTick()
    }

    const handleVisibilityChange = () => {
      isTabActive = !document.hidden
      if (!isTabActive && rafId) {
        window.cancelAnimationFrame(rafId)
        rafId = null
      } else if (isTabActive && isVisible) {
        scheduleTick()
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true
        if (!isVisible && rafId) {
          window.cancelAnimationFrame(rafId)
          rafId = null
        } else if (isVisible && isTabActive) {
          scheduleTick()
        }
      },
      { threshold: 0.05 }
    )

    observer.observe(container)
    if (!isCoarsePointer) {
      container.addEventListener('pointermove', handlePointerMove, { passive: true })
      container.addEventListener('pointerleave', handlePointerLeave, { passive: true })
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      observer.disconnect()
      container.removeEventListener('pointermove', handlePointerMove)
      container.removeEventListener('pointerleave', handlePointerLeave)
      window.removeEventListener('scroll', handleScroll)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [containerRef, shouldReduceMotion])

  return (
    <div
      aria-hidden='true'
      className='pointer-events-none absolute inset-0 overflow-hidden select-none z-0'
    >
      {/* Back depth layer: subtle grid */}
      <div
        ref={layerBackRef}
        className='absolute -inset-8 opacity-[0.35] dark:opacity-[0.22] will-change-transform'
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, var(--border-color) 1px, transparent 0)',
          backgroundSize: '32px 32px',
        }}
      />

      {/* Mid depth layer: soft theme accent halos kept away from center text contrast */}
      <div
        ref={layerMidRef}
        className='absolute inset-0 will-change-transform'
      >
        <div
          className='absolute -top-24 -left-24 w-72 h-72 sm:w-96 sm:h-96 rounded-full blur-3xl opacity-[0.12] dark:opacity-[0.16]'
          style={{ backgroundColor: 'var(--accent-color)' }}
        />
        <div
          className='absolute -bottom-24 -right-24 w-72 h-72 sm:w-96 sm:h-96 rounded-full blur-3xl opacity-[0.10] dark:opacity-[0.14]'
          style={{ backgroundColor: 'var(--border-focus)' }}
        />
      </div>

      {/* Front depth layer: crisp geometric rings */}
      <div
        ref={layerFrontRef}
        className='absolute inset-0 will-change-transform'
      >
        <div className='hidden sm:block absolute top-24 right-[10%] w-24 h-24 rounded-2xl border border-theme-border/60 rotate-12 opacity-60' />
        <div className='hidden sm:block absolute bottom-24 left-[10%] w-16 h-16 rounded-full border border-theme-accent/25 opacity-70' />
      </div>
    </div>
  )
}

export default HeroParallaxBg
