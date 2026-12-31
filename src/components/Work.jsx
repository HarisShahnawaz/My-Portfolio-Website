import React from 'react'
import { FaArrowRight, FaGithub } from 'react-icons/fa6'
import { projectData } from '../assets/assets'
import { motion, useReducedMotion } from 'framer-motion'
import { trackClick } from '../lib/tracker'

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.14,
    },
  },
}

const cardVariants = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
  },
}

const Work = () => {
  const shouldReduceMotion = useReducedMotion()

  return (
    <div id='work' className='py-20'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 py-6'>

        {/* Header */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className='mb-14'
        >
          <h2 className='text-4xl sm:text-5xl font-bold text-theme-text mb-4 font-orbitron'>
            Featured-
            <span className='text-theme-accent font-orbitron'>Projects</span>
          </h2>
          <p className='text-lg sm:text-xl text-theme-text-sec'>
            Building modern web experiences from idea to deployment.
          </p>
        </motion.div>

        {/* Uniform 4 + 4 Project Grid */}
        <motion.div
          variants={shouldReduceMotion ? undefined : containerVariants}
          initial={shouldReduceMotion ? false : 'hidden'}
          whileInView='visible'
          viewport={{ once: true, margin: '-80px' }}
          className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5'
        >
          {projectData.map((project) => (
            <motion.div
              key={project.title}
              variants={shouldReduceMotion ? undefined : cardVariants}
              whileHover={shouldReduceMotion ? undefined : { y: -5, transition: { duration: 0.45, ease: 'easeOut' } }}
              className='group rounded-xl overflow-hidden shadow-xs hover:shadow-md border border-theme-border hover:border-theme-border-focus flex flex-col bg-theme-card transition-all duration-500 ease-out'
            >
              <div className='relative h-44 flex items-center justify-center overflow-hidden border-b border-theme-border/60 bg-theme-bg-sec'>
                <img
                  className={`w-full h-full object-cover object-top ${
                    shouldReduceMotion ? '' : 'group-hover:scale-[1.04] transition-transform duration-700 ease-out'
                  }`}
                  src={project.image}
                  alt={project.title}
                  loading='lazy'
                  width='320'
                  height='176'
                  decoding='async'
                />
              </div>

              <div className='p-5 flex flex-col items-center text-center flex-grow'>
                <h3 className='text-lg font-bold mb-2 font-orbitron text-theme-text'>
                  {project.title}
                </h3>
                <p className='text-theme-text-sec text-xs sm:text-sm leading-relaxed flex-grow'>
                  {project.description}
                </p>

                {(project.problem?.trim() || project.solution?.trim()) && (
                  <div className='mt-3 w-full text-left text-xs space-y-1.5 p-2.5 rounded-lg bg-theme-bg-sec border border-theme-border/70'>
                    {project.problem?.trim() && (
                      <p className='text-theme-text-sec'>
                        <strong className='text-theme-text'>Problem:</strong> {project.problem}
                      </p>
                    )}
                    {project.solution?.trim() && (
                      <p className='text-theme-text-sec'>
                        <strong className='text-theme-text'>Solution:</strong> {project.solution}
                      </p>
                    )}
                  </div>
                )}

                {project.demoLogin?.trim() && (
                  <div className='mt-3 w-full text-left text-xs p-2.5 rounded-lg bg-theme-accent/5 border border-theme-accent/20 text-theme-text-sec'>
                    <strong className='text-theme-accent'>Demo Login:</strong> {project.demoLogin}
                  </div>
                )}

                {project.tech?.length > 0 && (
                  <div className='flex flex-wrap justify-center gap-1.5 mt-4 w-full'>
                    {project.tech.map((language, idx) => (
                      <span
                        key={idx}
                        className='px-2.5 py-0.5 bg-theme-accent/10 border border-theme-accent/15 text-theme-accent text-[11px] font-semibold rounded-full'
                      >
                        {language}
                      </span>
                    ))}
                  </div>
                )}

                <div className='flex items-center justify-center gap-4 mt-5'>
                  <a
                    href={project.link}
                    target='_blank'
                    rel='noreferrer'
                    onClick={() => trackClick(`project:${project.title}`)}
                    className='flex items-center gap-1.5 text-sm font-bold text-theme-accent hover:text-theme-accent-hover transition duration-300'
                  >
                    View Project <FaArrowRight className='text-xs' />
                  </a>
                  {project.github?.trim() && (
                    <a
                      href={project.github}
                      target='_blank'
                      rel='noreferrer'
                      onClick={() => trackClick(`project_github:${project.title}`)}
                      className='flex items-center gap-1.5 text-sm font-bold text-theme-text-sec hover:text-theme-text transition duration-300'
                    >
                      <FaGithub className='text-sm' /> GitHub
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

      </div>
    </div>
  )
}

export default Work
