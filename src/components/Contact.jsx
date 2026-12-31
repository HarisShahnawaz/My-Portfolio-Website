import React, { useState } from 'react'
import { FaArrowRight, FaGithub, FaLinkedin, FaEnvelope, FaLocationDot, FaRegClock } from 'react-icons/fa6'
import { motion } from 'framer-motion'
import emailjs from '@emailjs/browser'
import { trackClick, trackContactSubmit } from '../lib/tracker'

const contactInfo = [
  {
    icon: FaEnvelope,
    label: 'Email',
    value: 'harisshahnawaz97@gmail.com',
    href: 'mailto:harisshahnawaz97@gmail.com'
  },
  {
    icon: FaLocationDot,
    label: 'Location',
    value: 'Pakistan',
    href: null
  },
  {
    icon: FaRegClock,
    label: 'Availability',
    value: 'Open to freelance & full-time roles',
    href: null
  }
]

const socials = [
  {
    icon: FaGithub,
    label: 'GitHub',
    href: 'https://github.com/HarisShahnawaz',
    username: '@HarisShahnawaz'
  },
  {
    icon: FaLinkedin,
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/harisshahnawaz/',
    username: 'haris-shahnawaz'
  }
]

const initialFormState = {
  user_name: '',
  user_email: '',
  subject: '',
  message: ''
}

const COOLDOWN_MS = 30000

