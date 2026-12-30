// Turns an auth API failure into a message that says what to do next, without exposing internals.
export function authErrorMessage(error: { status?: number; code?: string }, fallback: string): string {
  if (error.status === 429) return 'Too many attempts. Wait 15 minutes and try again.'
  if (error.code === 'INVALID_ORIGIN') return 'This web address is not allowed for sign in. Open JobCred on its main address.'
  if (error.status && error.status >= 500) return 'JobCred has a server problem right now. Please try again later.'
  return fallback
}
