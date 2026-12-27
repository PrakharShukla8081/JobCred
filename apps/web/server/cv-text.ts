import mammoth from 'mammoth'
import { extractText, getDocumentProxy } from 'unpdf'

export async function extractCvText(bytes: Buffer, mimeType: string) {
  if (mimeType === 'application/pdf') {
    const pdf = await getDocumentProxy(new Uint8Array(bytes))
    if (pdf.numPages > 20) throw new Error('Too many pages.')
    const { text } = await extractText(pdf, { mergePages: false })
    return text.join('\n')
  }
  return (await mammoth.extractRawText({ buffer: bytes })).value
}
