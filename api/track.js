import { connectToDatabase } from './_lib/db.js'
import { RateLimit, VisitEvent } from './_lib/models.js'
import {
  getClientIp,
  hasValidAdminCookie,
  hashIp,
  isBotUserAgent,
  parseUserAgent,
  readJsonBody,
  safeDecodeHeader,
  sanitizeReferrer,
} from './_lib/security.js'

const ALLOWED_EVENTS = new Set(['pageview', 'section_view', 'click', 'contact_submit'])
const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]{8,64}$/
const SCREEN_REGEX = /^\d{2,5}x\d{2,5}$/
const TRACK_WINDOW_MS = 60 * 1000
const TRACK_MAX_PER_WINDOW = 60

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ ok: false, error: 'Method not allowed' })
  }

  const ua = req.headers['user-agent'] || ''
  if (isBotUserAgent(ua)) {
    return res.status(200).json({ ok: true, ignored: 'bot' })
  }

  // Never count authenticated admin visits
  if (hasValidAdminCookie(req)) {
    return res.status(200).json({ ok: true, ignored: 'admin' })
  }

  let body
  try {
    body = await readJsonBody(req, 4096)
  } catch (err) {
    const code = err?.statusCode === 413 ? 413 : 400
    return res.status(code).json({ ok: false, error: code === 413 ? 'Payload too large' : 'Invalid JSON' })
  }

  const visitorId = typeof body.visitorId === 'string' ? body.visitorId.trim() : ''
  const sessionId = typeof body.sessionId === 'string' ? body.sessionId.trim() : ''
  const eventType = typeof body.eventType === 'string' ? body.eventType.trim() : ''

  if (!SAFE_ID_REGEX.test(visitorId) || !SAFE_ID_REGEX.test(sessionId) || !ALLOWED_EVENTS.has(eventType)) {
    return res.status(400).json({ ok: false, error: 'Invalid tracking fields' })
  }

  const page = typeof body.page === 'string' ? body.page.trim().slice(0, 120) || '/' : '/'
  if (page.startsWith('/admin')) {
    return res.status(200).json({ ok: true, ignored: 'admin_route' })
  }

  const section = typeof body.section === 'string' ? body.section.trim().slice(0, 60) : ''
  const clickTarget = typeof body.clickTarget === 'string' ? body.clickTarget.trim().slice(0, 120) : ''
  const screenSize =
    typeof body.screenSize === 'string' && SCREEN_REGEX.test(body.screenSize.trim())
      ? body.screenSize.trim()
      : ''

  const screenWidth = screenSize ? Number(screenSize.split('x')[0]) || 0 : 0
  const { deviceType, os, browser } = parseUserAgent(ua, screenWidth)
  const referrer = sanitizeReferrer(body.referrer)

  // Location strictly from Vercel IP geo headers (city decoded safely, no GPS)
  const country = safeDecodeHeader(req.headers['x-vercel-ip-country'], 'Unknown')
  const region = safeDecodeHeader(req.headers['x-vercel-ip-country-region'], '')
  const city = safeDecodeHeader(req.headers['x-vercel-ip-city'], 'Unknown')

  try {
    await connectToDatabase()

    const rawIp = getClientIp(req)
    const ipHash = hashIp(rawIp)

    // DB-backed sliding window rate limit per keyed IP hash
    const windowBucket = Math.floor(Date.now() / TRACK_WINDOW_MS)
    const rateKey = `track:${ipHash}:${windowBucket}`
    const rateDoc = await RateLimit.findOneAndUpdate(
      { key: rateKey },
      {
        $inc: { count: 1 },
        $setOnInsert: { expiresAt: new Date(Date.now() + TRACK_WINDOW_MS * 2) },
      },
      { upsert: true, new: true }
    )

    if (rateDoc.count > TRACK_MAX_PER_WINDOW) {
      return res.status(429).json({ ok: false, error: 'Rate limit exceeded' })
    }

    await VisitEvent.create({
      visitorId,
      sessionId,
      ipHash,
      eventType,
      page,
      section,
      clickTarget,
      contactSubmitted: eventType === 'contact_submit',
      referrer,
      deviceType,
      os,
      browser,
      screenSize,
      country,
      region,
      city,
    })

    return res.status(201).json({ ok: true })
  } catch (err) {
    console.error('Track error:', err?.message || err)
    return res.status(500).json({ ok: false, error: 'Tracking unavailable' })
  }
}
