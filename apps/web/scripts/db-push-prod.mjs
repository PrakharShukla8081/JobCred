import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline/promises'
import { fileURLToPath } from 'node:url'

function promptHidden(message) {
  return new Promise((resolve, reject) => {
    const input = process.stdin

    if (!input.isTTY || typeof input.setRawMode !== 'function') {
      reject(new Error('DATABASE_URL is not set and no interactive terminal is available for a hidden prompt.'))
      return
    }

    let value = ''
    const wasRaw = Boolean(input.isRaw)

    const finish = (error) => {
      input.removeListener('data', onData)
      input.setRawMode(wasRaw)
      input.pause()
      process.stdout.write('\n')
      if (error) reject(error)
      else resolve(value)
    }

    const onData = (chunk) => {
      for (const character of chunk) {
        if (character === '\r' || character === '\n') {
          finish()
          return
        }
        if (character === '\u0003') {
          finish(new Error('Input cancelled.'))
          return
        }
        if (character === '\u0004') {
          finish(new Error('Input ended.'))
          return
        }
        if (character === '\u007f' || character === '\b') {
          value = Array.from(value).slice(0, -1).join('')
          continue
        }
        if (character >= ' ') value += character
      }
    }

    input.setEncoding('utf8')
    input.setRawMode(true)
    input.resume()
    input.on('data', onData)
    process.stdout.write(message)
  })
}

async function promptForConfirmation() {
  const readline = createInterface({
    input: process.stdin,
    output: process.stdout,
  })

  try {
    return await readline.question('Type YES to continue: ')
  } finally {
    readline.close()
  }
}

function getDatabaseName(url) {
  const encodedName = url.pathname.replace(/^\/+/, '').split('/')[0] || ''

  try {
    const name = decodeURIComponent(encodedName)
    return name.replace(/[^A-Za-z0-9_.-]/g, '?').slice(0, 100) || '(default)'
  } catch {
    throw new Error('DATABASE_URL contains an invalid database name.')
  }
}

function maskHost(hostname) {
  return /^ep-/i.test(hostname) ? 'ep-****...' : '****...'
}

function runDrizzlePush(databaseUrl) {
  return new Promise((resolve) => {
    const isWindows = process.platform === 'win32'
    const child = spawn(isWindows ? 'pnpm.cmd' : 'pnpm', ['exec', 'drizzle-kit', 'push'], {
      cwd: fileURLToPath(new URL('..', import.meta.url)),
      env: {
        ...process.env,
        DATABASE_URL: databaseUrl,
      },
      shell: isWindows,
      stdio: 'inherit',
    })

    child.once('error', () => {
      console.error('Could not start drizzle-kit push. Ensure pnpm is available and dependencies are installed.')
      resolve(1)
    })
    child.once('close', (code) => resolve(code ?? 1))
  })
}

async function main() {
  const hasDatabaseUrl = Object.prototype.hasOwnProperty.call(process.env, 'DATABASE_URL')
  const connectionString = hasDatabaseUrl
    ? process.env.DATABASE_URL
    : await promptHidden('DATABASE_URL (input hidden): ')

  if (
    typeof connectionString !== 'string'
    || (!connectionString.startsWith('postgres://') && !connectionString.startsWith('postgresql://'))
  ) {
    throw new Error('DATABASE_URL must start with "postgres://" or "postgresql://".')
  }

  let url
  try {
    url = new URL(connectionString)
  } catch {
    throw new Error('DATABASE_URL is not a valid PostgreSQL connection URL.')
  }

  if (!url.hostname) {
    throw new Error('DATABASE_URL must include a database host.')
  }

  if (url.hostname.includes('-pooler')) {
    url.hostname = url.hostname.replace(/-pooler/g, '')
    console.log('Using the direct (non-pooled) host for schema changes.')
  }

  console.log(`Target database: ${getDatabaseName(url)}; host: ${maskHost(url.hostname)}`)

  const confirmation = await promptForConfirmation()
  if (confirmation !== 'YES') {
    console.log('Cancelled; no schema changes were made.')
    return
  }

  process.exitCode = await runDrizzlePush(url.toString())
}

main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
