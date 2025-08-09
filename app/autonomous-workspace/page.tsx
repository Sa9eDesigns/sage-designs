import { Metadata } from 'next'
import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { AssistantWorkspace } from '@/components/workspace/assistant-workspace'

export const metadata: Metadata = {
  title: 'AI Assistant Workspace | SAGE Designs',
  description: 'Advanced AI assistant workspace with resizable panels, intelligent workflows, and comprehensive development tools.',
  keywords: [
    'AI assistant',
    'workspace',
    'resizable panels',
    'development tools',
    'intelligent workflows',
    'React development',
    'TypeScript',
    'automated assistance'
  ],
}

export default async function AutonomousWorkspacePage() {
  const session = await auth()

  if (!session?.user) {
    redirect('/auth/signin?callbackUrl=/autonomous-workspace')
  }

  // For demo purposes, we'll use a default workspace ID
  // In production, this would come from the user's workspace selection
  const workspaceId = 'assistant-workspace'

  return (
    <AssistantWorkspace
      workspaceId={workspaceId}
      className="h-screen"
    />
  )
}
