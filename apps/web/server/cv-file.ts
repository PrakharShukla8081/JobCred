import { zipFitsWithin } from './zip-limit'

// Vercel refuses request bodies over 4.5 MB, so stay below that.
export const MAX_CV_BYTES = 4 * 1024 * 1024
export const MAX_CV_UPLOADS_PER_DAY = 10
const MAX_DOCX_UNPACKED_BYTES = 30 * 1024 * 1024

export const CV_TYPES = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
} as const

// Checks the file content, not only the name or the browser-supplied type. This is not a malware scan.
export function detectCvType(name: string, bytes: Buffer): keyof typeof CV_TYPES | null {
  if (bytes.length === 0 || bytes.length > MAX_CV_BYTES) return null
  const lower = name.toLowerCase()
  if (lower.endsWith('.pdf') && bytes.subarray(0, 5).toString('latin1') === '%PDF-') return 'pdf'
  if (lower.endsWith('.docx') && bytes.subarray(0, 4).toString('latin1') === 'PK\u0003\u0004' && bytes.includes('word/document.xml') && zipFitsWithin(bytes, MAX_DOCX_UNPACKED_BYTES)) return 'docx'
  return null
}
