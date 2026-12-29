import type { ReactNode } from 'react'

import { Wordmark } from '@/components/site-header'
import { EvidenceMark } from '@/components/site/art'

export function AuthFrame({ children }: { children: ReactNode }) {
  return (
    <div className="auth-split">
      <div className="auth-side"><header><Wordmark /></header>{children}</div>
      <aside className="auth-aside" aria-label="How JobCred treats skills">
        <div>
          <p>Every skill shows where it came from. Every share needs a yes.</p>
          <ul>
            <li><EvidenceMark kind="self" size={52} />Self-reported by the candidate</li>
            <li><EvidenceMark kind="document" size={52} />Supported by work or documents</li>
            <li><EvidenceMark kind="assessed" size={52} />Assessed in a structured task</li>
          </ul>
        </div>
      </aside>
    </div>
  )
}
