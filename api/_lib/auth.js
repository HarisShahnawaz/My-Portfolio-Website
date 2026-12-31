import jwt from 'jsonwebtoken'
import { parseCookies } from './security.js'

export const SESSION_COOKIE_NAME = 'admin_session'
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 // 24 hours

export function signAdminToken(email) {
  const secret = process.env.JWT_SECRET
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is not defined')
  }
  return jwt.sign({ role: 'admin', email }, secret, {
    algorithm: 'HS256',
    expiresIn: SESSION_MAX_AGE_SECONDS,
  })
}

export function verifyAdminSession(req) {
  const secret = process.env.JWT_SECRET
  if (!secret) return null

  const cookies = parseCookies(req.headers?.cookie || '')
  const token = cookies[SESSION_COOKIE_NAME]
  if (!token) return null

  try {
    const decoded = jwt.verify(token, secret, { algorithms: ['HS256'] })
    if (decoded && decoded.role === 'admin' && typeof decoded.email === 'string') {
      return decoded
    }
    return null
  } catch {
    return null
  }
}

export function requireAdmin(req, res) {
  const session = verifyAdminSession(req)
  if (!session) {
    res.status(401).json({ ok: false, error: 'Unauthorized' })
    return null
  }
  return session
}

export function setSessionCookie(res, token) {
  const cookie = `${SESSION_COOKIE_NAME}=${encodeURIComponent(
    token
  )}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${SESSION_MAX_AGE_SECONDS}`
  res.setHeader('Set-Cookie', cookie)
}

export function clearSessionCookie(res) {
  const cookie = `${SESSION_COOKIE_NAME}=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0`
  res.setHeader('Set-Cookie', cookie)
}
