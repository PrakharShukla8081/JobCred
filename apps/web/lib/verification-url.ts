import { getSafeInternalRedirect } from './internal-redirect'

// Verification always ends on our own result page. Without this, a link requested from the sign-in form
// opened /account, which sent the person back to sign in without saying that the email was verified.
export function withVerificationResultPage(link: string): string {
  const url = new URL(link)
  const target = url.searchParams.get('callbackURL') ?? ''
  if (!target.startsWith('/verify-email?')) {
    url.searchParams.set('callbackURL', verificationCallback(target))
  }
  return url.toString()
}

export function verificationCallback(next?: string): string {
  const destination = getSafeInternalRedirect(next)
  return destination === '/account' ? '/verify-email?verified=1' : `/verify-email?verified=1&next=${encodeURIComponent(destination)}`
}
