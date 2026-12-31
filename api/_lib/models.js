import mongoose from 'mongoose'

const NINETY_DAYS_SECONDS = 90 * 24 * 60 * 60

const visitEventSchema = new mongoose.Schema(
  {
    visitorId: { type: String, required: true, index: true, maxlength: 64 },
    sessionId: { type: String, required: true, index: true, maxlength: 64 },
    ipHash: { type: String, required: true, index: true, maxlength: 128 },
    eventType: {
      type: String,
      required: true,
      enum: ['pageview', 'section_view', 'click', 'contact_submit'],
      index: true,
    },
    page: { type: String, default: '/', maxlength: 120 },
    section: { type: String, default: '', maxlength: 60 },
    clickTarget: { type: String, default: '', maxlength: 120 },
    contactSubmitted: { type: Boolean, default: false },
    referrer: { type: String, default: 'direct', maxlength: 200 },
    deviceType: {
      type: String,
      enum: ['phone', 'tablet', 'laptop'],
      default: 'laptop',
      index: true,
    },
    os: { type: String, default: 'Unknown', maxlength: 40 },
    browser: { type: String, default: 'Unknown', maxlength: 40 },
    screenSize: { type: String, default: '', maxlength: 24 },
    country: { type: String, default: 'Unknown', maxlength: 80, index: true },
    region: { type: String, default: '', maxlength: 80 },
    city: { type: String, default: 'Unknown', maxlength: 80 },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
)

// Automatically purge analytics documents 90 days after creation
visitEventSchema.index({ createdAt: 1 }, { expireAfterSeconds: NINETY_DAYS_SECONDS })

const rateLimitSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, maxlength: 160 },
    count: { type: Number, default: 1 },
    expiresAt: { type: Date, required: true },
  },
  { versionKey: false }
)

rateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

const loginAttemptSchema = new mongoose.Schema(
  {
    ipHash: { type: String, required: true, index: true, maxlength: 128 },
    email: { type: String, default: '', maxlength: 150 },
    success: { type: Boolean, required: true, index: true },
    reason: { type: String, default: '', maxlength: 60 },
    country: { type: String, default: 'Unknown', maxlength: 80 },
    city: { type: String, default: 'Unknown', maxlength: 80 },
    deviceType: {
      type: String,
      enum: ['phone', 'tablet', 'laptop'],
      default: 'laptop',
    },
    os: { type: String, default: 'Unknown', maxlength: 40 },
    browser: { type: String, default: 'Unknown', maxlength: 40 },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
)

loginAttemptSchema.index({ createdAt: 1 }, { expireAfterSeconds: NINETY_DAYS_SECONDS })

export const VisitEvent =
  mongoose.models.VisitEvent || mongoose.model('VisitEvent', visitEventSchema)

export const RateLimit =
  mongoose.models.RateLimit || mongoose.model('RateLimit', rateLimitSchema)

export const LoginAttempt =
  mongoose.models.LoginAttempt || mongoose.model('LoginAttempt', loginAttemptSchema)
