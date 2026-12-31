import crypto from 'crypto'

const BOT_UA_REGEX =
  /bot|crawl|spider|slurp|mediapartners|facebookexternalhit|bingpreview|lighthouse|pagespeed|headlesschrome|phantomjs|puppeteer|playwright|curl|wget|python-requests|axios|node-fetch|go-http-client|uptime|monitor|pingdom|semrush|ahrefs|mj12bot|yandex|baidu|duckduckbot|bytespider|gptbot|claudebot|anthropic/i

export function isBotUserAgent(ua = '') {
  if (!ua || typeof ua !== 'string' || ua.trim().length < 10) return true
  return BOT_UA_REGEX.test(ua)
}

export function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for']
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim()
  }
  const realIp = req.headers['x-real-ip']
  if (typeof realIp === 'string' && realIp.length > 0) {
    return realIp.trim()
  }
  return req.socket?.remoteAddress || '0.0.0.0'
}

export function hashIp(rawIp) {
  const secret = process.env.IP_HASH_SECRET
  if (!secret) {
    throw new Error('IP_HASH_SECRET environment variable is not defined')
  }
  return crypto.createHmac('sha256', secret).update(String(rawIp)).digest('hex')
}

export function parseCookies(cookieHeader = '') {
  const cookies = {}
  if (!cookieHeader || typeof cookieHeader !== 'string') return cookies
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=')
    if (idx === -1) continue
    const key = part.slice(0, idx).trim()
    const val = part.slice(idx + 1).trim()
    if (key) {
      try {
        cookies[key] = decodeURIComponent(val)
      } catch {
        cookies[key] = val
      }
    }
  }
  return cookies
}

// Timing-safe HS256 JWT verification compatible with standard JWTs (used by /api/track & admin)
export function hasValidAdminCookie(req) {
  const secret = process.env.JWT_SECRET
  if (!secret) return false

  const cookies = parseCookies(req.headers.cookie)
  const token = cookies.admin_session
  if (!token) return false

  const parts = token.split('.')
  if (parts.length !== 3) return false

  try {
    const [headerB64, payloadB64, sigB64] = parts
    const expectedSig = crypto
      .createHmac('sha256', secret)
      .update(`${headerB64}.${payloadB64}`)
      .digest('base64url')

    const a = Buffer.from(sigB64)
    const b = Buffer.from(expectedSig)
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return false
    }

    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'))
    if (typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now()) {
      return false
    }
    return payload.role === 'admin'
  } catch {
    return false
  }
}

export function safeDecodeHeader(val, fallback = '') {
  if (!val || typeof val !== 'string') return fallback
  try {
    return decodeURIComponent(val).trim().slice(0, 80) || fallback
  } catch {
    return val.trim().slice(0, 80) || fallback
  }
}

export function parseUserAgent(ua = '', screenWidth = 0) {
  const str = String(ua)

  // Device type: phone / tablet / laptop
  let deviceType = 'laptop'
  if (/ipad|tablet|playbook|silk|(android(?!.*mobi))/i.test(str)) {
    deviceType = 'tablet'
  } else if (/mobi|iphone|ipod|android.*mobile|windows phone|blackberry/i.test(str)) {
    deviceType = 'phone'
  } else if (screenWidth > 0 && screenWidth < 640) {
    deviceType = 'phone'
  } else if (screenWidth >= 640 && screenWidth <= 1024 && /touch|mobile|android|ios/i.test(str)) {
    deviceType = 'tablet'
  }

  // OS
  let os = 'Unknown'
  if (/windows nt/i.test(str)) os = 'Windows'
  else if (/iphone|ipad|ipod/i.test(str)) os = 'iOS'
  else if (/android/i.test(str)) os = 'Android'
  else if (/mac os x|macintosh/i.test(str)) os = 'macOS'
  else if (/cros/i.test(str)) os = 'ChromeOS'
  else if (/linux/i.test(str)) os = 'Linux'

  // Browser
  let browser = 'Unknown'
  if (/edg\//i.test(str)) browser = 'Edge'
  else if (/opr\//i.test(str) || /opera/i.test(str)) browser = 'Opera'
  else if (/samsungbrowser/i.test(str)) browser = 'Samsung Internet'
  else if (/chrome|crios/i.test(str) && !/edg\//i.test(str)) browser = 'Chrome'
  else if (/firefox|fxios/i.test(str)) browser = 'Firefox'
  else if (/safari/i.test(str) && !/chrome|crios/i.test(str)) browser = 'Safari'

  return { deviceType, os, browser }
}

export function sanitizeReferrer(rawRef = '') {
  if (!rawRef || typeof rawRef !== 'string') return 'direct'
  const trimmed = rawRef.trim()
  if (!trimmed) return 'direct'
  try {
    const url = new URL(trimmed)
    return url.hostname.replace(/^www\./i, '').slice(0, 120) || 'direct'
  } catch {
    return trimmed.slice(0, 120)
  }
}

export async function readJsonBody(req, maxBytes = 4096) {
  if (req.body && typeof req.body === 'object') {
    const size = Buffer.byteLength(JSON.stringify(req.body), 'utf8')
    if (size > maxBytes) {
      throw Object.assign(new Error('Payload too large'), { statusCode: 413 })
    }
    return req.body
  }

  if (typeof req.body === 'string') {
    if (Buffer.byteLength(req.body, 'utf8') > maxBytes) {
      throw Object.assign(new Error('Payload too large'), { statusCode: 413 })
    }
    return JSON.parse(req.body || '{}')
  }

  const chunks = []
  let total = 0
  for await (const chunk of req) {
    total += chunk.length
    if (total > maxBytes) {
      throw Object.assign(new Error('Payload too large'), { statusCode: 413 })
    }
    chunks.push(chunk)
  }

  const raw = Buffer.concat(chunks).toString('utf8').trim()
  if (!raw) return {}
  return JSON.parse(raw)
}
