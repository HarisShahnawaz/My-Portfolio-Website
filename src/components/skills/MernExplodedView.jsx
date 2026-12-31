import React, { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { SiExpress, SiMongodb, SiNodedotjs, SiReact } from 'react-icons/si'

const LAYERS = [
  {
    name: 'React',
    label: 'Client UI & Interactive State',
    tier: 'Presentation Layer',
    icon: SiReact,
  },
  {
    name: 'Express',
    label: 'REST Routes & Middleware',
    tier: 'API Layer',
    icon: SiExpress,
  },
  {
    name: 'Node.js',
    label: 'Event-Driven Server Runtime',
    tier: 'Runtime Layer',
    icon: SiNodedotjs,
  },
  {
    name: 'MongoDB',
    label: 'Document Schema & Atlas Storage',
    tier: 'Data Layer',
    icon: SiMongodb,
  },
]

const ExplodedLayer = ({ layer, index, progress, shouldReduceMotion }) => {
  const Icon = layer.icon

  // Stacked tightly at scroll start (0), separating smoothly into an exploded stack by scroll progress 1
  const y = useTransform(progress, [0, 1], [-index * 16, index * 6])
  const scale = useTransform(progress, [0, 1], [1 - index * 0.025, 1])
  const rotateX = useTransform(progress, [0, 1], [12, 0])

  return (
    <motion.div
      style={
        shouldReduceMotion
          ? undefined
          : { y, scale, rotateX, transformPerspective: 900 }
      }
      className='relative flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5 sm:py-4 rounded-xl border border-theme-border bg-theme-card shadow-xs hover:border-theme-border-focus transition-colors duration-500'
    >
      <div className='flex items-center gap-3.5 min-w-0'>
        <div className='w-10 h-10 rounded-lg bg-theme-accent/10 border border-theme-accent/20 flex items-center justify-center shrink-0'>
          <Icon className='text-xl text-theme-accent' />
        </div>
        <div className='min-w-0'>
          <div className='flex items-center gap-2'>
            <span className='text-sm sm:text-base font-bold font-orbitron text-theme-text'>
              {layer.name}
            </span>
            <span className='text-[10px] font-mono font-semibold text-theme-accent px-2 py-0.5 rounded-full bg-theme-accent/10 border border-theme-accent/15'>
              0{index + 1}
            </span>
          </div>
          <p className='text-xs sm:text-sm text-theme-text-sec truncate'>
            {layer.label}
          </p>
        </div>
      </div>

      <span className='hidden sm:inline-block text-[11px] font-mono uppercase tracking-wider text-theme-text-muted shrink-0'>
        {layer.tier}
      </span>
    </motion.div>
  )
}

const MernExplodedView = () => {
  const shouldReduceMotion = useReducedMotion()
  const containerRef = useRef(null)

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 92%', 'end 35%'],
  })

  return (
    <div
      ref={containerRef}
      className='mb-12 p-4 sm:p-6 rounded-2xl border border-theme-border bg-theme-bg-sec/70'
    >
      <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5'>
        <div>
          <span className='text-xs font-bold uppercase tracking-widest text-theme-accent font-mono'>
            MERN Architecture
          </span>
          <h3 className='text-lg sm:text-xl font-bold font-orbitron text-theme-text mt-0.5'>
            Full-Stack Layer Breakdown
          </h3>
        </div>
        <span className='text-xs text-theme-text-muted'>
          {shouldReduceMotion ? '4 core layers' : 'Scroll to separate layers'}
        </span>
      </div>

      <div className='space-y-3 sm:space-y-3.5 pb-2'>
        {LAYERS.map((layer, index) => (
          <ExplodedLayer
            key={layer.name}
            layer={layer}
            index={index}
            progress={scrollYProgress}
            shouldReduceMotion={shouldReduceMotion}
          />
        ))}
      </div>
    </div>
  )
}

export default MernExplodedView
