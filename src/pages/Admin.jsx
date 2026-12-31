import React, { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FaArrowLeft,
  FaDownload,
  FaMoon,
  FaRightFromBracket,
  FaRotateRight,
  FaSun,
  FaTrash,
} from 'react-icons/fa6'
import { useTheme } from '../context/useTheme'
import VisitsChart from '../components/admin/VisitsChart'
import VisitorModal from '../components/admin/VisitorModal'

const BreakdownCard = ({ title, items = [], labelKey = 'name', emptyText = 'No data yet.' }) => {
  const max = Math.max(1, ...items.map((item) => item.count || 0))

  return (
    <div className='p-4 sm:p-5 rounded-xl border border-theme-border bg-theme-card shadow-xs flex flex-col'>
      <h3 className='text-sm font-bold font-orbitron text-theme-text mb-3'>{title}</h3>
      {items.length === 0 ? (
        <p className='text-xs text-theme-text-muted py-4'>{emptyText}</p>
      ) : (
        <ul className='space-y-2.5'>
          {items.map((item, idx) => {
            const label =
              typeof labelKey === 'function' ? labelKey(item) : item[labelKey] || 'Unknown'
            const pct = Math.max(6, Math.round(((item.count || 0) / max) * 100))
            return (
              <li key={`${label}-${idx}`} className='space-y-1'>
                <div className='flex items-center justify-between gap-2 text-xs'>
                  <span className='text-theme-text font-medium truncate'>{label}</span>
                  <span className='font-mono font-semibold text-theme-accent shrink-0'>
                    {item.count}
                  </span>
                </div>
                <div className='h-1.5 w-full rounded-full bg-theme-bg-sec overflow-hidden'>
                  <div
                    className='h-full rounded-full bg-theme-accent'
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

const Admin = () => {
  const { theme, toggleTheme } = useTheme()

  // Auth state
  const [authChecking, setAuthChecking] = useState(true)
  const [adminUser, setAdminUser] = useState(null)
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginLoading, setLoginLoading] = useState(false)
  const [loginError, setLoginError] = useState('')

  // Dashboard state
  const [days, setDays] = useState(30)
  const [overview, setOverview] = useState(null)
  const [overviewLoading, setOverviewLoading] = useState(false)
  const [overviewError, setOverviewError] = useState('')

  // Activity table state
  const [activity, setActivity] = useState({ items: [], total: 0, page: 1, totalPages: 1 })
  const [activityLoading, setActivityLoading] = useState(false)
  const [activityPage, setActivityPage] = useState(1)
  const [filters, setFilters] = useState({
    eventType: '',
    deviceType: '',
    country: 'all',
    search: '',
  })

  // Login history state
  const [logins, setLogins] = useState({ items: [], total: 0, page: 1, totalPages: 1 })
  const [loginsPage, setLoginsPage] = useState(1)
  const [loginsLoading, setLoginsLoading] = useState(false)

  // Visitor modal state
  const [visitorData, setVisitorData] = useState(null)
  const [visitorLoading, setVisitorLoading] = useState(false)
  const [visitorError, setVisitorError] = useState('')
  const [deletingVisitor, setDeletingVisitor] = useState(false)

  // Delete confirmation state
  const [confirmDelete, setConfirmDelete] = useState(null) // null | 'visits' | 'logins'
  const [deleteBusy, setDeleteBusy] = useState(false)
  const [actionMsg, setActionMsg] = useState('')

  // Mark /admin as noindex dynamically
  useEffect(() => {
    const prevTitle = document.title
    document.title = 'Admin Analytics — Haris Shahnawaz'

    let meta = document.querySelector('meta[name="robots"]')
    const created = !meta
    if (!meta) {
      meta = document.createElement('meta')
      meta.setAttribute('name', 'robots')
      document.head.appendChild(meta)
    }
    const prevContent = meta.getAttribute('content')
    meta.setAttribute('content', 'noindex, nofollow')

    return () => {
      document.title = prevTitle
      if (created) {
        meta.remove()
      } else if (prevContent !== null) {
        meta.setAttribute('content', prevContent)
      } else {
        meta.removeAttribute('content')
      }
    }
  }, [])

  const checkSession = useCallback(async () => {
    setAuthChecking(true)
    try {
      const res = await fetch('/api/auth', { credentials: 'same-origin' })
      if (res.ok) {
        const data = await res.json()
        setAdminUser(data.admin || { email: 'Admin' })
      } else {
        setAdminUser(null)
      }
    } catch {
      setAdminUser(null)
    } finally {
      setAuthChecking(false)
    }
  }, [])

  useEffect(() => {
    checkSession()
  }, [checkSession])

  const fetchOverview = useCallback(async () => {
    if (!adminUser) return
    setOverviewLoading(true)
    setOverviewError('')
    try {
      const res = await fetch(`/api/admin?view=overview&days=${days}`, {
        credentials: 'same-origin',
      })
      if (res.status === 401) {
        setAdminUser(null)
        return
      }
      if (!res.ok) throw new Error('Failed to load analytics overview')
      const data = await res.json()
      setOverview(data)
    } catch (err) {
      setOverviewError(err.message || 'Unable to load analytics')
    } finally {
      setOverviewLoading(false)
    }
  }, [adminUser, days])

  const fetchActivity = useCallback(async () => {
    if (!adminUser) return
    setActivityLoading(true)
    try {
      const params = new URLSearchParams({
        view: 'activity',
        page: String(activityPage),
        limit: '15',
      })
      if (filters.eventType) params.set('eventType', filters.eventType)
      if (filters.deviceType) params.set('deviceType', filters.deviceType)
      if (filters.country && filters.country !== 'all') params.set('country', filters.country)
      if (filters.search.trim()) params.set('search', filters.search.trim())

      const res = await fetch(`/api/admin?${params.toString()}`, {
        credentials: 'same-origin',
      })
      if (res.status === 401) {
        setAdminUser(null)
        return
      }
      if (res.ok) {
        const data = await res.json()
        setActivity(data)
      }
    } catch {
      // Keep previous list on transient error
    } finally {
      setActivityLoading(false)
    }
  }, [adminUser, activityPage, filters])

  const fetchLogins = useCallback(async () => {
    if (!adminUser) return
    setLoginsLoading(true)
    try {
      const res = await fetch(`/api/admin?view=logins&page=${loginsPage}&limit=10`, {
        credentials: 'same-origin',
      })
      if (res.status === 401) {
        setAdminUser(null)
        return
      }
      if (res.ok) {
        const data = await res.json()
        setLogins(data)
      }
    } catch {
      // ignore
    } finally {
      setLoginsLoading(false)
    }
  }, [adminUser, loginsPage])

  useEffect(() => {
    if (adminUser) {
      fetchOverview()
    }
  }, [adminUser, fetchOverview])

  useEffect(() => {
    if (adminUser) {
      fetchActivity()
    }
  }, [adminUser, fetchActivity])

  useEffect(() => {
    if (adminUser) {
      fetchLogins()
    }
  }, [adminUser, fetchLogins])

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoginError('')
    setLoginLoading(true)
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          email: loginEmail.trim(),
          password: loginPassword,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        if (res.status === 404) {
          setLoginError("API route not found — run 'vercel dev' instead of 'npm run dev' locally.")
          return
        }
        setLoginError(data.error || 'Login failed')
        return
      }
      setLoginPassword('')
      setAdminUser(data.admin || { email: loginEmail.trim() })
    } catch {
      setLoginError('Network error while signing in')
    } finally {
      setLoginLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ action: 'logout' }),
      })
    } finally {
      setAdminUser(null)
      setOverview(null)
    }
  }

  const handleOpenVisitor = async (visitorId) => {
    setVisitorLoading(true)
    setVisitorError('')
    setVisitorData({ visitor: { visitorId }, events: [] })
    try {
      const res = await fetch(
        `/api/admin?view=visitor&visitorId=${encodeURIComponent(visitorId)}`,
        { credentials: 'same-origin' }
      )
      if (res.status === 401) {
        setAdminUser(null)
        setVisitorData(null)
        return
      }
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to load visitor')
      setVisitorData(data)
    } catch (err) {
      setVisitorError(err.message || 'Unable to load visitor history')
    } finally {
      setVisitorLoading(false)
    }
  }

  const handleDeleteVisitor = async (visitorId) => {
    setDeletingVisitor(true)
    try {
      const res = await fetch(
        `/api/admin?target=visitor&visitorId=${encodeURIComponent(visitorId)}`,
        { method: 'DELETE', credentials: 'same-origin' }
      )
      if (res.ok) {
        setVisitorData(null)
        setActionMsg('Visitor history deleted.')
        fetchOverview()
        fetchActivity()
      }
    } finally {
      setDeletingVisitor(false)
    }
  }

  const handleBulkDelete = async (target) => {
    setDeleteBusy(true)
    setActionMsg('')
    try {
      const res = await fetch(`/api/admin?target=${target}`, {
        method: 'DELETE',
        credentials: 'same-origin',
      })
      if (res.status === 401) {
        setAdminUser(null)
        return
      }
      const data = await res.json()
      if (res.ok) {
        setConfirmDelete(null)
        setActionMsg(`Deleted ${data.deletedCount ?? 0} ${target} record(s).`)
        if (target === 'visits') {
          fetchOverview()
          fetchActivity()
        } else {
          fetchLogins()
        }
      }
    } finally {
      setDeleteBusy(false)
    }
  }

  if (authChecking) {
    return (
      <div className='min-h-[100svh] bg-theme-bg text-theme-text flex items-center justify-center p-6'>
        <p className='text-sm text-theme-text-muted'>Verifying admin session...</p>
      </div>
    )
  }

  if (!adminUser) {
    return (
      <div className='min-h-[100svh] bg-theme-bg text-theme-text flex flex-col items-center justify-center px-4 py-10'>
        <div className='w-full max-w-md p-6 sm:p-8 rounded-2xl border border-theme-border bg-theme-card shadow-md'>
          <div className='flex items-center justify-between mb-6'>
            <div>
              <span className='text-xs font-mono uppercase tracking-widest text-theme-accent font-bold'>
                Private Area
              </span>
              <h1 className='text-2xl font-bold font-orbitron text-theme-text mt-1'>
                Admin Login
              </h1>
            </div>
            <button
              type='button'
              onClick={toggleTheme}
              aria-label='Toggle Theme'
              className='p-2.5 border border-theme-border rounded-full text-theme-text-sec hover:text-theme-accent bg-theme-bg-sec cursor-pointer w-10 h-10 flex items-center justify-center'
            >
              {theme === 'dark' ? <FaSun className='text-yellow-400' /> : <FaMoon />}
            </button>
          </div>

          <form onSubmit={handleLogin} className='space-y-4'>
            <div>
              <label htmlFor='admin-email' className='block text-xs font-semibold text-theme-text-sec mb-1.5'>
                Admin Email
              </label>
              <input
                id='admin-email'
                type='email'
                required
                autoComplete='username'
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder='admin@example.com'
                className='w-full px-4 py-3 rounded-lg border border-theme-border bg-theme-bg text-theme-text outline-hidden focus:border-theme-border-focus'
              />
            </div>

            <div>
              <label htmlFor='admin-password' className='block text-xs font-semibold text-theme-text-sec mb-1.5'>
                Password
              </label>
              <input
                id='admin-password'
                type='password'
                required
                autoComplete='current-password'
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder='••••••••••••'
                className='w-full px-4 py-3 rounded-lg border border-theme-border bg-theme-bg text-theme-text outline-hidden focus:border-theme-border-focus'
              />
            </div>

            {loginError && (
              <div
                role='alert'
                className='px-4 py-2.5 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-medium'
              >
                {loginError}
              </div>
            )}

            <button
              type='submit'
              disabled={loginLoading}
              className='w-full py-3.5 rounded-full bg-theme-btn text-theme-btn-text hover:bg-theme-btn-hover font-semibold cursor-pointer disabled:opacity-60 transition-colors min-h-[44px]'
            >
              {loginLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className='mt-6 pt-4 border-t border-theme-border text-center'>
            <Link
              to='/'
              className='inline-flex items-center gap-2 text-xs font-semibold text-theme-text-sec hover:text-theme-accent'
            >
              <FaArrowLeft /> Back to Portfolio
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const cards = overview?.cards || {
    totalVisits: 0,
    uniqueVisitors: 0,
    todayVisits: 0,
    returningVisitors: 0,
    contactSubmits: 0,
    resumeClicks: 0,
  }
  const b = overview?.breakdowns || {}
  const countryOptions = (b.countries || []).map((c) => c.name).filter(Boolean)

  return (
    <div className='min-h-[100svh] bg-theme-bg text-theme-text pb-16'>
      {/* Header */}
      <header className='sticky top-0 z-30 bg-theme-bg/90 backdrop-blur-md border-b border-theme-border'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3'>
          <div className='flex items-center gap-3 min-w-0'>
            <Link
              to='/'
              className='p-2 rounded-full border border-theme-border text-theme-text-sec hover:text-theme-accent bg-theme-bg-sec min-w-[40px] min-h-[40px] flex items-center justify-center'
              aria-label='Back to portfolio'
            >
              <FaArrowLeft className='text-sm' />
            </Link>
            <div className='min-w-0'>
              <h1 className='text-lg sm:text-xl font-bold font-orbitron text-theme-text truncate'>
                Portfolio Analytics
              </h1>
              <p className='text-[11px] text-theme-text-muted truncate'>
                Signed in as {adminUser.email}
              </p>
            </div>
          </div>

          <div className='flex items-center gap-2 flex-wrap'>
            <button
              type='button'
              onClick={() => {
                fetchOverview()
                fetchActivity()
                fetchLogins()
              }}
              className='inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-theme-border bg-theme-bg-sec text-xs font-semibold text-theme-text hover:border-theme-accent cursor-pointer min-h-[40px]'
            >
              <FaRotateRight className={overviewLoading ? 'animate-spin' : ''} />
              <span className='hidden sm:inline'>Refresh</span>
            </button>

            <a
              href={`/api/admin?view=export&days=${days}`}
              className='inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-theme-border bg-theme-bg-sec text-xs font-semibold text-theme-text hover:border-theme-accent min-h-[40px]'
            >
              <FaDownload />
              <span className='hidden sm:inline'>Export CSV</span>
            </a>

            <button
              type='button'
              onClick={toggleTheme}
              aria-label='Toggle Theme'
              className='p-2 border border-theme-border rounded-lg text-theme-text-sec hover:text-theme-accent bg-theme-bg-sec cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center'
            >
              {theme === 'dark' ? <FaSun className='text-yellow-400' /> : <FaMoon />}
            </button>

            <button
              type='button'
              onClick={handleLogout}
              className='inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-theme-btn text-theme-btn-text hover:bg-theme-btn-hover text-xs font-semibold cursor-pointer min-h-[40px]'
            >
              <FaRightFromBracket />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className='max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6'>
        {actionMsg && (
          <div
            role='status'
            className='px-4 py-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs sm:text-sm font-medium flex items-center justify-between gap-2'
          >
            <span>{actionMsg}</span>
            <button
              type='button'
              onClick={() => setActionMsg('')}
              className='underline text-xs cursor-pointer'
            >
              Dismiss
            </button>
          </div>
        )}

        {overviewError && (
          <div
            role='alert'
            className='px-4 py-3 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-sm flex items-center justify-between gap-3'
          >
            <span>{overviewError}</span>
            <button
              type='button'
              onClick={fetchOverview}
              className='px-3 py-1 rounded-lg border border-rose-500/40 text-xs font-semibold cursor-pointer'
            >
              Retry
            </button>
          </div>
        )}

        {/* Summary KPI Cards */}
        <section className='grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4'>
          {[
            { label: `Total Visits (${days}d)`, value: cards.totalVisits },
            { label: `Unique Visitors (${days}d)`, value: cards.uniqueVisitors },
            { label: 'Today (UTC)', value: cards.todayVisits },
            { label: 'Returning Visitors', value: cards.returningVisitors },
          ].map((stat) => (
            <div
              key={stat.label}
              className='p-4 sm:p-5 rounded-xl border border-theme-border bg-theme-card shadow-xs'
            >
              <div className='text-[11px] font-bold uppercase tracking-wider text-theme-text-muted'>
                {stat.label}
              </div>
              <div className='text-2xl sm:text-3xl font-bold font-orbitron text-theme-accent mt-2'>
                {overviewLoading && !overview ? '—' : stat.value}
              </div>
            </div>
          ))}
        </section>

        {/* Visits Over Time Chart */}
        <VisitsChart
          timeline={overview?.timeline || []}
          days={days}
          onDaysChange={(nextDays) => setDays(nextDays)}
        />

        {/* Breakdowns Grid */}
        <section className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'>
          <BreakdownCard title='Countries' items={b.countries} />
          <BreakdownCard
            title='Top Cities'
            items={b.cities}
            labelKey={(item) => `${item.city || 'Unknown'}, ${item.country || 'Unknown'}`}
          />
          <BreakdownCard title='Devices' items={b.devices} />
          <BreakdownCard title='Operating Systems' items={b.os} />
          <BreakdownCard title='Browsers' items={b.browsers} />
          <BreakdownCard title='Referrers' items={b.referrers} />
        </section>

        {/* Clicks & Engagement */}
        <section className='grid grid-cols-1 lg:grid-cols-3 gap-4'>
          <BreakdownCard
            title='Most Clicked Projects'
            items={b.topProjects}
            emptyText='No project link clicks yet.'
          />
          <BreakdownCard
            title='Social Link Clicks'
            items={b.socialClicks}
            emptyText='No social link clicks yet.'
          />
          <div className='p-4 sm:p-5 rounded-xl border border-theme-border bg-theme-card shadow-xs space-y-4'>
            <h3 className='text-sm font-bold font-orbitron text-theme-text'>
              Key Conversions ({days}d)
            </h3>
            <div className='grid grid-cols-2 gap-3'>
              <div className='p-3.5 rounded-lg bg-theme-bg-sec border border-theme-border'>
                <div className='text-[11px] font-semibold text-theme-text-muted uppercase'>
                  Resume Clicks
                </div>
                <div className='text-2xl font-bold font-orbitron text-theme-accent mt-1'>
                  {cards.resumeClicks}
                </div>
              </div>
              <div className='p-3.5 rounded-lg bg-theme-bg-sec border border-theme-border'>
                <div className='text-[11px] font-semibold text-theme-text-muted uppercase'>
                  Form Submits
                </div>
                <div className='text-2xl font-bold font-orbitron text-theme-accent mt-1'>
                  {cards.contactSubmits}
                </div>
              </div>
            </div>
            <BreakdownCard
              title='Section Views'
              items={b.sections}
              emptyText='No section views recorded yet.'
            />
          </div>
        </section>

        {/* Paginated Activity Table + Filters */}
        <section className='p-4 sm:p-6 rounded-xl border border-theme-border bg-theme-card shadow-xs space-y-4'>
          <div className='flex flex-col lg:flex-row lg:items-center justify-between gap-3'>
            <div>
              <h2 className='text-lg font-bold font-orbitron text-theme-text'>
                Activity Log
              </h2>
              <p className='text-xs text-theme-text-muted'>
                Click any visitor ID to inspect their session history ({activity.total} events)
              </p>
            </div>

            <div className='grid grid-cols-1 sm:grid-cols-2 lg:flex items-center gap-2'>
              <input
                type='search'
                value={filters.search}
                onChange={(e) => {
                  setActivityPage(1)
                  setFilters((f) => ({ ...f, search: e.target.value }))
                }}
                placeholder='Search visitor, target, city...'
                aria-label='Search activity'
                className='px-3 py-2 rounded-lg border border-theme-border bg-theme-bg text-xs text-theme-text outline-hidden focus:border-theme-border-focus min-h-[38px]'
              />
              <select
                value={filters.eventType}
                onChange={(e) => {
                  setActivityPage(1)
                  setFilters((f) => ({ ...f, eventType: e.target.value }))
                }}
                aria-label='Filter by event type'
                className='px-3 py-2 rounded-lg border border-theme-border bg-theme-bg text-xs text-theme-text outline-hidden focus:border-theme-border-focus min-h-[38px]'
              >
                <option value=''>All Events</option>
                <option value='pageview'>Pageviews</option>
                <option value='section_view'>Section Views</option>
                <option value='click'>Clicks</option>
                <option value='contact_submit'>Contact Submits</option>
              </select>
              <select
                value={filters.deviceType}
                onChange={(e) => {
                  setActivityPage(1)
                  setFilters((f) => ({ ...f, deviceType: e.target.value }))
                }}
                aria-label='Filter by device type'
                className='px-3 py-2 rounded-lg border border-theme-border bg-theme-bg text-xs text-theme-text outline-hidden focus:border-theme-border-focus min-h-[38px]'
              >
                <option value=''>All Devices</option>
                <option value='phone'>Phone</option>
                <option value='tablet'>Tablet</option>
                <option value='laptop'>Laptop</option>
              </select>
              <select
                value={filters.country}
                onChange={(e) => {
                  setActivityPage(1)
                  setFilters((f) => ({ ...f, country: e.target.value }))
                }}
                aria-label='Filter by country'
                className='px-3 py-2 rounded-lg border border-theme-border bg-theme-bg text-xs text-theme-text outline-hidden focus:border-theme-border-focus min-h-[38px]'
              >
                <option value='all'>All Countries</option>
                {countryOptions.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {activityLoading ? (
            <p className='text-sm text-theme-text-muted py-8 text-center'>Loading activity...</p>
          ) : activity.items.length === 0 ? (
            <p className='text-sm text-theme-text-muted py-8 text-center'>
              No matching activity found.
            </p>
          ) : (
            <div className='overflow-x-auto'>
              <table className='w-full text-left text-xs border-collapse min-w-[680px]'>
                <thead>
                  <tr className='border-b border-theme-border text-theme-text-muted uppercase tracking-wider text-[10px]'>
                    <th className='py-2.5 pr-3'>Time</th>
                    <th className='py-2.5 pr-3'>Visitor</th>
                    <th className='py-2.5 pr-3'>Event</th>
                    <th className='py-2.5 pr-3'>Detail</th>
                    <th className='py-2.5 pr-3'>Location</th>
                    <th className='py-2.5 pr-3'>Device</th>
                    <th className='py-2.5'>Referrer</th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-theme-border/60'>
                  {activity.items.map((item) => (
                    <tr key={item._id} className='hover:bg-theme-bg-sec/60'>
                      <td className='py-2.5 pr-3 font-mono text-theme-text-muted whitespace-nowrap'>
                        {item.createdAt ? new Date(item.createdAt).toLocaleString() : ''}
                      </td>
                      <td className='py-2.5 pr-3'>
                        <button
                          type='button'
                          onClick={() => handleOpenVisitor(item.visitorId)}
                          className='font-mono text-theme-accent hover:underline cursor-pointer'
                        >
                          {item.visitorId.slice(0, 8)}…
                        </button>
                      </td>
                      <td className='py-2.5 pr-3'>
                        <span className='px-2 py-0.5 rounded-full bg-theme-accent/10 border border-theme-accent/15 text-theme-accent font-mono text-[11px]'>
                          {item.eventType}
                        </span>
                      </td>
                      <td className='py-2.5 pr-3 text-theme-text max-w-[180px] truncate'>
                        {item.clickTarget || item.section || item.page}
                      </td>
                      <td className='py-2.5 pr-3 text-theme-text-sec whitespace-nowrap'>
                        {item.city}, {item.country}
                      </td>
                      <td className='py-2.5 pr-3 text-theme-text-sec capitalize whitespace-nowrap'>
                        {item.deviceType} · {item.browser}
                      </td>
                      <td className='py-2.5 text-theme-text-muted max-w-[140px] truncate'>
                        {item.referrer || 'direct'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className='flex items-center justify-between pt-2 border-t border-theme-border/60 text-xs'>
            <span className='text-theme-text-muted'>
              Page {activity.page} of {activity.totalPages}
            </span>
            <div className='flex items-center gap-2'>
              <button
                type='button'
                disabled={activityPage <= 1}
                onClick={() => setActivityPage((p) => Math.max(1, p - 1))}
                className='px-3 py-1.5 rounded-lg border border-theme-border text-theme-text disabled:opacity-40 cursor-pointer min-h-[34px]'
              >
                Prev
              </button>
              <button
                type='button'
                disabled={activityPage >= activity.totalPages}
                onClick={() => setActivityPage((p) => p + 1)}
                className='px-3 py-1.5 rounded-lg border border-theme-border text-theme-text disabled:opacity-40 cursor-pointer min-h-[34px]'
              >
                Next
              </button>
            </div>
          </div>
        </section>

        {/* Admin Login History */}
        <section className='p-4 sm:p-6 rounded-xl border border-theme-border bg-theme-card shadow-xs space-y-4'>
          <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-2'>
            <div>
              <h2 className='text-lg font-bold font-orbitron text-theme-text'>
                Admin Login History
              </h2>
              <p className='text-xs text-theme-text-muted'>
                All sign-in attempts ({logins.total} recorded)
              </p>
            </div>
          </div>

          {loginsLoading ? (
            <p className='text-sm text-theme-text-muted py-6 text-center'>Loading login attempts...</p>
          ) : logins.items.length === 0 ? (
            <p className='text-sm text-theme-text-muted py-6 text-center'>No login attempts recorded yet.</p>
          ) : (
            <div className='overflow-x-auto'>
              <table className='w-full text-left text-xs border-collapse min-w-[580px]'>
                <thead>
                  <tr className='border-b border-theme-border text-theme-text-muted uppercase tracking-wider text-[10px]'>
                    <th className='py-2.5 pr-3'>Time</th>
                    <th className='py-2.5 pr-3'>Status</th>
                    <th className='py-2.5 pr-3'>Reason</th>
                    <th className='py-2.5 pr-3'>Location</th>
                    <th className='py-2.5'>Device</th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-theme-border/60'>
                  {logins.items.map((attempt) => (
                    <tr key={attempt._id}>
                      <td className='py-2.5 pr-3 font-mono text-theme-text-muted whitespace-nowrap'>
                        {attempt.createdAt ? new Date(attempt.createdAt).toLocaleString() : ''}
                      </td>
                      <td className='py-2.5 pr-3'>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                            attempt.success
                              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                              : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {attempt.success ? 'Success' : 'Failed'}
                        </span>
                      </td>
                      <td className='py-2.5 pr-3 font-mono text-theme-text-sec'>
                        {attempt.reason || '—'}
                      </td>
                      <td className='py-2.5 pr-3 text-theme-text-sec'>
                        {attempt.city}, {attempt.country}
                      </td>
                      <td className='py-2.5 text-theme-text-muted capitalize'>
                        {attempt.deviceType} · {attempt.os} · {attempt.browser}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {logins.totalPages > 1 && (
            <div className='flex items-center justify-between pt-2 border-t border-theme-border/60 text-xs'>
              <span className='text-theme-text-muted'>
                Page {logins.page} of {logins.totalPages}
              </span>
              <div className='flex items-center gap-2'>
                <button
                  type='button'
                  disabled={loginsPage <= 1}
                  onClick={() => setLoginsPage((p) => Math.max(1, p - 1))}
                  className='px-3 py-1.5 rounded-lg border border-theme-border text-theme-text disabled:opacity-40 cursor-pointer min-h-[34px]'
                >
                  Prev
                </button>
                <button
                  type='button'
                  disabled={loginsPage >= logins.totalPages}
                  onClick={() => setLoginsPage((p) => p + 1)}
                  className='px-3 py-1.5 rounded-lg border border-theme-border text-theme-text disabled:opacity-40 cursor-pointer min-h-[34px]'
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Data Management */}
        <section className='p-4 sm:p-6 rounded-xl border border-theme-border bg-theme-card shadow-xs space-y-3'>
          <h2 className='text-base font-bold font-orbitron text-theme-text'>
            Data Management
          </h2>
          <p className='text-xs text-theme-text-muted'>
            Analytics records auto-expire after 90 days. You can also export or delete stored records manually.
          </p>

          <div className='flex flex-wrap items-center gap-3 pt-1'>
            <a
              href={`/api/admin?view=export&days=${days}`}
              className='inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-theme-border bg-theme-bg-sec text-xs font-semibold text-theme-text hover:border-theme-accent min-h-[40px]'
            >
              <FaDownload /> Export {days}d CSV
            </a>

            {confirmDelete === 'visits' ? (
              <div className='inline-flex items-center gap-2'>
                <button
                  type='button'
                  disabled={deleteBusy}
                  onClick={() => handleBulkDelete('visits')}
                  className='px-4 py-2.5 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer disabled:opacity-50 min-h-[40px]'
                >
                  {deleteBusy ? 'Deleting...' : 'Confirm Delete All Visits'}
                </button>
                <button
                  type='button'
                  onClick={() => setConfirmDelete(null)}
                  className='px-3 py-2.5 rounded-lg border border-theme-border text-xs text-theme-text-sec cursor-pointer min-h-[40px]'
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type='button'
                onClick={() => setConfirmDelete('visits')}
                className='inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-rose-500/40 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-xs font-semibold cursor-pointer min-h-[40px]'
              >
                <FaTrash /> Delete Visit Data
              </button>
            )}

            {confirmDelete === 'logins' ? (
              <div className='inline-flex items-center gap-2'>
                <button
                  type='button'
                  disabled={deleteBusy}
                  onClick={() => handleBulkDelete('logins')}
                  className='px-4 py-2.5 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer disabled:opacity-50 min-h-[40px]'
                >
                  {deleteBusy ? 'Deleting...' : 'Confirm Clear Login Logs'}
                </button>
                <button
                  type='button'
                  onClick={() => setConfirmDelete(null)}
                  className='px-3 py-2.5 rounded-lg border border-theme-border text-xs text-theme-text-sec cursor-pointer min-h-[40px]'
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type='button'
                onClick={() => setConfirmDelete('logins')}
                className='inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-rose-500/40 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-xs font-semibold cursor-pointer min-h-[40px]'
              >
                <FaTrash /> Clear Login History
              </button>
            )}
          </div>
        </section>
      </main>

      <VisitorModal
        visitorData={visitorData}
        loading={visitorLoading}
        error={visitorError}
        onClose={() => setVisitorData(null)}
        onDeleteVisitor={handleDeleteVisitor}
        deleting={deletingVisitor}
      />
    </div>
  )
}

export default Admin
