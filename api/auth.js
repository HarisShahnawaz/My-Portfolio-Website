import bcrypt from 'bcryptjs'
import { connectToDatabase } from './_lib/db.js'
import { LoginAttempt, RateLimit } from './_lib/models.js'
import {
  clearSessionCookie,
  setSessionCookie,
  signAdminToken,
  verifyAdminSession,
} from './_lib/auth.js'
import {
  getClientIp,
  hashIp,
  parseUserAgent,
  readJsonBody,
  safeDecodeHeader,
} from './_lib/security.js'

const LOGIN_WINDOW_MS = 15 * 60 * 1000 // 15 minutes
const MAX_FAILED_ATTEMPTS = 5
// Pre-computed dummy bcrypt hash so invalid-email requests still take bcrypt comparison time
const DUMMY_BCRYPT_HASH = '$2b$12$C6UzMDM.H6dfI/f/IKxGhu675X3u7N56N9G5M2fD5y2G5y2G5y2G.'

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')

  if (req.method === 'GET') {
    const session = verifyAdminSession(req)
    if (!session) {
      return res.status(401).json({ ok: false, authenticated: false })
    }
    return res.status(200).json({
      ok: true,
      authenticated: true,
      admin: { email: session.email },
    })
  }

  if (req.method === 'DELETE') {
    clearSessionCookie(res)
    return res.status(200).json({ ok: true, authenticated: false })
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST, DELETE')
    return res.status(405).json({ ok: false, error: 'Method not allowed' })
  }

  let body
  try {
    body = await readJsonBody(req, 2048)
  } catch (err) {
    const code = err?.statusCode === 413 ? 413 : 400
    return res.status(code).json({
      ok: false,
      error: code === 413 ? 'Payload too large' : 'Invalid JSON',
    })
  }

  if (body.action === 'logout') {
    clearSessionCookie(res)
    return res.status(200).json({ ok: true, authenticated: false })
  }

  const emailInput = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const passwordInput = typeof body.password === 'string' ? body.password : ''

  if (!emailInput || !passwordInput || emailInput.length > 150 || passwordInput.length > 200) {
    return res.status(400).json({ ok: false, error: 'Email and password are required' })
  }

  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase()
  // Bcrypt hashes only use [./A-Za-z0-9$], so strip accidental wrapping quotes from .env files
  const adminPasswordHash = (process.env.ADMIN_PASSWORD_HASH || '')
    .trim()
    .replace(/^['"]+|['"]+$/g, '')

  if (!adminEmail || !adminPasswordHash || !process.env.JWT_SECRET || !process.env.IP_HASH_SECRET) {
    console.error('Missing required admin auth environment variables')
    return res.status(500).json({ ok: false, error: 'Admin authentication is not configured' })
  }

  const ua = req.headers['user-agent'] || ''
  const { deviceType, os, browser } = parseUserAgent(ua)
  const country = safeDecodeHeader(req.headers['x-vercel-ip-country'], 'Unknown')
  const city = safeDecodeHeader(req.headers['x-vercel-ip-city'], 'Unknown')

  try {
    await connectToDatabase()

    const ipHash = hashIp(getClientIp(req))
    const rateKey = `login_fail:${ipHash}`
    const existingLimit = await RateLimit.findOne({ key: rateKey }).lean()

    if (
      existingLimit &&
      existingLimit.count >= MAX_FAILED_ATTEMPTS &&
      new Date(existingLimit.expiresAt).getTime() > Date.now()
    ) {
      await LoginAttempt.create({
        ipHash,
        email: emailInput.slice(0, 150),
        success: false,
        reason: 'rate_limited',
        country,
        city,
        deviceType,
        os,
        browser,
      })
      const retryAfterSec = Math.max(
        1,
        Math.ceil((new Date(existingLimit.expiresAt).getTime() - Date.now()) / 1000)
      )
      res.setHeader('Retry-After', String(retryAfterSec))
      return res.status(429).json({
        ok: false,
        error: 'Too many failed login attempts. Please try again later.',
      })
    }

    const emailMatches = emailInput === adminEmail
    const hashToCompare = emailMatches ? adminPasswordHash : DUMMY_BCRYPT_HASH
    const passwordMatches = await bcrypt.compare(passwordInput, hashToCompare)

    if (!emailMatches || !passwordMatches) {
      await RateLimit.findOneAndUpdate(
        { key: rateKey },
        {
          $inc: { count: 1 },
          $setOnInsert: { expiresAt: new Date(Date.now() + LOGIN_WINDOW_MS) },
        },
        { upsert: true, new: true }
      )

      await LoginAttempt.create({
        ipHash,
        email: emailInput.slice(0, 150),
        success: false,
        reason: 'invalid_credentials',
        country,
        city,
        deviceType,
        os,
        browser,
      })

      return res.status(401).json({ ok: false, error: 'Invalid email or password' })
    }

    // Successful login: clear failure counter, log attempt, set HttpOnly/Secure/SameSite=Strict cookie
    await RateLimit.deleteOne({ key: rateKey })

    await LoginAttempt.create({
      ipHash,
      email: adminEmail,
      success: true,
      reason: 'authenticated',
      country,
      city,
      deviceType,
      os,
      browser,
    })

    const token = signAdminToken(adminEmail)
    setSessionCookie(res, token)

    return res.status(200).json({
      ok: true,
      authenticated: true,
      admin: { email: adminEmail },
    })
  } catch (err) {
    console.error('Auth error:', err?.message || err)
    return res.status(500).json({ ok: false, error: 'Authentication service error' })
  }
}
