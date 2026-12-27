export type AuthEmailKind = 'verification' | 'password-reset' | 'invitation'

export interface AuthEmailMessage {
  kind: AuthEmailKind
  to: string
  url: string
}

export interface AuthEmailSender {
  send(message: AuthEmailMessage): Promise<void>
}

export type Mail = { to: string; subject: string; text: string }

// Sends through Resend. Errors carry only a short code, never the address or the provider's message.
export async function sendViaResend(mail: Mail) {
  const key = process.env.RESEND_API_KEY?.trim()
  const from = process.env.EMAIL_FROM?.trim()
  if (!key || !from) throw new Error('Production email delivery is not configured.')

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: [mail.to], subject: mail.subject, text: mail.text }),
    signal: AbortSignal.timeout(10_000),
  })
  if (!response.ok) throw new Error(`EMAIL_HTTP_${response.status}`)
}

export class DevelopmentAuthEmailSender implements AuthEmailSender {
  async send(message: AuthEmailMessage): Promise<void> {
    console.info(`[JobCred ${message.kind}] ${message.url}`)
  }
}

const AUTH_EMAILS: Record<AuthEmailKind, { subject: string; lead: string }> = {
  verification: { subject: 'Verify your JobCred email', lead: 'Open this link to verify your email address:' },
  'password-reset': { subject: 'Reset your JobCred password', lead: 'Open this link to set a new password:' },
  invitation: { subject: 'You are invited to JobCred', lead: 'Open this link to accept the invitation. It expires in 48 hours:' },
}

export class ProductionAuthEmailSender implements AuthEmailSender {
  async send(message: AuthEmailMessage): Promise<void> {
    const { subject, lead } = AUTH_EMAILS[message.kind]
    await sendViaResend({ to: message.to, subject, text: `${lead}\n\n${message.url}\n\nIf you did not expect this, ignore this email.` })
  }
}

export const authEmailSender: AuthEmailSender =
  process.env.NODE_ENV === 'production'
    ? new ProductionAuthEmailSender()
    : new DevelopmentAuthEmailSender()
