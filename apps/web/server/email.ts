export type AuthEmailKind = 'verification' | 'password-reset' | 'invitation'

export interface AuthEmailMessage {
  kind: AuthEmailKind
  to: string
  url: string
}

export interface AuthEmailSender {
  send(message: AuthEmailMessage): Promise<void>
}

export class DevelopmentAuthEmailSender implements AuthEmailSender {
  async send(message: AuthEmailMessage): Promise<void> {
    console.info(`[JobCred ${message.kind}] ${message.url}`)
  }
}

export class ProductionAuthEmailSender implements AuthEmailSender {
  async send(): Promise<void> {
    throw new Error('Production email delivery is not configured.')
  }
}

export const authEmailSender: AuthEmailSender =
  process.env.NODE_ENV === 'production'
    ? new ProductionAuthEmailSender()
    : new DevelopmentAuthEmailSender()
