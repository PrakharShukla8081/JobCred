import type { Metadata } from 'next'
import { WorkspaceHeader } from '@/components/workspace-header'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <><WorkspaceHeader area="guest" />{children}</>
}
