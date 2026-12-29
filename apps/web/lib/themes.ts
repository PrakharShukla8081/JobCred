// Colours live in app/globals.css under [data-theme]. The first entry is the brand default.
export const THEMES = [
  { id: 'tide', label: 'Navy and teal', swatch: ['#0B1B33', '#2BD9C4'] },
  { id: 'ember', label: 'Navy and coral', swatch: ['#13213D', '#FF8E70'] },
  { id: 'grove', label: 'Green and lime', swatch: ['#0E3B34', '#C6F24E'] },
] as const

export type ThemeId = (typeof THEMES)[number]['id']
export const THEME_KEY = 'jobcred-theme'

export const THEME_SCRIPT = `try{var t=localStorage.getItem('${THEME_KEY}');if(${JSON.stringify(THEMES.slice(1).map((theme) => theme.id))}.indexOf(t)>-1)document.documentElement.dataset.theme=t}catch(e){}`

export function applyTheme(id: ThemeId) {
  if (id === THEMES[0].id) delete document.documentElement.dataset.theme
  else document.documentElement.dataset.theme = id
  try {
    localStorage.setItem(THEME_KEY, id)
  } catch {
    // Private browsing can refuse storage; the theme still changes for this visit.
  }
}
