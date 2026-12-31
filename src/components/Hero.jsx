import React from 'react'
import { FaArrowRight, FaGithub, FaLinkedin } from 'react-icons/fa6'
import { assets } from '../assets/assets'
import { motion, useReducedMotion } from 'framer-motion'

const Hero = () => {
  const shouldReduceMotion = useReducedMotion()

  return (
    <motion.section
      initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.5, ease: 'easeOut' }}
      id='home'
      className='min-h-[100svh] flex flex-col items-center justify-center pt-24 sm:pt-28 pb-12 px-4 sm:px-6'
    >
      <div className='w-full max-w-3xl mx-auto flex flex-col items-center text-center'>

        {/* Portrait on top */}
        <div className='mb-6 sm:mb-7 flex justify-center'>
          <div className={`relative w-44 h-44 sm:w-52 sm:h-52 ${shouldReduceMotion ? '' : 'floating'}`}>
            <div className='w-full h-full rounded-2xl overflow-hidden border-4 border-theme-border shadow-sm'>
              <img
                className='w-full h-full object-cover object-top'
                src={assets.profileImg}
                alt='Haris Shahnawaz'
                width='208'
                height='208'
                fetchPriority='high'
                decoding='sync'
              />
            </div>

            {/* Experience badge */}
            <div className='absolute -bottom-3 -right-3 px-3 py-1.5 rounded-xl border border-theme-border bg-theme-card/90 backdrop-blur-md shadow-xs'>
              <div className='text-sm font-bold text-theme-text leading-tight'>1+ Yr</div>
              <div className='text-[11px] text-theme-text-sec leading-tight'>Experience</div>
            </div>

            {/* Stack badge */}
            <div className='absolute -top-3 -left-3 px-3 py-1.5 bg-theme-card border border-theme-border rounded-xl shadow-xs'>
              <div className='text-xs font-semibold text-theme-text'>MERN Stack</div>
            </div>
          </div>
        </div>

        {/* Badge */}
        <div className='inline-flex items-center gap-2 px-4 py-1.5 bg-theme-accent/10 border border-theme-accent/25 rounded-full text-theme-accent text-sm font-medium mb-4'>
          <span className={`w-2 h-2 bg-theme-accent rounded-full ${shouldReduceMotion ? '' : 'animate-pulse'}`}></span>
          Available for Internship
        </div>

        {/* Name & Title */}
        <h1 className='text-3xl sm:text-5xl md:text-6xl font-bold mb-4 leading-tight'>
          <span className='block text-theme-text font-orbitron'>Hi, I&apos;m Haris</span>
          <span className='block text-theme-accent font-orbitron text-xl sm:text-3xl md:text-4xl mt-1'>
            MERN Stack Developer
          </span>
        </h1>

        {/* Short ~2-line Description */}
        <p className='text-base sm:text-lg text-theme-text-sec mb-7 max-w-xl mx-auto leading-relaxed'>
          I build full-stack web apps with <strong className='text-theme-text'>React</strong>,{' '}
          <strong className='text-theme-text'>TypeScript</strong>, <strong className='text-theme-text'>Node.js</strong>,{' '}
          <strong className='text-theme-text'>Express</strong> &amp; <strong className='text-theme-text'>MongoDB</strong> — now
          expanding into <strong className='text-theme-text'>Next.js</strong>.
        </p>

        {/* Buttons */}
        <div className='flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4 w-full sm:w-auto mb-7'>
          <a
            href='#work'
            className='w-full sm:w-auto inline-flex gap-2 items-center justify-center px-8 py-3.5 bg-theme-btn rounded-full text-theme-btn-text hover:bg-theme-btn-hover hover:scale-[1.03] hover:shadow-md transition-all duration-200 cursor-pointer font-semibold min-h-[44px]'
          >
            View My Work
            <FaArrowRight />
          </a>
          <a
            href='#contact'
            className='w-full sm:w-auto inline-flex items-center justify-center gap-2 border border-theme-border rounded-full px-8 py-3.5 text-theme-text hover:border-theme-accent hover:bg-theme-bg-sec hover:scale-[1.03] hover:shadow-xs transition-all duration-200 cursor-pointer font-semibold min-h-[44px]'
          >
            Contact Me
            <FaArrowRight />
          </a>
        </div>

        {/* Social Links */}
        <div className='flex items-center justify-center gap-4'>
          <a
            href='https://github.com/HarisShahnawaz'
            target='_blank'
            rel='noreferrer'
            aria-label='GitHub Profile'
            className='text-theme-text-muted hover:text-theme-text transition duration-300 p-1'
          >
            <FaGithub className='text-2xl' />
          </a>

          <a
            href='https://www.linkedin.com/in/harisshahnawaz/'
            target='_blank'
            rel='noreferrer'
            aria-label='LinkedIn Profile'
            className='text-theme-text-muted hover:text-theme-accent transition duration-300 p-1'
          >
            <FaLinkedin className='text-2xl' />
          </a>
          <span className='w-px h-5 bg-theme-border'></span>
          <span className='text-sm text-theme-text-muted'>Based in Pakistan 🇵🇰</span>
        </div>

      </div>
    </motion.section>
  )
}

export default Hero