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

  // The small-screen rules of these areas were lost once while the desktop rules survived.
  it('keeps the small-screen rules of the areas that lost them', () => {
    const css = readFileSync(new URL('./globals.css', import.meta.url), 'utf8')
    const small = css.slice(css.indexOf('/* Small screens: candidate, resource and admin areas */'))
    for (const name of ['candidate-hero', 'candidate-control', 'resource-grid', 'admin-mobile-menu']) {
      expect(small, `.${name} has no small-screen rule`).toContain(`.${name}`)
    }
  })
})
