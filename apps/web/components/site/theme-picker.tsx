'use client'

import { useSyncExternalStore } from 'react'

import { applyTheme, THEMES, type ThemeId } from '@/lib/themes'

const EVENT = 'jobcred-theme-change'

function subscribe(update: () => void) {
  window.addEventListener(EVENT, update)
  return () => window.removeEventListener(EVENT, update)
}

const current = () => (document.documentElement.dataset.theme as ThemeId | undefined) ?? THEMES[0].id

export function ThemePicker() {
  const selected = useSyncExternalStore(subscribe, current, () => THEMES[0].id)

  const choose = (id: ThemeId) => {
    applyTheme(id)
    window.dispatchEvent(new Event(EVENT))
  }

  return (
    <fieldset className="theme-picker">
      <legend>Colours</legend>
      {THEMES.map((theme) => (
        <label key={theme.id} title={theme.label}>
          <input type="radio" name="colour-theme" value={theme.id} checked={selected === theme.id} onChange={() => choose(theme.id)} />
          <span className="theme-swatch" aria-hidden="true"><i style={{ background: theme.swatch[0] }} /><i style={{ background: theme.swatch[1] }} /></span>
          <span className="visually-hidden">{theme.label}</span>
        </label>
      ))}
    </fieldset>
  )
}
