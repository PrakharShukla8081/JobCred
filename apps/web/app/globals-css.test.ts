import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// Part of the stylesheet was once overwritten and the build still passed, so check one class per area.
describe('globals.css', () => {
  it('keeps the styles of every area of the site', () => {
    const css = readFileSync(new URL('./globals.css', import.meta.url), 'utf8')
    for (const name of ['auth-card', 'pilot-form', 'candidate-hero', 'employer-hero', 'report-layout', 'resource-card', 'admin-shell']) {
      expect(css, `.${name} is missing`).toMatch(new RegExp(`\\.${name}(?![\\w-])`))
    }
  })
})
