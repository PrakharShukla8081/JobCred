// Rule-based parser: no AI provider and no data leaves the server. Output is always unverified.
export const PARSER_VERSION = 'rules-v1'

export type ParsedCv = { experience: string[]; education: string[]; projects: string[]; skills: string[] }

const HEADINGS: Record<string, keyof ParsedCv | 'other'> = {
  experience: 'experience', 'work experience': 'experience', 'professional experience': 'experience', 'employment history': 'experience', internships: 'experience', internship: 'experience',
  education: 'education', 'academic qualifications': 'education',
  projects: 'projects', 'personal projects': 'projects', 'academic projects': 'projects',
  skills: 'skills', 'technical skills': 'skills', 'key skills': 'skills',
  summary: 'other', 'professional summary': 'other', objective: 'other', 'career objective': 'other', profile: 'other', certifications: 'other', achievements: 'other', languages: 'other', interests: 'other', hobbies: 'other', 'personal details': 'other', contact: 'other', declaration: 'other', references: 'other',
}

export function parseCvText(text: string): ParsedCv {
  const result: ParsedCv = { experience: [], education: [], projects: [], skills: [] }
  let section: keyof ParsedCv | 'other' = 'other'

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\s+/g, ' ').replace(/^[\s•●▪◦*-]+/, '').trim()
    if (!line) continue
    const heading = HEADINGS[line.toLowerCase().replace(/\s*:$/, '')]
    if (heading) {
      section = heading
      continue
    }
    if (section === 'other') continue
    if (section === 'skills') {
      // Drop category labels such as "Languages:" before splitting.
      for (const item of line.replace(/^[^:]{1,40}:/, '').split(/[,|;•]/)) {
        const skill = item.trim().replace(/\.$/, '')
        const known = result.skills.some((value) => value.toLowerCase() === skill.toLowerCase())
        if (skill && skill.length <= 60 && !known && result.skills.length < 50) result.skills.push(skill)
      }
    } else if (result[section].length < 30) {
      result[section].push(line.slice(0, 500))
    }
  }

  return result
}
