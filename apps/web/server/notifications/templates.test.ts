import { describe, expect, it } from 'vitest'

import { renderTemplate } from './templates'

describe('notification templates', () => {
  it('versions each message and keeps free text on one line', () => {
    const mail = renderTemplate('sharing-request', { roleTitle: 'Backend\r\nEngineer', organization: 'Org', url: 'https://example.test/x' })
    expect(mail.version).toBe('v1')
    expect(mail.text).toContain('"Backend Engineer" at Org')
    expect(mail.text).toContain('https://example.test/x')
  })
})
