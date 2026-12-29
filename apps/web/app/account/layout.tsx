import { WorkspaceHeader } from '@/components/workspace-header'

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return <><WorkspaceHeader area="account" />{children}</>
}
