import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')
const css = ['./globals.css', './styles/site.css', './styles/forms.css', './styles/workspace.css'].map(read).join('\n')

// Part of the stylesheet was once overwritten and the build still passed, so check one class per area.
describe('stylesheets', () => {
  it('keep the styles of every area', () => {
    for (const name of ['site-bar', 'hero-panel', 'record', 'page-hero', 'compare', 'resource-card', 'pilot-field', 'auth-split', 'admin-shell', 'ops-table', 'shortlist-candidate']) {
      expect(css, `.${name} is missing`).toMatch(new RegExp(`\\.${name}(?![\\w-])`))
    }
  })

  it('keep their small-screen rules', () => {
    const small = css.split('@media').filter((block) => block.trimStart().startsWith('(max-width')).join('\n')
    for (const name of ['site-nav', 'hero-panel', 'compare', 'admin-mobile-menu', 'auth-split']) {
      expect(small, `.${name} has no small-screen rule`).toContain(`.${name}`)
    }
  })

  it('define every colour in every theme', () => {
    const tokens = ['--ink', '--ink-raised', '--accent', '--bright', '--tint', '--page']
    for (const theme of ['ember', 'grove']) {
      const block = css.slice(css.indexOf(`[data-theme='${theme}']`)).split('}')[0]
      for (const token of tokens) expect(block, `${theme} has no ${token}`).toContain(`${token}:`)
    }
  })
})
