import { WorkspaceHeader } from '@/components/workspace-header'

export default function AcceptInvitationLayout({ children }: { children: React.ReactNode }) {
  return <><WorkspaceHeader area="guest" />{children}</>
}
