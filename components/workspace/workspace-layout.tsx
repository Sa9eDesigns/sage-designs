'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useWorkspaceStore } from '@/lib/stores/workspace-store'
import { useChatStore } from '@/lib/stores/chat-store'
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from '@/components/ui/resizable'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  Sidebar, 
  SidebarContent, 
  SidebarHeader, 
  SidebarProvider,
  SidebarTrigger 
} from '@/components/ui/sidebar'
import {
  Files,
  CheckSquare,
  Terminal,
  BookOpen,
  MessageSquare,
  Globe,
  Settings,
  Plus,
  ChevronLeft,
  ChevronRight,
  Code
} from 'lucide-react'
import { ChatInterface } from '@/components/chat/chat-interface'
import { FileExplorer } from './file-explorer'
import { TaskManager } from './task-manager'
import { TerminalPanel } from './terminal-panel'
import { KnowledgeBase } from './knowledge-base'
import { WebBrowsingPanel } from './web-browsing-panel'
import { ReactProjectManager } from './react-project-manager'
import { WorkspaceHeader } from './workspace-header'
import { cn } from '@/lib/utils'

export function WorkspaceLayout() {
  const { data: session } = useSession()
  const {
    currentWorkspace,
    sidebarCollapsed,
    activePanel,
    setSidebarCollapsed,
    setActivePanel,
  } = useWorkspaceStore()
  
  const { createChat, currentChatId } = useChatStore()

  // Create initial chat if none exists
  useEffect(() => {
    if (session?.user && !currentChatId) {
      createChat(currentWorkspace?.id)
    }
  }, [session, currentChatId, createChat, currentWorkspace])

  if (!session?.user) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Please sign in</h2>
          <p className="text-muted-foreground">You need to be signed in to access the workspace.</p>
        </div>
      </div>
    )
  }

  return (
    <SidebarProvider>
      <div className="flex h-screen bg-background">
        {/* Sidebar */}
        <Sidebar 
          className={cn(
            'border-r transition-all duration-300',
            sidebarCollapsed ? 'w-12' : 'w-80'
          )}
        >
          <SidebarHeader className="p-4 border-b">
            <div className="flex items-center justify-between">
              {!sidebarCollapsed && (
                <div>
                  <h2 className="font-semibold">
                    {currentWorkspace?.name || 'SAGE Designs'}
                  </h2>
                  {currentWorkspace?.description && (
                    <p className="text-xs text-muted-foreground">
                      {currentWorkspace.description}
                    </p>
                  )}
                </div>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className="h-8 w-8 p-0"
              >
                {sidebarCollapsed ? (
                  <ChevronRight className="h-4 w-4" />
                ) : (
                  <ChevronLeft className="h-4 w-4" />
                )}
              </Button>
            </div>
          </SidebarHeader>

          <SidebarContent>
            {!sidebarCollapsed ? (
              <Tabs value={activePanel} onValueChange={(value) => setActivePanel(value as any)}>
                <TabsList className="grid w-full grid-cols-7 m-2">
                  <TabsTrigger value="files" className="p-2">
                    <Files className="h-4 w-4" />
                  </TabsTrigger>
                  <TabsTrigger value="tasks" className="p-2">
                    <CheckSquare className="h-4 w-4" />
                  </TabsTrigger>
                  <TabsTrigger value="terminal" className="p-2">
                    <Terminal className="h-4 w-4" />
                  </TabsTrigger>
                  <TabsTrigger value="react" className="p-2">
                    <Code className="h-4 w-4" />
                  </TabsTrigger>
                  <TabsTrigger value="knowledge" className="p-2">
                    <BookOpen className="h-4 w-4" />
                  </TabsTrigger>
                  <TabsTrigger value="web" className="p-2">
                    <Globe className="h-4 w-4" />
                  </TabsTrigger>
                  <TabsTrigger value="chat" className="p-2">
                    <MessageSquare className="h-4 w-4" />
                  </TabsTrigger>
                </TabsList>

                <div className="px-2 pb-2">
                  <TabsContent value="files" className="mt-0">
                    <FileExplorer />
                  </TabsContent>
                  
                  <TabsContent value="tasks" className="mt-0">
                    <TaskManager />
                  </TabsContent>
                  
                  <TabsContent value="terminal" className="mt-0">
                    <TerminalPanel />
                  </TabsContent>

                  <TabsContent value="react" className="mt-0">
                    <ReactProjectManager workspaceId={currentWorkspace?.id || ''} />
                  </TabsContent>

                  <TabsContent value="knowledge" className="mt-0">
                    <KnowledgeBase />
                  </TabsContent>

                  <TabsContent value="web" className="mt-0">
                    <WebBrowsingPanel />
                  </TabsContent>

                  <TabsContent value="chat" className="mt-0">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <h3 className="font-medium">Chat History</h3>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => createChat(currentWorkspace?.id)}
                          className="h-8 w-8 p-0"
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                      <ScrollArea className="h-[400px]">
                        <div className="space-y-1">
                          {/* Chat history would go here */}
                          <p className="text-sm text-muted-foreground p-2">
                            No previous chats
                          </p>
                        </div>
                      </ScrollArea>
                    </div>
                  </TabsContent>
                </div>
              </Tabs>
            ) : (
              <div className="flex flex-col items-center gap-2 p-2">
                <Button
                  variant={activePanel === 'files' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setActivePanel('files')}
                  className="w-8 h-8 p-0"
                >
                  <Files className="h-4 w-4" />
                </Button>
                <Button
                  variant={activePanel === 'tasks' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setActivePanel('tasks')}
                  className="w-8 h-8 p-0"
                >
                  <CheckSquare className="h-4 w-4" />
                </Button>
                <Button
                  variant={activePanel === 'terminal' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setActivePanel('terminal')}
                  className="w-8 h-8 p-0"
                >
                  <Terminal className="h-4 w-4" />
                </Button>
                <Button
                  variant={activePanel === 'knowledge' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setActivePanel('knowledge')}
                  className="w-8 h-8 p-0"
                >
                  <BookOpen className="h-4 w-4" />
                </Button>
                <Button
                  variant={activePanel === 'chat' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setActivePanel('chat')}
                  className="w-8 h-8 p-0"
                >
                  <MessageSquare className="h-4 w-4" />
                </Button>
              </div>
            )}
          </SidebarContent>
        </Sidebar>

        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          <WorkspaceHeader />
          
          <ResizablePanelGroup direction="horizontal" className="flex-1">
            {/* Editor/Content Panel */}
            <ResizablePanel defaultSize={60} minSize={30}>
              <div className="h-full flex flex-col">
                {/* Editor tabs would go here */}
                <div className="flex-1 p-4">
                  <div className="h-full border-2 border-dashed border-muted-foreground/25 rounded-lg flex items-center justify-center">
                    <div className="text-center">
                      <Files className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No file selected</h3>
                      <p className="text-muted-foreground">
                        Select a file from the explorer or create a new one
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </ResizablePanel>

            <ResizableHandle />

            {/* Chat Panel */}
            <ResizablePanel defaultSize={40} minSize={25}>
              <ChatInterface className="h-full" />
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>
      </div>
    </SidebarProvider>
  )
}
