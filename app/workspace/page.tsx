import { redirect } from 'next/navigation'
import { auth } from '@/auth'
import { SAGEWorkspaceLayout } from '@/components/workspace/sage-workspace-layout'

export default async function WorkspacePage() {
  const session = await auth()

  if (!session) {
    redirect('/auth/signin')
  }

  return <SAGEWorkspaceLayout />
}
