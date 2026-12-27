import { deflateRawSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'

import { zipFitsWithin } from './zip-limit'

// A minimal one-entry ZIP. CRC values are left empty because they are not read here.
function zip(content: Buffer, method = 8) {
  const data = method === 8 ? deflateRawSync(content) : content
  const name = Buffer.from('word/document.xml')
  const local = Buffer.alloc(30)
  local.writeUInt32LE(0x04034b50, 0)
  local.writeUInt16LE(method, 8)
  local.writeUInt16LE(name.length, 26)
  const central = Buffer.alloc(46)
  central.writeUInt32LE(0x02014b50, 0)
  central.writeUInt16LE(method, 10)
  central.writeUInt32LE(data.length, 20)
  central.writeUInt16LE(name.length, 28)
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50, 0)
  end.writeUInt16LE(1, 10)
  end.writeUInt32LE(local.length + name.length + data.length, 16)
  return Buffer.concat([local, name, data, central, name, end])
}

describe('ZIP size limit', () => {
  it('accepts a small archive, stored or deflated', () => {
    expect(zipFitsWithin(zip(Buffer.from('hello')), 1000)).toBe(true)
    expect(zipFitsWithin(zip(Buffer.from('hello'), 0), 1000)).toBe(true)
  })

  it('rejects content that expands past the limit', () => {
    expect(zipFitsWithin(zip(Buffer.alloc(100_000)), 1000)).toBe(false)
  })

  it('rejects broken or unknown input', () => {
    expect(zipFitsWithin(Buffer.from('PK\u0003\u0004 not a zip'), 1000)).toBe(false)
    expect(zipFitsWithin(zip(Buffer.from('hello'), 12), 1000)).toBe(false)
  })
})
