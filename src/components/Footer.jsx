import React from 'react'
import { FaGithub, FaLinkedin, FaInstagram } from 'react-icons/fa6'
import { trackClick } from '../lib/tracker'

const Footer = () => {
  return (
    <footer className='py-12 border-t border-theme-border bg-theme-bg-sec/90 shadow-sm'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6'>
        <div className='flex flex-col md:flex-row items-center justify-between gap-6'>

          {/* Logo */}
          <span className='uppercase text-2xl font-bold text-theme-accent font-orbitron cursor-pointer hover:text-theme-accent-hover transition duration-300'>
            Haris-Shahnawaz
          </span>

          {/* Copyright */}
          <p className='text-sm text-theme-text-muted text-center'>
            © 2026 Haris Shahnawaz. All rights reserved.
          </p>

          {/* Social Icons */}
          <div className='flex space-x-3'>
            <a
              href='https://github.com/HarisShahnawaz'
              target='_blank'
              rel='noreferrer'
              aria-label='GitHub Profile'
              onClick={() => trackClick('github')}
              className='p-2 rounded-full border border-theme-border hover:border-theme-border-focus hover:bg-theme-bg transition duration-300'
            >
              <FaGithub className='text-xl text-theme-text-sec hover:text-theme-accent transition duration-300' />
            </a>
            <a
              href='https://www.linkedin.com/in/harisshahnawaz/'
              target='_blank'
              rel='noreferrer'
              aria-label='LinkedIn Profile'
              onClick={() => trackClick('linkedin')}
              className='p-2 rounded-full border border-theme-border hover:border-theme-border-focus hover:bg-theme-bg transition duration-300'
            >
              <FaLinkedin className='text-xl text-theme-text-sec hover:text-theme-accent transition duration-300' />
            </a>
            <a
              href='https://www.instagram.com/shahnawaz.haris/'
              target='_blank'
              rel='noreferrer'
              aria-label='Instagram Profile'
              onClick={() => trackClick('instagram')}
              className='p-2 rounded-full border border-theme-border hover:border-theme-border-focus hover:bg-theme-bg transition duration-300'
            >
              <FaInstagram className='text-xl text-theme-text-sec hover:text-theme-accent transition duration-300' />
            </a>
          </div>

        </div>

        <p className='mt-6 pt-5 border-t border-theme-border/50 text-center text-xs text-theme-text-muted max-w-3xl mx-auto leading-relaxed'>
          Privacy notice: This portfolio collects anonymous visit counts, section views, link clicks, device/browser info, and approximate country/city from network headers to understand traffic. Raw IP addresses and contact message contents are never stored in analytics, and records are automatically deleted after 90 days.
        </p>
      </div>
    </footer>
  )
}

export default Footer
