import { describe, expect, it } from 'vitest'

import { MAX_CV_BYTES, detectCvType } from './cv-file'

describe('CV file checks', () => {
  it('accepts a real PDF header and rejects disguised or large files', () => {
    expect(detectCvType('cv.pdf', Buffer.from('%PDF-1.7 test'))).toBe('pdf')
    expect(detectCvType('cv.pdf', Buffer.from('<html></html>'))).toBeNull()
    expect(detectCvType('cv.exe', Buffer.from('%PDF-1.7'))).toBeNull()
    expect(detectCvType('cv.pdf', Buffer.alloc(MAX_CV_BYTES + 1, '%PDF-'))).toBeNull()
  })
})
