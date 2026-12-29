import { WorkspaceHeader } from '@/components/workspace-header'

export default function CandidateLayout({ children }: { children: React.ReactNode }) {
  return <><WorkspaceHeader area="candidate" />{children}</>
}
