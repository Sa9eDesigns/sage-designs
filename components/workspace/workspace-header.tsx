'use client'

import { useSession, signOut } from 'next-auth/react'
import { useWorkspaceStore } from '@/lib/stores/workspace-store'
import { useChatStore } from '@/lib/stores/chat-store'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { 
  Settings, 
  LogOut, 
  User, 
  Briefcase,
  Brain,
  Activity,
  Zap
} from 'lucide-react'

export function WorkspaceHeader() {
  const { data: session } = useSession()
  const { currentWorkspace } = useWorkspaceStore()
  const { agentStatus, currentStep } = useChatStore()

  const getAgentStatusInfo = () => {
    switch (agentStatus) {
      case 'thinking':
        return { icon: Brain, label: 'Thinking', color: 'bg-blue-500' }
      case 'executing':
        return { icon: Zap, label: 'Executing', color: 'bg-green-500' }
      case 'error':
        return { icon: Activity, label: 'Error', color: 'bg-red-500' }
      default:
        return { icon: Activity, label: 'Ready', color: 'bg-gray-500' }
    }
  }

  const statusInfo = getAgentStatusInfo()
  const StatusIcon = statusInfo.icon

  return (
    <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-14 items-center justify-between px-4">
        <div className="flex items-center gap-4">
          {/* Workspace Info */}
          <div className="flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-primary" />
            <div>
              <h1 className="font-semibold text-sm">
                {currentWorkspace?.name || 'Personal Workspace'}
              </h1>
              {currentWorkspace?.description && (
                <p className="text-xs text-muted-foreground">
                  {currentWorkspace.description}
                </p>
              )}
            </div>
          </div>

          {/* Agent Status */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <div className={`w-2 h-2 rounded-full ${statusInfo.color} ${
                agentStatus === 'thinking' || agentStatus === 'executing' ? 'animate-pulse' : ''
              }`} />
              <StatusIcon className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">
                {statusInfo.label}
              </span>
            </div>
            {currentStep && (
              <Badge variant="secondary" className="text-xs">
                {currentStep}
              </Badge>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Quick Actions */}
          <Button variant="ghost" size="sm" className="h-8">
            <Settings className="h-4 w-4" />
          </Button>

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                <Avatar className="h-8 w-8">
                  <AvatarImage 
                    src={session?.user?.image || ''} 
                    alt={session?.user?.name || ''} 
                  />
                  <AvatarFallback>
                    {session?.user?.name?.charAt(0) || 'U'}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">
                    {session?.user?.name}
                  </p>
                  <p className="text-xs leading-none text-muted-foreground">
                    {session?.user?.email}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <User className="mr-2 h-4 w-4" />
                <span>Profile</span>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Settings className="mr-2 h-4 w-4" />
                <span>Settings</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => signOut()}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
