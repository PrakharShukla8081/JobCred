// The setup key inside an otpauth:// URI, for typing into an authenticator app by hand.
export function getTotpSetupKey(uri: string): string {
  try {
    const url = new URL(uri)
    return url.protocol === 'otpauth:' ? url.searchParams.get('secret') ?? '' : ''
  } catch {
    return ''
  }
}
