const VISITOR_KEY = 'portfolio_vid'
const SESSION_KEY = 'portfolio_sid'
const seenSections = new Set()

function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`
}

function getOrCreateStorageId(storage, key) {
  try {
    let val = storage.getItem(key)
    if (!val || !/^[a-zA-Z0-9_-]{8,64}$/.test(val)) {
      val = generateId()
      storage.setItem(key, val)
    }
    return val
  } catch {
    return generateId()
  }
}

function shouldSkipTracking() {
  if (typeof window === 'undefined') return true
  if (window.location.pathname.startsWith('/admin')) return true
  return false
}

export function trackEvent(eventType, details = {}) {
  try {
    if (shouldSkipTracking()) return

    const visitorId = getOrCreateStorageId(window.localStorage, VISITOR_KEY)
    const sessionId = getOrCreateStorageId(window.sessionStorage, SESSION_KEY)

    const payload = {
      visitorId,
      sessionId,
      eventType,
      page: window.location.pathname || '/',
      section: details.section || '',
      clickTarget: details.clickTarget || '',
      referrer: document.referrer || '',
      screenSize: `${window.screen?.width || window.innerWidth}x${window.screen?.height || window.innerHeight}`,
    }

    const serialized = JSON.stringify(payload)

    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([serialized], { type: 'application/json' })
      if (navigator.sendBeacon('/api/track', blob)) {
        return
      }
    }

    if (typeof fetch === 'function') {
      fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: serialized,
        keepalive: true,
        credentials: 'same-origin',
      }).catch(() => {})
    }
  } catch {
    // Never let analytics failures impact the user experience
  }
}

export function trackPageView() {
  trackEvent('pageview')
}

export function trackSectionView(section) {
  if (!section || seenSections.has(section)) return
  seenSections.add(section)
  trackEvent('section_view', { section })
}

export function trackClick(clickTarget) {
  if (!clickTarget) return
  trackEvent('click', { clickTarget })
}

export function trackContactSubmit() {
  trackEvent('contact_submit')
}
