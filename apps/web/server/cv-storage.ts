import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

// Development storage only. Replace with private object storage before production.
const root = path.join(process.cwd(), '.storage', 'cv')

function filePath(key: string) {
  if (process.env.NODE_ENV === 'production') throw new Error('Private CV storage is not configured.')
  if (!/^[a-f0-9-]{36}\.(pdf|docx)$/.test(key)) throw new Error('Invalid storage key.')
  return path.join(root, key)
}

export async function putCv(key: string, bytes: Buffer) {
  const target = filePath(key)
  await mkdir(root, { recursive: true })
  await writeFile(target, bytes, { flag: 'wx' })
}

export function getCv(key: string) {
  return readFile(filePath(key))
}
