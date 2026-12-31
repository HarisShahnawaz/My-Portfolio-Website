import React from 'react'
import { FaXmark, FaTrash } from 'react-icons/fa6'

const VisitorModal = ({
  visitorData,
  loading,
  error,
  onClose,
  onDeleteVisitor,
  deleting,
}) => {
  if (!visitorData && !loading && !error) return null

  return (
    <div
      className='fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4'
      onClick={onClose}
      role='dialog'
      aria-modal='true'
      aria-label='Visitor visit history'
    >
      <div
        className='w-full sm:max-w-2xl max-h-[88vh] bg-theme-card border border-theme-border rounded-t-2xl sm:rounded-2xl shadow-xl flex flex-col overflow-hidden'
        onClick={(e) => e.stopPropagation()}
      >
        <div className='flex items-center justify-between gap-3 px-5 py-4 border-b border-theme-border bg-theme-bg-sec'>
          <div className='min-w-0'>
            <h3 className='text-base font-bold font-orbitron text-theme-text'>
              Visitor History
            </h3>
            {visitorData?.visitor?.visitorId && (
              <p className='text-xs font-mono text-theme-text-muted truncate'>
                ID: {visitorData.visitor.visitorId}
              </p>
            )}
          </div>
          <button
            type='button'
            onClick={onClose}
            aria-label='Close visitor history'
            className='p-2 rounded-full border border-theme-border text-theme-text-sec hover:text-theme-text hover:border-theme-accent cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center'
          >
            <FaXmark />
          </button>
        </div>

        <div className='p-5 overflow-y-auto space-y-4'>
          {loading && (
            <p className='text-sm text-theme-text-muted py-8 text-center'>
              Loading visitor timeline...
            </p>
          )}

          {error && (
            <div className='p-3 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-500 text-sm'>
              {error}
            </div>
          )}

          {visitorData?.visitor && !loading && (
            <>
              <div className='grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs'>
                <div className='p-3 rounded-lg border border-theme-border bg-theme-bg-sec'>
                  <div className='text-theme-text-muted uppercase font-bold text-[10px]'>Location</div>
                  <div className='font-semibold text-theme-text mt-1 truncate'>
                    {visitorData.visitor.city}, {visitorData.visitor.country}
                  </div>
                </div>
                <div className='p-3 rounded-lg border border-theme-border bg-theme-bg-sec'>
                  <div className='text-theme-text-muted uppercase font-bold text-[10px]'>Device</div>
                  <div className='font-semibold text-theme-text mt-1 capitalize'>
                    {visitorData.visitor.deviceType} · {visitorData.visitor.os}
                  </div>
                </div>
                <div className='p-3 rounded-lg border border-theme-border bg-theme-bg-sec'>
                  <div className='text-theme-text-muted uppercase font-bold text-[10px]'>Browser</div>
                  <div className='font-semibold text-theme-text mt-1'>
                    {visitorData.visitor.browser}
                  </div>
                </div>
                <div className='p-3 rounded-lg border border-theme-border bg-theme-bg-sec'>
                  <div className='text-theme-text-muted uppercase font-bold text-[10px]'>Sessions</div>
                  <div className='font-semibold text-theme-accent mt-1'>
                    {visitorData.visitor.sessionCount} ({visitorData.visitor.totalEvents} events)
                  </div>
                </div>
              </div>

              <div className='space-y-2'>
                <h4 className='text-xs font-bold uppercase tracking-wider text-theme-text-muted'>
                  Recent Events
                </h4>
                {visitorData.events.length === 0 ? (
                  <p className='text-sm text-theme-text-muted'>No events found.</p>
                ) : (
                  <ul className='divide-y divide-theme-border border border-theme-border rounded-xl overflow-hidden'>
                    {visitorData.events.map((ev) => (
                      <li
                        key={ev._id}
                        className='px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs bg-theme-card'
                      >
                        <div className='flex items-center gap-2 min-w-0'>
                          <span className='px-2 py-0.5 rounded-full bg-theme-accent/10 border border-theme-accent/20 text-theme-accent font-mono text-[11px] shrink-0'>
                            {ev.eventType}
                          </span>
                          <span className='text-theme-text font-medium truncate'>
                            {ev.clickTarget || ev.section || ev.page}
                          </span>
                        </div>
                        <span className='text-theme-text-muted font-mono shrink-0'>
                          {ev.createdAt ? new Date(ev.createdAt).toLocaleString() : ''}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className='pt-2 flex justify-end'>
                <button
                  type='button'
                  disabled={deleting}
                  onClick={() => onDeleteVisitor(visitorData.visitor.visitorId)}
                  className='inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-rose-500/40 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-xs font-semibold cursor-pointer disabled:opacity-50 min-h-[38px]'
                >
                  <FaTrash className='text-[11px]' />
                  {deleting ? 'Deleting...' : 'Delete Visitor Data'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default VisitorModal
