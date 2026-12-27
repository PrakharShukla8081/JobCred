import { inflateRawSync } from 'node:zlib'

const END = 0x06054b50
const CENTRAL = 0x02014b50
const LOCAL = 0x04034b50

// Unpacks every entry of a ZIP, with a hard cap on the total, so that a small upload
// cannot expand into a huge amount of memory. Sizes written in the file are not trusted.
// Anything unusual (ZIP64, unknown compression, broken offsets) counts as unsafe.
export function zipFitsWithin(bytes: Buffer, maxBytes: number): boolean {
  try {
    const end = bytes.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]))
    if (end < 0 || bytes.readUInt32LE(end) !== END) return false
    let offset = bytes.readUInt32LE(end + 16)
    if (bytes.readUInt16LE(end + 10) === 0xffff || offset === 0xffffffff) return false

    let total = 0
    let entries = 0
    while (bytes.readUInt32LE(offset) === CENTRAL) {
      if ((entries += 1) > 1000) return false
      const method = bytes.readUInt16LE(offset + 10)
      const compressedSize = bytes.readUInt32LE(offset + 20)
      const local = bytes.readUInt32LE(offset + 42)
      if (compressedSize === 0xffffffff || local === 0xffffffff || bytes.readUInt32LE(local) !== LOCAL) return false
      const start = local + 30 + bytes.readUInt16LE(local + 26) + bytes.readUInt16LE(local + 28)
      if (start + compressedSize > bytes.length) return false
      const data = bytes.subarray(start, start + compressedSize)

      if (method === 0) total += data.length
      // inflateRawSync throws once the output passes the limit.
      else if (method === 8) total += inflateRawSync(data, { maxOutputLength: maxBytes - total + 1 }).length
      else return false
      if (total > maxBytes) return false

      offset += 46 + bytes.readUInt16LE(offset + 28) + bytes.readUInt16LE(offset + 30) + bytes.readUInt16LE(offset + 32)
    }
    return entries > 0
  } catch {
    return false
  }
}
