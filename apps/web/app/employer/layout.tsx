import { WorkspaceHeader } from '@/components/workspace-header'

export default function EmployerLayout({ children }: { children: React.ReactNode }) {
  return <><WorkspaceHeader area="employer" />{children}</>
}
