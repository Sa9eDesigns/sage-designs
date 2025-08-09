'use client'

import { AssistantLayout } from './assistant/assistant-layout'

interface AssistantWorkspaceProps {
  workspaceId: string
  className?: string
}

export function AssistantWorkspace({ workspaceId, className }: AssistantWorkspaceProps) {
  return (
    <AssistantLayout
      workspaceId={workspaceId}
      className={className}
    />
  )
}
