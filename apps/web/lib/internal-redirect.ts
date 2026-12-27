export function getSafeInternalRedirect(value: string | string[] | undefined, fallback = '/account'): string {
  const candidate = Array.isArray(value) ? value[0] : value
  if (!candidate) return fallback
  // URL parsers drop tabs and newlines, which would turn "/\t/host" into "//host".
  if (/[\u0000-\u001F\u007F]/.test(candidate)) return fallback
  if (!candidate.startsWith('/') || candidate.startsWith('//') || candidate.includes('\\')) return fallback
  return candidate
}