const Contact = () => {
  const [formData, setFormData] = useState(initialFormState)
  const [honeypot, setHoneypot] = useState('')
  const [status, setStatus] = useState('idle') // 'idle' | 'loading' | 'success' | 'error'
  const [feedback, setFeedback] = useState('')
  const [lastSubmittedAt, setLastSubmittedAt] = useState(0)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (status === 'error' || status === 'success') {
      setStatus('idle')
      setFeedback('')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    // Honeypot check: silently ignore automated bot submissions
    if (honeypot.trim() !== '') {
      setStatus('success')
      setFeedback('Message sent successfully!')
      setFormData(initialFormState)
      return
    }

    const trimmedName = formData.user_name.trim()
    const trimmedEmail = formData.user_email.trim()
    const trimmedSubject = formData.subject.trim()
    const trimmedMessage = formData.message.trim()

    if (!trimmedName || !trimmedEmail || !trimmedSubject || !trimmedMessage) {
      setStatus('error')
      setFeedback('Please fill in all required fields.')
      return
    }

    if (Date.now() - lastSubmittedAt < COOLDOWN_MS) {
      setStatus('error')
      setFeedback('Please wait a few seconds before sending another message.')
      return
    }

    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY

    if (!serviceId || !templateId || !publicKey) {
      setStatus('error')
      setFeedback('Contact service is not configured yet. Please email me directly at harisshahnawaz97@gmail.com.')
      return
    }

    setStatus('loading')
    setFeedback('')

    try {
      await emailjs.send(
        serviceId,
        templateId,
        {
          user_name: trimmedName,
          user_email: trimmedEmail,
          from_name: trimmedName,
          from_email: trimmedEmail,
          reply_to: trimmedEmail,
          subject: trimmedSubject,
          message: trimmedMessage
        },
        { publicKey }
      )

      setStatus('success')
      setFeedback('Thanks for reaching out! Your message has been sent.')
      setFormData(initialFormState)
      setLastSubmittedAt(Date.now())
      trackContactSubmit()
    } catch {
      setStatus('error')
      setFeedback('Failed to send message. Please try again or email harisshahnawaz97@gmail.com directly.')
    }
  }

  return (
    <div id='contact' className='py-20 bg-theme-bg-sec border-y border-theme-border/20'>
      <div className='max-w-7xl mx-auto px-6'>

        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.75 }}
          className='mb-14'
        >
          <h2 className='text-4xl lg:text-5xl font-bold mb-4 font-orbitron text-theme-text'>
            Get In- <span className='text-theme-accent font-orbitron'>Touch</span>
          </h2>
          <p className='text-theme-text-sec'>Have a project in mind or want to discuss potential opportunities?</p>
        </motion.div>

        {/* Two-column layout */}
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-14 items-start'>

          {/* Left — Form */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.85, delay: 0.15 }}
            className='flex flex-col'
          >
            <form className='flex flex-col gap-5 h-full' onSubmit={handleSubmit}>
              {/* Honeypot field for basic spam protection */}
              <div className='sr-only' aria-hidden='true'>
                <label htmlFor='contact-website'>Website</label>
                <input
                  id='contact-website'
                  name='website'
                  type='text'
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  tabIndex={-1}
                  autoComplete='off'
                />
              </div>

              <div className='grid grid-cols-1 sm:grid-cols-2 gap-5'>
                <div>
                  <label htmlFor='contact-name' className='block text-xs font-semibold text-theme-text-sec mb-1.5'>
                    Your Name
                  </label>
                  <input
                    id='contact-name'
                    name='user_name'
                    value={formData.user_name}
                    onChange={handleChange}
                    required
                    minLength={2}
                    maxLength={100}
                    autoComplete='name'
                    className='px-4 py-3 w-full border border-theme-border rounded-lg outline-hidden bg-theme-card text-theme-text placeholder:text-theme-text-muted focus:border-theme-border-focus focus:ring-1 focus:ring-theme-border-focus transition-all duration-200'
                    placeholder='Your Name'
                    type='text'
                  />
                </div>
                <div>
                  <label htmlFor='contact-email' className='block text-xs font-semibold text-theme-text-sec mb-1.5'>
                    Your Email
                  </label>
                  <input
                    id='contact-email'
                    name='user_email'
                    value={formData.user_email}
                    onChange={handleChange}
                    required
                    maxLength={150}
                    autoComplete='email'
                    className='px-4 py-3 w-full border border-theme-border rounded-lg outline-hidden bg-theme-card text-theme-text placeholder:text-theme-text-muted focus:border-theme-border-focus focus:ring-1 focus:ring-theme-border-focus transition-all duration-200'
                    placeholder='Your Email'
                    type='email'
                  />
                </div>
              </div>

              <div>
                <label htmlFor='contact-subject' className='block text-xs font-semibold text-theme-text-sec mb-1.5'>
                  Subject
                </label>
                <input
                  id='contact-subject'
                  name='subject'
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  minLength={2}
                  maxLength={150}
                  className='px-4 py-3 w-full border border-theme-border rounded-lg outline-hidden bg-theme-card text-theme-text placeholder:text-theme-text-muted focus:border-theme-border-focus focus:ring-1 focus:ring-theme-border-focus transition-all duration-200'
                  placeholder='Subject'
                  type='text'
                />
              </div>

              <div>
                <label htmlFor='contact-message' className='block text-xs font-semibold text-theme-text-sec mb-1.5'>
                  Message
                </label>
                <textarea
                  id='contact-message'
                  name='message'
                  value={formData.message}
                  onChange={handleChange}
                  required
                  minLength={10}
                  maxLength={2000}
                  className='px-4 py-3 w-full h-48 border border-theme-border rounded-lg outline-hidden bg-theme-card text-theme-text placeholder:text-theme-text-muted focus:border-theme-border-focus focus:ring-1 focus:ring-theme-border-focus transition-all duration-200 resize-none'
                  placeholder='Your Message'
                />
              </div>

              {status === 'success' && (
                <div
                  role='status'
                  className='px-4 py-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-sm font-medium'
                >
                  {feedback}
                </div>
              )}

              {status === 'error' && (
                <div
                  role='alert'
                  className='px-4 py-3 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-sm font-medium'
                >
                  {feedback}
                </div>
              )}

              <div>
                <button
                  type='submit'
                  disabled={status === 'loading'}
                  aria-busy={status === 'loading'}
                  className='flex items-center gap-2 px-8 py-4 bg-theme-btn text-theme-btn-text cursor-pointer hover:bg-theme-btn-hover hover:scale-[1.03] disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100 transition-all duration-200 rounded-full font-semibold shadow-xs min-h-[44px]'
                >
                  {status === 'loading' ? 'Sending...' : 'Send Message'}
                  <FaArrowRight className='text-sm' />
                </button>
              </div>
            </form>
          </motion.div>

          {/* Right — Info Panel */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.85, delay: 0.25 }}
            className='space-y-6'
          >
            {/* Availability badge */}
            <div className='flex items-center gap-2 mb-2'>
              <span className='w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse'></span>
              <span className='text-sm font-semibold text-emerald-500'>Currently available for new projects</span>
            </div>

            {/* Contact info cards */}
            <div className='space-y-4'>
              {contactInfo.map((item, i) => {
                const Icon = item.icon
                const content = (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.65, delay: 0.12 * i }}
                    className='flex items-start gap-4 p-5 bg-theme-card border border-theme-border rounded-xl hover:border-theme-border-focus transition-all duration-200 group'
                  >
                    <div className='w-10 h-10 rounded-lg bg-theme-accent/10 border border-theme-accent/20 flex items-center justify-center flex-shrink-0 group-hover:bg-theme-accent/20 transition-colors duration-200'>
                      <Icon className='text-theme-accent text-base' />
                    </div>
                    <div>
                      <div className='text-xs font-bold text-theme-text-muted uppercase tracking-widest mb-0.5'>{item.label}</div>
                      <div className='text-sm font-semibold text-theme-text'>{item.value}</div>
                    </div>
                  </motion.div>
                )
                return item.href
                  ? <a key={i} href={item.href}>{content}</a>
                  : <div key={i}>{content}</div>
              })}
            </div>

            {/* Social links */}
            <div className='pt-2'>
              <div className='text-xs font-bold text-theme-text-muted uppercase tracking-widest mb-4'>Find me on</div>
              <div className='flex flex-col gap-3'>
                {socials.map((s, i) => {
                  const Icon = s.icon
                  return (
                    <motion.a
                      key={i}
                      href={s.href}
                      target='_blank'
                      rel='noreferrer'
                      onClick={() => trackClick(s.label.toLowerCase())}
                      initial={{ opacity: 0, x: 10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.65, delay: 0.18 * i }}
                      className='flex items-center gap-4 p-4 bg-theme-card border border-theme-border rounded-xl hover:border-theme-border-focus hover:text-theme-accent transition-all duration-200 group'
                    >
                      <div className='w-9 h-9 rounded-lg bg-theme-accent/10 border border-theme-accent/20 flex items-center justify-center flex-shrink-0 group-hover:bg-theme-accent/20 transition-colors duration-200'>
                        <Icon className='text-theme-accent text-base' />
                      </div>
                      <div>
                        <div className='text-xs font-bold text-theme-text-muted uppercase tracking-widest'>{s.label}</div>
                        <div className='text-sm font-semibold text-theme-text group-hover:text-theme-accent transition-colors duration-200'>{s.username}</div>
                      </div>
                      <FaArrowRight className='ml-auto text-xs text-theme-text-muted group-hover:text-theme-accent transition-colors duration-200 -rotate-45' />
                    </motion.a>
                  )
                })}
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </div>
  )
}

export default Contact