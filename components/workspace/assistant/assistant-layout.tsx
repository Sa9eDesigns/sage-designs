'use client'

import { useState, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from '@/components/ui/resizable'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  Brain,
  Settings,
  Activity,
  Maximize2,
  Minimize2,
  Files,
  Code,
  Terminal,
  FileText,
  Monitor,
  MessageSquare,
  Wrench,
  BarChart3
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { AIChatInterface } from './ai-chat-interface'
import { QuickActions } from './quick-actions'
import { TaskManager, TaskItem } from './task-manager'
import { ToolExecutionDisplay, ToolCall } from './tool-execution-display'
import { FileExplorer } from '../file-explorer'
import { TerminalPanel } from '../terminal-panel'
import { ReactProjectManager } from '../react-project-manager'

interface AssistantLayoutProps {
  workspaceId: string
  className?: string
}

interface PanelState {
  collapsed: boolean
  size: number
}

interface LayoutState {
  leftPanel: PanelState
  rightPanel: PanelState
  bottomPanel: PanelState
}

export function AssistantLayout({ workspaceId, className }: AssistantLayoutProps) {
  const { data: session } = useSession()
  
  // Layout state management
  const [layout, setLayout] = useState<LayoutState>({
    leftPanel: { collapsed: false, size: 35 },
    rightPanel: { collapsed: false, size: 25 },
    bottomPanel: { collapsed: false, size: 30 }
  })
  
  // Active tabs
  const [activeLeftTab, setActiveLeftTab] = useState('chat')
  const [activeRightTab, setActiveRightTab] = useState('files')
  const [activeBottomTab, setActiveBottomTab] = useState('terminal')
  
  // AI state
  const [tasks, setTasks] = useState<TaskItem[]>([])
  const [toolCalls, setToolCalls] = useState<ToolCall[]>([])
  const [isAIActive, setIsAIActive] = useState(false)

  // Panel collapse handlers
  const togglePanel = useCallback((panel: keyof LayoutState) => {
    setLayout(prev => ({
      ...prev,
      [panel]: {
        ...prev[panel],
        collapsed: !prev[panel].collapsed
      }
    }))
  }, [])

  // AI event handlers
  const handleToolCall = useCallback((toolCall: any) => {
    console.log('Tool call received:', toolCall)
    setIsAIActive(true)
    
    // Create tool call record
    const newToolCall: ToolCall = {
      id: toolCall.toolCallId,
      name: toolCall.toolName,
      args: toolCall.args,
      status: 'running',
      startTime: new Date(),
    }
    setToolCalls(prev => [newToolCall, ...prev])
    
    // Create task record
    const newTask: TaskItem = {
      id: toolCall.toolCallId,
      title: `${toolCall.toolName}`,
      description: `Executing ${toolCall.toolName} with parameters`,
      status: 'running',
      progress: 50,
      timestamp: new Date(),
      type: 'analysis',
    }
    setTasks(prev => [newTask, ...prev.slice(0, 9)]) // Keep only 10 recent tasks
  }, [])

  const handleToolResult = useCallback((toolCall: any, result: any) => {
    console.log('Tool result received:', toolCall, result)
    setIsAIActive(false)
    
    // Update tool call
    setToolCalls(prev => prev.map(tc => 
      tc.id === toolCall.toolCallId 
        ? { 
            ...tc, 
            result, 
            status: 'completed',
            endTime: new Date()
          }
        : tc
    ))
    
    // Update task
    setTasks(prev => prev.map(task =>
      task.id === toolCall.toolCallId
        ? { 
            ...task, 
            status: 'completed', 
            progress: 100, 
            result 
          }
        : task
    ))
  }, [])

  const handleQuickAction = useCallback((message: string) => {
    // This will be handled by the chat interface
    console.log('Quick action triggered:', message)
    // For now, we'll just log it - the actual implementation would need to
    // communicate with the chat interface to send the message
  }, [])

  const handleTaskAction = useCallback((taskId: string, action: 'retry' | 'cancel' | 'delete') => {
    console.log('Task action:', taskId, action)
    
    switch (action) {
      case 'delete':
        setTasks(prev => prev.filter(task => task.id !== taskId))
        setToolCalls(prev => prev.filter(tc => tc.id !== taskId))
        break
      case 'cancel':
        setTasks(prev => prev.map(task =>
          task.id === taskId ? { ...task, status: 'cancelled' } : task
        ))
        setToolCalls(prev => prev.map(tc =>
          tc.id === taskId ? { ...tc, status: 'failed' } : tc
        ))
        break
      case 'retry':
        // Implementation would depend on how retries are handled
        console.log('Retry not implemented yet')
        break
    }
  }, [])

  return (
    <div className={cn("h-screen bg-background text-foreground", className)}>
      {/* Header */}
      <div className="h-14 border-b border-border flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <Brain className="h-4 w-4 text-white" />
          </div>
          <div>
            <h1 className="font-semibold text-lg">AI Assistant Workspace</h1>
            <p className="text-xs text-muted-foreground">Intelligent development environment</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {isAIActive && (
            <div className="flex items-center gap-2 text-blue-500">
              <Activity className="h-4 w-4 animate-pulse" />
              <span className="text-sm">AI Active</span>
            </div>
          )}
          <Badge variant="secondary" className="text-xs">
            {tasks.filter(t => t.status === 'running').length} active
          </Badge>
          <Button variant="ghost" size="sm">
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Main Layout */}
      <div className="h-[calc(100vh-3.5rem)]">
        <ResizablePanelGroup direction="horizontal">
          {/* Left Panel - Chat & Quick Actions */}
          <ResizablePanel 
            defaultSize={layout.leftPanel.size} 
            minSize={25}
            collapsible={layout.leftPanel.collapsed}
            onCollapse={() => togglePanel('leftPanel')}
            onExpand={() => togglePanel('leftPanel')}
          >
            <div className="h-full flex flex-col border-r border-border">
              <Tabs value={activeLeftTab} onValueChange={setActiveLeftTab} className="h-full">
                <div className="flex items-center justify-between px-4 py-2 border-b border-border">
                  <TabsList className="h-8">
                    <TabsTrigger value="chat" className="text-xs">
                      <MessageSquare className="h-3 w-3 mr-1" />
                      Chat
                    </TabsTrigger>
                    <TabsTrigger value="actions" className="text-xs">
                      <Wrench className="h-3 w-3 mr-1" />
                      Actions
                    </TabsTrigger>
                    <TabsTrigger value="tasks" className="text-xs">
                      <BarChart3 className="h-3 w-3 mr-1" />
                      Tasks
                    </TabsTrigger>
                  </TabsList>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => togglePanel('leftPanel')}
                  >
                    {layout.leftPanel.collapsed ? <Maximize2 className="h-3 w-3" /> : <Minimize2 className="h-3 w-3" />}
                  </Button>
                </div>
                
                <TabsContent value="chat" className="h-[calc(100%-3rem)] m-0">
                  <AIChatInterface
                    workspaceId={workspaceId}
                    onToolCall={handleToolCall}
                    onToolResult={handleToolResult}
                  />
                </TabsContent>
                
                <TabsContent value="actions" className="h-[calc(100%-3rem)] m-0">
                  <ScrollArea className="h-full p-4">
                    <QuickActions 
                      onActionClick={handleQuickAction}
                      compact={true}
                    />
                  </ScrollArea>
                </TabsContent>
                
                <TabsContent value="tasks" className="h-[calc(100%-3rem)] m-0">
                  <ScrollArea className="h-full p-4">
                    <TaskManager
                      tasks={tasks}
                      onTaskAction={handleTaskAction}
                      compact={true}
                    />
                  </ScrollArea>
                </TabsContent>
              </Tabs>
            </div>
          </ResizablePanel>

          <ResizableHandle withHandle />

          {/* Center Panel - Main Content */}
          <ResizablePanel defaultSize={40} minSize={30}>
            <ResizablePanelGroup direction="vertical">
              {/* Main Editor/Content Area */}
              <ResizablePanel defaultSize={70} minSize={40}>
                <div className="h-full flex flex-col">
                  <div className="p-4 border-b border-border">
                    <h2 className="font-medium">Workspace</h2>
                  </div>
                  <div className="flex-1 p-6 flex items-center justify-center">
                    <div className="text-center max-w-md">
                      <Monitor className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">Ready to Assist</h3>
                      <p className="text-muted-foreground">
                        Your AI assistant is ready to help with development tasks. 
                        Start a conversation or use quick actions to begin.
                      </p>
                      
                      {toolCalls.length > 0 && (
                        <div className="mt-6">
                          <h4 className="text-sm font-medium mb-3">Recent Tool Executions</h4>
                          <ToolExecutionDisplay
                            toolCalls={toolCalls.slice(0, 3)}
                            realTime={true}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </ResizablePanel>

              <ResizableHandle withHandle />

              {/* Bottom Panel - Terminal/Tools */}
              <ResizablePanel 
                defaultSize={layout.bottomPanel.size} 
                minSize={20}
                collapsible={layout.bottomPanel.collapsed}
                onCollapse={() => togglePanel('bottomPanel')}
                onExpand={() => togglePanel('bottomPanel')}
              >
                <div className="h-full border-t border-border">
                  <Tabs value={activeBottomTab} onValueChange={setActiveBottomTab} className="h-full">
                    <div className="flex items-center justify-between px-4 py-2 border-b border-border">
                      <TabsList className="h-8">
                        <TabsTrigger value="terminal" className="text-xs">
                          <Terminal className="h-3 w-3 mr-1" />
                          Terminal
                        </TabsTrigger>
                        <TabsTrigger value="tools" className="text-xs">
                          <Wrench className="h-3 w-3 mr-1" />
                          Tools
                        </TabsTrigger>
                        <TabsTrigger value="output" className="text-xs">
                          <FileText className="h-3 w-3 mr-1" />
                          Output
                        </TabsTrigger>
                      </TabsList>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => togglePanel('bottomPanel')}
                      >
                        {layout.bottomPanel.collapsed ? <Maximize2 className="h-3 w-3" /> : <Minimize2 className="h-3 w-3" />}
                      </Button>
                    </div>
                    
                    <TabsContent value="terminal" className="h-[calc(100%-3rem)] m-0">
                      <TerminalPanel />
                    </TabsContent>
                    
                    <TabsContent value="tools" className="h-[calc(100%-3rem)] m-0 p-4">
                      <ToolExecutionDisplay
                        toolCalls={toolCalls}
                        realTime={true}
                      />
                    </TabsContent>
                    
                    <TabsContent value="output" className="h-[calc(100%-3rem)] m-0 p-4">
                      <ScrollArea className="h-full">
                        <div className="text-sm text-muted-foreground">
                          Output and logs will appear here...
                        </div>
                      </ScrollArea>
                    </TabsContent>
                  </Tabs>
                </div>
              </ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>

          <ResizableHandle withHandle />

          {/* Right Panel - Files & Tools */}
          <ResizablePanel 
            defaultSize={layout.rightPanel.size} 
            minSize={20}
            collapsible={layout.rightPanel.collapsed}
            onCollapse={() => togglePanel('rightPanel')}
            onExpand={() => togglePanel('rightPanel')}
          >
            <div className="h-full border-l border-border">
              <Tabs value={activeRightTab} onValueChange={setActiveRightTab} className="h-full">
                <div className="flex items-center justify-between px-4 py-2 border-b border-border">
                  <TabsList className="h-8">
                    <TabsTrigger value="files" className="text-xs">
                      <Files className="h-3 w-3 mr-1" />
                      Files
                    </TabsTrigger>
                    <TabsTrigger value="projects" className="text-xs">
                      <Code className="h-3 w-3 mr-1" />
                      Projects
                    </TabsTrigger>
                  </TabsList>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => togglePanel('rightPanel')}
                  >
                    {layout.rightPanel.collapsed ? <Maximize2 className="h-3 w-3" /> : <Minimize2 className="h-3 w-3" />}
                  </Button>
                </div>
                
                <TabsContent value="files" className="h-[calc(100%-3rem)] m-0">
                  <FileExplorer />
                </TabsContent>
                
                <TabsContent value="projects" className="h-[calc(100%-3rem)] m-0">
                  <ReactProjectManager workspaceId={workspaceId} />
                </TabsContent>
              </Tabs>
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  )
}
