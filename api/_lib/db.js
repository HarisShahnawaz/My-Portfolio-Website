import dns from 'dns'
import mongoose from 'mongoose'

// Windows local resolvers sometimes report only 127.0.0.1 to Node's c-ares,
// causing querySrv ECONNREFUSED on mongodb+srv:// URIs during local dev.
if (dns.getServers().every((s) => s === '127.0.0.1' || s === '::1')) {
  dns.setServers(['8.8.8.8', '1.1.1.1'])
}

const globalCache = globalThis.__mongooseCache || { conn: null, promise: null }
globalThis.__mongooseCache = globalCache

export async function connectToDatabase() {
  const uri = process.env.MONGODB_URI
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not defined')
  }

  if (globalCache.conn) {
    return globalCache.conn
  }

  if (!globalCache.promise) {
    globalCache.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        maxPoolSize: 5,
        serverSelectionTimeoutMS: 5000,
      })
      .then((m) => m)
      .catch((err) => {
        globalCache.promise = null
        throw err
      })
  }

  globalCache.conn = await globalCache.promise
  return globalCache.conn
}
