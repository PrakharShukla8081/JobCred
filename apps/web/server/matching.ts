// Rule-based and blind: the only candidate input is skill names with their evidence status.
export const RULES_VERSION = 'match-rules-v1'

export type Band = 'Strong match' | 'Partial match' | 'Insufficient evidence'
type Required = { name: string; type: string }
type Held = { name: string; evidenceStatus: string }

const SUPPORTED = ['DOCUMENT_SUPPORTED', 'ASSESSED']
const key = (name: string) => name.trim().toLowerCase().replace(/\s+/g, ' ')

export function matchCandidate(required: Required[], held: Held[]) {
  const skills = new Map(held.map((item) => [key(item.name), item.evidenceStatus]))
  const rows = required.map(({ name, type }) => {
    const status = skills.get(key(name))
    const result = status === undefined || status === 'NEEDS_CORRECTION' ? 'NOT_FOUND' : SUPPORTED.includes(status) ? 'SUPPORTED' : 'CLAIMED'
    return { name, type, result: result as 'NOT_FOUND' | 'SUPPORTED' | 'CLAIMED' }
  })
  const must = rows.filter((row) => row.type === 'must')

  // Strong needs every must-have backed by more than the candidate's own claim.
  let band: Band = 'Insufficient evidence'
  if (must.length > 0 && must.every((row) => row.result === 'SUPPORTED')) band = 'Strong match'
  else if (must.length > 0 && must.filter((row) => row.result !== 'NOT_FOUND').length * 2 >= must.length) band = 'Partial match'

  return { band, rows }
}
