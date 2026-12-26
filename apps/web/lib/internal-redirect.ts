export function getSafeInternalRedirect(value: string | string[] | undefined, fallback = '/account'): string {
  const candidate = Array.isArray(value) ? value[0] : value
  if (!candidate) return fallback
  if (!candidate.startsWith('/') || candidate.startsWith('//') || candidate.includes('\\')) return fallback
  return candidate
}
