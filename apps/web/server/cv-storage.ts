import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { AwsClient } from 'aws4fetch'

// Development keeps files in a local folder. Production uses a private S3-compatible bucket
// (Cloudflare R2, Supabase Storage or AWS S3). Files are only ever sent through our own
// access-checked routes, so no bucket link reaches a browser.
const root = path.join(process.cwd(), '.storage', 'cv')

function checkKey(key: string) {
  if (!/^[a-f0-9-]{36}\.(pdf|docx)$/.test(key)) throw new Error('Invalid storage key.')
}

function bucket() {
  const url = process.env.CV_STORAGE_URL?.trim().replace(/\/+$/, '')
  const accessKeyId = process.env.CV_STORAGE_ACCESS_KEY_ID?.trim()
  const secretAccessKey = process.env.CV_STORAGE_SECRET_ACCESS_KEY?.trim()
  if (!url || !accessKeyId || !secretAccessKey) {
    if (process.env.NODE_ENV === 'production') throw new Error('Private CV storage is not configured.')
    return null
  }
  const client = new AwsClient({ accessKeyId, secretAccessKey, service: 's3', region: process.env.CV_STORAGE_REGION?.trim() || 'auto', retries: 2 })
  return { url, client }
}

export async function putCv(key: string, bytes: Buffer) {
  checkKey(key)
  const remote = bucket()
  if (remote) {
    const response = await remote.client.fetch(`${remote.url}/cv/${key}`, { method: 'PUT', body: new Uint8Array(bytes), signal: AbortSignal.timeout(20_000) })
    if (!response.ok) throw new Error(`CV_STORAGE_HTTP_${response.status}`)
    return
  }
  await mkdir(root, { recursive: true })
  await writeFile(path.join(root, key), bytes, { flag: 'wx' })
}

export async function getCv(key: string): Promise<Buffer> {
  checkKey(key)
  const remote = bucket()
  if (remote) {
    const response = await remote.client.fetch(`${remote.url}/cv/${key}`, { signal: AbortSignal.timeout(20_000) })
    if (!response.ok) throw new Error(`CV_STORAGE_HTTP_${response.status}`)
    return Buffer.from(await response.arrayBuffer())
  }
  return readFile(path.join(root, key))
}

// Logs why storage failed; the caller answers with 503.
export function storageFailed(cause: unknown) {
  // The message holds only a short code, never a key or a file name.
  console.error('CV storage failed.', cause instanceof Error && /^(CV_STORAGE_HTTP_\d+|Private CV storage is not configured\.)$/.test(cause.message) ? cause.message : 'UNAVAILABLE')
  return null
}
