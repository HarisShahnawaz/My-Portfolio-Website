/**
 * Generates a bcrypt hash for ADMIN_PASSWORD_HASH.
 * Usage:
 *   npm run hash-password
 *   node scripts/hash-password.mjs "YourStrongPassword"
 */
import bcrypt from 'bcryptjs'
import readline from 'readline'

async function promptHidden(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    })

    if (process.stdin.isTTY) {
      process.stdout.write(question)
      let password = ''
      process.stdin.setRawMode(true)
      process.stdin.resume()
      process.stdin.setEncoding('utf8')

      const onData = (ch) => {
        if (ch === '\r' || ch === '\n' || ch === '\u0004') {
          process.stdin.setRawMode(false)
          process.stdin.pause()
          process.stdin.removeListener('data', onData)
          process.stdout.write('\n')
          rl.close()
          resolve(password)
        } else if (ch === '\u0003') {
          process.stdout.write('\n')
          process.exit(1)
        } else if (ch === '\u007f' || ch === '\b') {
          password = password.slice(0, -1)
        } else {
          password += ch
        }
      }
      process.stdin.on('data', onData)
    } else {
      rl.question(question, (answer) => {
        rl.close()
        resolve(answer)
      })
    }
  })
}

async function main() {
  const argPassword = process.argv[2]
  const password = argPassword || (await promptHidden('Enter new admin password (min 10 chars): '))

  if (!password || password.length < 10) {
    console.error('Error: Password must be at least 10 characters long.')
    process.exit(1)
  }

  const hash = await bcrypt.hash(password, 12)
  console.log('\nAdd this to your .env and Vercel Environment Variables (server-only):')
  console.log(`ADMIN_PASSWORD_HASH=${hash}`)
}

main().catch((err) => {
  console.error('Failed to hash password:', err.message)
  process.exit(1)
})
