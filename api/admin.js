import { connectToDatabase } from './_lib/db.js'
import { LoginAttempt, VisitEvent } from './_lib/models.js'
import { requireAdmin } from './_lib/auth.js'

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function escapeCsvCell(val) {
  let str = val === null || val === undefined ? '' : String(val)
  // Prevent CSV formula injection in Excel/Sheets
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

function parseDays(raw) {
  const n = Number(raw)
  if (n === 7 || n === 30 || n === 90) return n
  return 30
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Robots-Tag', 'noindex, nofollow')

  // Server-side session verification on EVERY admin API request
  const session = requireAdmin(req, res)
  if (!session) return

  try {
    await connectToDatabase()

    if (req.method === 'DELETE') {
      const target = typeof req.query?.target === 'string' ? req.query.target : ''
      if (target === 'visits') {
        const result = await VisitEvent.deleteMany({})
        return res.status(200).json({ ok: true, deletedCount: result.deletedCount })
      }
      if (target === 'logins') {
        const result = await LoginAttempt.deleteMany({})
        return res.status(200).json({ ok: true, deletedCount: result.deletedCount })
      }
      if (target === 'visitor') {
        const visitorId = typeof req.query?.visitorId === 'string' ? req.query.visitorId.trim() : ''
        if (!visitorId) {
          return res.status(400).json({ ok: false, error: 'visitorId is required' })
        }
        const result = await VisitEvent.deleteMany({ visitorId })
        return res.status(200).json({ ok: true, deletedCount: result.deletedCount })
      }
      if (target === 'all') {
        const [vRes, lRes] = await Promise.all([
          VisitEvent.deleteMany({}),
          LoginAttempt.deleteMany({}),
        ])
        return res.status(200).json({
          ok: true,
          deletedCount: vRes.deletedCount + lRes.deletedCount,
        })
      }
      return res.status(400).json({ ok: false, error: 'Invalid delete target' })
    }

    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET, DELETE')
      return res.status(405).json({ ok: false, error: 'Method not allowed' })
    }

    const view = typeof req.query?.view === 'string' ? req.query.view : 'overview'

    if (view === 'export') {
      const days = parseDays(req.query?.days || 90)
      const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000)
      const events = await VisitEvent.find({ createdAt: { $gte: since } })
        .sort({ createdAt: -1 })
        .limit(10000)
        .lean()

      const headers = [
        'timestamp',
        'eventType',
        'visitorId',
        'sessionId',
        'page',
        'section',
        'clickTarget',
        'contactSubmitted',
        'referrer',
        'deviceType',
        'os',
        'browser',
        'screenSize',
        'country',
        'region',
        'city',
      ]

      const rows = [headers.join(',')]
      for (const ev of events) {
        rows.push(
          [
            ev.createdAt ? new Date(ev.createdAt).toISOString() : '',
            ev.eventType,
            ev.visitorId,
            ev.sessionId,
            ev.page,
            ev.section,
            ev.clickTarget,
            ev.contactSubmitted,
            ev.referrer,
            ev.deviceType,
            ev.os,
            ev.browser,
            ev.screenSize,
            ev.country,
            ev.region,
            ev.city,
          ]
            .map(escapeCsvCell)
            .join(',')
        )
      }

      res.setHeader('Content-Type', 'text/csv; charset=utf-8')
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="portfolio-analytics-${days}d.csv"`
      )
      return res.status(200).send(rows.join('\n'))
    }

    if (view === 'visitor') {
      const visitorId =
        typeof req.query?.visitorId === 'string' ? req.query.visitorId.trim() : ''
      if (!visitorId) {
        return res.status(400).json({ ok: false, error: 'visitorId is required' })
      }

      const events = await VisitEvent.find({ visitorId })
        .sort({ createdAt: -1 })
        .limit(200)
        .select('-ipHash')
        .lean()

      const sessions = new Set(events.map((e) => e.sessionId))
      const latest = events[0] || null
      const earliest = events[events.length - 1] || null

      return res.status(200).json({
        ok: true,
        visitor: {
          visitorId,
          totalEvents: events.length,
          sessionCount: sessions.size,
          firstSeen: earliest?.createdAt || null,
          lastSeen: latest?.createdAt || null,
          country: latest?.country || 'Unknown',
          city: latest?.city || 'Unknown',
          deviceType: latest?.deviceType || 'laptop',
          os: latest?.os || 'Unknown',
          browser: latest?.browser || 'Unknown',
        },
        events,
      })
    }

    if (view === 'logins') {
      const page = Math.max(1, Number(req.query?.page) || 1)
      const limit = Math.min(50, Math.max(5, Number(req.query?.limit) || 15))
      const skip = (page - 1) * limit

      const [items, total] = await Promise.all([
        LoginAttempt.find({})
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .select('-ipHash')
          .lean(),
        LoginAttempt.countDocuments({}),
      ])

      return res.status(200).json({
        ok: true,
        items,
        total,
        page,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      })
    }

    if (view === 'activity') {
      const page = Math.max(1, Number(req.query?.page) || 1)
      const limit = Math.min(50, Math.max(5, Number(req.query?.limit) || 20))
      const skip = (page - 1) * limit

      const filter = {}
      const eventType =
        typeof req.query?.eventType === 'string' ? req.query.eventType.trim() : ''
      const deviceType =
        typeof req.query?.deviceType === 'string' ? req.query.deviceType.trim() : ''
      const country =
        typeof req.query?.country === 'string' ? req.query.country.trim() : ''
      const search =
        typeof req.query?.search === 'string' ? req.query.search.trim().slice(0, 80) : ''

      if (['pageview', 'section_view', 'click', 'contact_submit'].includes(eventType)) {
        filter.eventType = eventType
      }
      if (['phone', 'tablet', 'laptop'].includes(deviceType)) {
        filter.deviceType = deviceType
      }
      if (country && country !== 'all') {
        filter.country = country
      }
      if (search) {
        const rx = new RegExp(escapeRegex(search), 'i')
        filter.$or = [
          { visitorId: rx },
          { clickTarget: rx },
          { section: rx },
          { city: rx },
          { country: rx },
          { referrer: rx },
        ]
      }

      const [items, total] = await Promise.all([
        VisitEvent.find(filter)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .select('-ipHash')
          .lean(),
        VisitEvent.countDocuments(filter),
      ])

      return res.status(200).json({
        ok: true,
        items,
        total,
        page,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      })
    }

    // Default: overview
    const days = parseDays(req.query?.days)
    const now = new Date()
    const startOfToday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
    const sinceDate = new Date(startOfToday.getTime() - (days - 1) * 24 * 60 * 60 * 1000)

    const [
      totalVisits,
      todayVisits,
      uniqueVisitorIds,
      returningAgg,
      dailyAgg,
      countriesAgg,
      citiesAgg,
      devicesAgg,
      osAgg,
      browsersAgg,
      referrersAgg,
      clicksAgg,
      contactSubmits,
      sectionsAgg,
    ] = await Promise.all([
      VisitEvent.countDocuments({ eventType: 'pageview', createdAt: { $gte: sinceDate } }),
      VisitEvent.countDocuments({ eventType: 'pageview', createdAt: { $gte: startOfToday } }),
      VisitEvent.distinct('visitorId', { createdAt: { $gte: sinceDate } }),
      VisitEvent.aggregate([
        { $match: { createdAt: { $gte: sinceDate } } },
        { $group: { _id: '$visitorId', sessions: { $addToSet: '$sessionId' } } },
        { $match: { 'sessions.1': { $exists: true } } },
        { $count: 'count' },
      ]),
      VisitEvent.aggregate([
        { $match: { eventType: 'pageview', createdAt: { $gte: sinceDate } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            visits: { $sum: 1 },
            visitors: { $addToSet: '$visitorId' },
          },
        },
        { $project: { _id: 0, date: '$_id', visits: 1, uniqueVisitors: { $size: '$visitors' } } },
        { $sort: { date: 1 } },
      ]),
      VisitEvent.aggregate([
        { $match: { eventType: 'pageview', createdAt: { $gte: sinceDate } } },
        { $group: { _id: '$country', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 12 },
        { $project: { _id: 0, name: '$_id', count: 1 } },
      ]),
      VisitEvent.aggregate([
        { $match: { eventType: 'pageview', createdAt: { $gte: sinceDate } } },
        { $group: { _id: { city: '$city', country: '$country' }, count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 12 },
        { $project: { _id: 0, city: '$_id.city', country: '$_id.country', count: 1 } },
      ]),
      VisitEvent.aggregate([
        { $match: { eventType: 'pageview', createdAt: { $gte: sinceDate } } },
        { $group: { _id: '$deviceType', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $project: { _id: 0, name: '$_id', count: 1 } },
      ]),
      VisitEvent.aggregate([
        { $match: { eventType: 'pageview', createdAt: { $gte: sinceDate } } },
        { $group: { _id: '$os', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 },
        { $project: { _id: 0, name: '$_id', count: 1 } },
      ]),
      VisitEvent.aggregate([
        { $match: { eventType: 'pageview', createdAt: { $gte: sinceDate } } },
        { $group: { _id: '$browser', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 },
        { $project: { _id: 0, name: '$_id', count: 1 } },
      ]),
      VisitEvent.aggregate([
        { $match: { eventType: 'pageview', createdAt: { $gte: sinceDate } } },
        { $group: { _id: '$referrer', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
        { $project: { _id: 0, name: '$_id', count: 1 } },
      ]),
      VisitEvent.aggregate([
        { $match: { eventType: 'click', createdAt: { $gte: sinceDate } } },
        { $group: { _id: '$clickTarget', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $project: { _id: 0, target: '$_id', count: 1 } },
      ]),
      VisitEvent.countDocuments({ eventType: 'contact_submit', createdAt: { $gte: sinceDate } }),
      VisitEvent.aggregate([
        { $match: { eventType: 'section_view', createdAt: { $gte: sinceDate } } },
        { $group: { _id: '$section', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $project: { _id: 0, name: '$_id', count: 1 } },
      ]),
    ])

    // Fill every day in [sinceDate .. startOfToday] so charts have continuous axes
    const dailyMap = new Map(dailyAgg.map((d) => [d.date, d]))
    const timeline = []
    for (let i = 0; i < days; i++) {
      const d = new Date(sinceDate.getTime() + i * 24 * 60 * 60 * 1000)
      const key = d.toISOString().slice(0, 10)
      const row = dailyMap.get(key)
      timeline.push({
        date: key,
        visits: row?.visits || 0,
        uniqueVisitors: row?.uniqueVisitors || 0,
      })
    }

    const topProjects = []
    const socialClicks = []
    let resumeClicks = 0

    for (const c of clicksAgg) {
      if (c.target.startsWith('project:')) {
        topProjects.push({ name: c.target.slice('project:'.length), count: c.count })
      } else if (c.target === 'resume' || c.target === 'resume_download') {
        resumeClicks += c.count
      } else if (['github', 'linkedin', 'instagram'].includes(c.target)) {
        socialClicks.push({ name: c.target, count: c.count })
      }
    }

    return res.status(200).json({
      ok: true,
      days,
      cards: {
        totalVisits,
        uniqueVisitors: uniqueVisitorIds.length,
        todayVisits,
        returningVisitors: returningAgg[0]?.count || 0,
        contactSubmits,
        resumeClicks,
      },
      timeline,
      breakdowns: {
        countries: countriesAgg,
        cities: citiesAgg,
        devices: devicesAgg,
        os: osAgg,
        browsers: browsersAgg,
        referrers: referrersAgg,
        sections: sectionsAgg,
        topProjects,
        socialClicks,
        allClicks: clicksAgg,
      },
    })
  } catch (err) {
    console.error('Admin API error:', err?.message || err)
    return res.status(500).json({ ok: false, error: 'Database query failed' })
  }
}
