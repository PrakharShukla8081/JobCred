import { describe, expect, it } from 'vitest'

import { parseCvText } from './cv-parse'

describe('parseCvText', () => {
  it('reads known sections and splits skills', () => {
    const parsed = parseCvText('Test Person\nTechnical Skills:\nLanguages: Java, Python | java\nEducation\n• B.Tech IT\nHobbies\nChess')
    expect(parsed.skills).toEqual(['Java', 'Python'])
    expect(parsed.education).toEqual(['B.Tech IT'])
  })

  it('ignores text outside known sections, such as personal details', () => {
    const parsed = parseCvText('Test Person\nDOB: 01/01/2000\nPersonal Details\nAddress: Somewhere')
    expect(parsed).toEqual({ experience: [], education: [], projects: [], skills: [] })
  })
})
