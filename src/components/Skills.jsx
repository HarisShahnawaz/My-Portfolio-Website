import React from 'react'
import { techStackData } from '../assets/techStack'
import { useReducedMotion } from 'framer-motion'
import MernExplodedView from './skills/MernExplodedView'

const Skills = () => {
  const shouldReduceMotion = useReducedMotion()

  return (
    <div id='skills' className='py-20'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6'>

        {/* Header */}
        <div className='mb-12'>
          <h2 className='text-4xl sm:text-5xl font-bold mb-3 font-orbitron text-theme-text'>
            <span className='text-theme-accent font-orbitron'>Tech-</span>Stack
          </h2>
          <p className='text-lg text-theme-text-sec font-medium'>
            A collection of tools, libraries, and frameworks that I use to bring ideas to life.
          </p>
        </div>

        {/* Exploded MERN Architecture View */}
        <MernExplodedView />

        {/* Category sections */}
        <div className='space-y-10'>
          {techStackData.map((categoryGroup, catIndex) => (
            <div key={catIndex} className='space-y-5'>
              <h3 className='text-lg font-bold text-theme-text border-l-4 border-theme-accent pl-3 font-orbitron uppercase tracking-wider'>
                {categoryGroup.category}
              </h3>

              <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3'>
                {categoryGroup.skills.map((skill, idx) => {
                  const Icon = skill.icon
                  return (
                    <div
                      key={idx}
                      className={`flex items-center gap-2.5 p-3 bg-theme-card border border-theme-border rounded-lg shadow-xs hover:border-theme-border-focus transition-all duration-400 cursor-default ${
                        shouldReduceMotion ? '' : 'hover:-translate-y-0.5'
                      }`}
                    >
                      <div className='text-xl text-theme-accent flex-shrink-0'>
                        <Icon />
                      </div>
                      <span className='text-xs font-semibold text-theme-text truncate'>
                        {skill.name}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  )
}

export default Skills
