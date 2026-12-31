import React, { useState } from 'react'

const VisitsChart = ({ timeline = [], days, onDaysChange }) => {
  const [hoverIndex, setHoverIndex] = useState(null)

  const maxVal = Math.max(
    1,
    ...timeline.map((d) => Math.max(d.visits || 0, d.uniqueVisitors || 0))
  )

  const width = 680
  const height = 210
  const padLeft = 34
  const padRight = 14
  const padTop = 16
  const padBottom = 28
  const innerW = width - padLeft - padRight
  const innerH = height - padTop - padBottom

  const count = timeline.length
  const slotW = count > 0 ? innerW / count : innerW
  const barW = Math.max(3, Math.min(18, slotW * 0.62))

  const activePoint =
    hoverIndex !== null && timeline[hoverIndex]
      ? timeline[hoverIndex]
      : timeline[timeline.length - 1] || null

  const labelStep = days <= 7 ? 1 : days <= 30 ? 5 : 15

  return (
    <div className='p-4 sm:p-6 rounded-xl border border-theme-border bg-theme-card shadow-xs'>
      <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4'>
        <div>
          <h2 className='text-lg font-bold font-orbitron text-theme-text'>
            Visits Over Time
          </h2>
          {activePoint ? (
            <p className='text-xs text-theme-text-sec mt-0.5'>
              <span className='font-mono font-semibold text-theme-text'>{activePoint.date}</span>
              {' · '}
              <span className='text-theme-accent font-semibold'>{activePoint.visits} visits</span>
              {' · '}
              <span>{activePoint.uniqueVisitors} unique</span>
            </p>
          ) : (
            <p className='text-xs text-theme-text-muted mt-0.5'>Daily pageviews &amp; unique visitors</p>
          )}
        </div>

        <div
          role='group'
          aria-label='Time range'
          className='inline-flex self-start sm:self-auto p-1 rounded-full border border-theme-border bg-theme-bg-sec'
        >
          {[7, 30, 90].map((d) => (
            <button
              key={d}
              type='button'
              onClick={() => onDaysChange(d)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer min-h-[34px] ${
                days === d
                  ? 'bg-theme-btn text-theme-btn-text'
                  : 'text-theme-text-sec hover:text-theme-text'
              }`}
            >
              {d}d
            </button>
          ))}
        </div>
      </div>

      {timeline.length === 0 ? (
        <div className='h-48 flex items-center justify-center text-sm text-theme-text-muted'>
          No visit timeline data yet.
        </div>
      ) : (
        <div className='w-full overflow-x-auto'>
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className='w-full min-w-[300px] h-48 sm:h-56 select-none'
            role='img'
            aria-label={`Visits chart over the last ${days} days`}
          >
            {/* Horizontal grid lines */}
            {[0, 0.5, 1].map((ratio) => {
              const y = padTop + innerH * (1 - ratio)
              const val = Math.round(maxVal * ratio)
              return (
                <g key={ratio}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={width - padRight}
                    y2={y}
                    stroke='var(--border-color)'
                    strokeDasharray='3 3'
                    strokeWidth='1'
                  />
                  <text
                    x={padLeft - 6}
                    y={y + 3}
                    textAnchor='end'
                    fontSize='10'
                    fill='var(--text-muted)'
                  >
                    {val}
                  </text>
                </g>
              )
            })}

            {/* Bars + x-axis labels */}
            {timeline.map((d, i) => {
              const barH = (d.visits / maxVal) * innerH
              const x = padLeft + i * slotW + (slotW - barW) / 2
              const y = padTop + innerH - barH
              const isSelected = hoverIndex === i

              return (
                <g
                  key={d.date}
                  onMouseEnter={() => setHoverIndex(i)}
                  onMouseLeave={() => setHoverIndex(null)}
                  onClick={() => setHoverIndex(i)}
                  className='cursor-pointer'
                >
                  {/* Invisible wider hit area for mobile touch */}
                  <rect
                    x={padLeft + i * slotW}
                    y={padTop}
                    width={slotW}
                    height={innerH + padBottom}
                    fill='transparent'
                  />
                  <rect
                    x={x}
                    y={Math.min(y, padTop + innerH - 2)}
                    width={barW}
                    height={Math.max(2, barH)}
                    rx='2'
                    fill='var(--accent-color)'
                    opacity={isSelected ? 1 : d.visits > 0 ? 0.72 : 0.2}
                  />
                  {(i % labelStep === 0 || i === count - 1) && (
                    <text
                      x={padLeft + i * slotW + slotW / 2}
                      y={height - 8}
                      textAnchor='middle'
                      fontSize='9.5'
                      fill='var(--text-muted)'
                    >
                      {d.date.slice(5)}
                    </text>
                  )}
                </g>
              )
            })}
          </svg>
        </div>
      )}
    </div>
  )
}

export default VisitsChart
