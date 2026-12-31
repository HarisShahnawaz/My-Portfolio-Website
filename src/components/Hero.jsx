import React, { useRef } from 'react'
import { FaArrowRight, FaGithub, FaLinkedin } from 'react-icons/fa6'
import { assets } from '../assets/assets'
import { motion, useReducedMotion } from 'framer-motion'
import HeroParallaxBg from './hero/HeroParallaxBg'
import { trackClick } from '../lib/tracker'

const Hero = () => {
  const shouldReduceMotion = useReducedMotion()
  const sectionRef = useRef(null)

  return (
    <motion.section
      ref={sectionRef}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      id='home'
      className='relative overflow-hidden min-h-[100svh] flex items-center pt-24 sm:pt-28 pb-12 px-4 sm:px-6'
    >
      <HeroParallaxBg containerRef={sectionRef} />

      <div className='relative z-10 w-full max-w-6xl mx-auto'>
        <div className='grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center'>

          {/* Image Section — Left on desktop, Top on mobile */}
          <div className='lg:col-span-5 flex justify-center lg:justify-start order-1'>
            <div className='relative w-64 h-64 sm:w-72 sm:h-72 lg:w-80 lg:h-80'>
              <div className='w-full h-full rounded-2xl overflow-hidden border-4 border-theme-border shadow-md bg-theme-card'>
                <img
                  className='w-full h-full object-cover object-top'
                  src={assets.profileImg}
                  alt='Haris Shahnawaz'
                  width='320'
                  height='320'
                  fetchPriority='high'
                  decoding='sync'
                />
              </div>

              {/* Experience badge */}
              <div className='pointer-events-none absolute -bottom-3 -right-3 px-3.5 py-2 rounded-xl border border-theme-border bg-theme-card/90 backdrop-blur-md shadow-xs'>
                <div className='text-lg font-bold text-theme-text leading-tight'>1+ Yr</div>
                <div className='text-xs text-theme-text-sec leading-tight'>Experience</div>
              </div>

              {/* Stack badge */}
              <div className='pointer-events-none absolute -top-3 -left-3 px-3.5 py-2 bg-theme-card border border-theme-border rounded-xl shadow-xs'>
                <div className='text-xs font-semibold text-theme-text'>MERN Stack</div>
              </div>
            </div>
          </div>

          {/* Text Section — Right on desktop, Bottom on mobile */}
          <div className='lg:col-span-7 text-center lg:text-left order-2'>

            {/* Badge */}
            <div className='inline-flex items-center gap-2 px-4 py-1.5 bg-theme-accent/10 border border-theme-accent/25 rounded-full text-theme-accent text-sm font-medium mb-5'>
              <span className={`w-2 h-2 bg-theme-accent rounded-full ${shouldReduceMotion ? '' : 'animate-pulse'}`}></span>
              Available for Internship
            </div>

            <h1 className='text-3xl sm:text-5xl md:text-6xl font-bold mb-4 leading-tight'>
              <span className='block text-theme-text font-orbitron'>Hi, I&apos;m Haris</span>
              <span className='block text-theme-accent font-orbitron text-2xl sm:text-3xl md:text-4xl mt-1'>
                MERN Stack Developer
              </span>
            </h1>

            <p className='text-base sm:text-lg text-theme-text-sec mb-7 max-w-xl mx-auto lg:mx-0 leading-relaxed'>
              I build full-stack web apps with <strong className='text-theme-text'>React</strong>,{' '}
              <strong className='text-theme-text'>TypeScript</strong>, <strong className='text-theme-text'>Node.js</strong>,{' '}
              <strong className='text-theme-text'>Express</strong> &amp; <strong className='text-theme-text'>MongoDB</strong> — now
              expanding into <strong className='text-theme-text'>Next.js</strong>.
            </p>

            {/* Buttons */}
            <div className='flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 sm:gap-4 w-full sm:w-auto mb-7'>
              <a
                href='#work'
                className='w-full sm:w-auto inline-flex gap-2 items-center justify-center px-8 py-3.5 bg-theme-btn rounded-full text-theme-btn-text hover:bg-theme-btn-hover hover:scale-[1.03] hover:shadow-md transition-all duration-500 cursor-pointer font-semibold min-h-[44px]'
              >
                View My Work
                <FaArrowRight />
              </a>
              <a
                href='#contact'
                className='w-full sm:w-auto inline-flex items-center justify-center gap-2 border border-theme-border rounded-full px-8 py-3.5 text-theme-text hover:border-theme-accent hover:bg-theme-bg-sec hover:scale-[1.03] hover:shadow-xs transition-all duration-500 cursor-pointer font-semibold min-h-[44px]'
              >
                Contact Me
                <FaArrowRight />
              </a>
            </div>

            {/* Social Links */}
            <div className='flex items-center justify-center lg:justify-start gap-4'>
              <a
                href='https://github.com/HarisShahnawaz'
                target='_blank'
                rel='noreferrer'
                aria-label='GitHub Profile'
                onClick={() => trackClick('github')}
                className='text-theme-text-muted hover:text-theme-text transition duration-300 p-1'
              >
                <FaGithub className='text-2xl' />
              </a>

              <a
                href='https://www.linkedin.com/in/harisshahnawaz/'
                target='_blank'
                rel='noreferrer'
                aria-label='LinkedIn Profile'
                onClick={() => trackClick('linkedin')}
                className='text-theme-text-muted hover:text-theme-accent transition duration-300 p-1'
              >
                <FaLinkedin className='text-2xl' />
              </a>
              <span className='w-px h-5 bg-theme-border'></span>
              <span className='text-sm text-theme-text-muted'>Based in Pakistan 🇵🇰</span>
            </div>

          </div>

        </div>
      </div>
    </motion.section>
  )
}

export default Hero
