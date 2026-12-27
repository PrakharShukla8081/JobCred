// Better Auth's organization endpoints skip JobCred's eligibility checks and audit log,
// so they are closed over HTTP. Server code still calls auth.api directly.
export function isBlockedAuthPath(pathname: string): boolean {
  let path = pathname
  try {
    path = decodeURIComponent(pathname)
  } catch {
    return true
  }
  return /^\/api\/auth\/organization(\/|$)/.test(path.toLowerCase().replace(/\/{2,}/g, '/'))
}
