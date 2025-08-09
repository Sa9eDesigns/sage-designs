'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Input } from '@/components/ui/input'
import { SAGESettings } from '@/components/ui/sage-settings'
import { 
  Search, 
  Share, 
  Bookmark, 
  MoreHorizontal, 
  Plus, 
  Star,
  Settings,
  User,
  Paperclip,
  Image,
  Mic,
  Send,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  Maximize2,
  X,
  Brain,
  Code,
  Terminal,
  Files,
  MessageSquare,
  BarChart3,
  Globe,
  CheckSquare,
  BookOpen,
  Activity,
  Zap,
  Target,
  TrendingUp,
  Users,
  FolderTree,
  Lightbulb,
  Eye,
  ChevronLeft,
  ChevronRight,
  FolderOpen
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface WorkspaceTask {
  id: string
  title: string
  description: string
  status: 'pending' | 'running' | 'completed' | 'failed'
  progress?: number
  result?: string
  timestamp: Date
  type: 'analysis' | 'generation' | 'organization' | 'research' | 'coding'
}

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  type?: 'text' | 'code' | 'analysis' | 'task'
}

interface WorkspaceFile {
  id: string
  name: string
  path: string
  type: 'file' | 'folder'
  size?: number
  modified: Date
  language?: string
}

export function SAGEWorkspaceLayout() {
  const { data: session } = useSession()
  const searchParams = useSearchParams()
  const workspaceId = searchParams.get('id') || 'default'
  
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [activeView, setActiveView] = useState<'chat' | 'files' | 'tasks' | 'terminal' | 'browser'>('chat')
  const [message, setMessage] = useState('')
  const [isThinking, setIsThinking] = useState(false)
  const [showComputer, setShowComputer] = useState(true)
  const [tasks, setTasks] = useState<WorkspaceTask[]>([])
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [currentTask, setCurrentTask] = useState<string | null>(null)
  const [workspaceName, setWorkspaceName] = useState('Sage Designs Workspace')

  // Initialize with sample data
  useEffect(() => {
    // Sample tasks
    setTasks([
      {
        id: '1',
        title: 'Analyze project structure',
        description: 'Analyzing codebase organization and suggesting improvements',
        status: 'completed',
        progress: 100,
        timestamp: new Date(Date.now() - 3600000),
        type: 'analysis',
        result: 'Found 12 optimization opportunities in file structure'
      },
      {
        id: '2',
        title: 'Generate component documentation',
        description: 'Creating comprehensive documentation for UI components',
        status: 'running',
        progress: 75,
        timestamp: new Date(Date.now() - 1800000),
        type: 'generation'
      },
      {
        id: '3',
        title: 'Refactor utility functions',
        description: 'Optimizing and organizing utility functions',
        status: 'pending',
        timestamp: new Date(),
        type: 'coding'
      }
    ])

    // Sample chat messages
    setChatMessages([
      {
        id: '1',
        role: 'assistant',
        content: 'Hello! I\'m your AI workspace assistant. I can help you with code analysis, file organization, documentation generation, and much more. What would you like to work on today?',
        timestamp: new Date(Date.now() - 7200000),
        type: 'text'
      },
      {
        id: '2',
        role: 'user',
        content: 'Can you analyze my project structure and suggest improvements?',
        timestamp: new Date(Date.now() - 3600000),
        type: 'text'
      },
      {
        id: '3',
        role: 'assistant',
        content: 'I\'ve analyzed your project structure and found several optimization opportunities. The main areas for improvement are:\n\n1. Component organization - Consider grouping related components\n2. Utility functions - Some functions can be consolidated\n3. Asset management - Images and styles could be better organized\n\nWould you like me to help implement these improvements?',
        timestamp: new Date(Date.now() - 3500000),
        type: 'analysis'
      }
    ])
  }, [])

  const handleSendMessage = async () => {
    if (!message.trim()) return
    
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: message,
      timestamp: new Date(),
      type: 'text'
    }
    
    setChatMessages(prev => [...prev, userMessage])
    setMessage('')
    setIsThinking(true)
    
    // Create a new task
    const newTask: WorkspaceTask = {
      id: Date.now().toString(),
      title: message.slice(0, 50) + (message.length > 50 ? '...' : ''),
      description: `Processing: ${message}`,
      status: 'running',
      progress: 0,
      timestamp: new Date(),
      type: 'research'
    }
    setTasks(prev => [newTask, ...prev])
    setCurrentTask(newTask.id)
    
    // Simulate AI processing
    setTimeout(() => {
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `I'll help you with that. Let me analyze your workspace and provide some insights based on your request.`,
        timestamp: new Date(),
        type: 'text'
      }
      
      setChatMessages(prev => [...prev, assistantMessage])
      setIsThinking(false)
      
      // Update task status
      setTasks(prev => prev.map(task => 
        task.id === newTask.id 
          ? { ...task, status: 'completed', progress: 100, result: 'Task completed successfully' }
          : task
      ))
      setCurrentTask(null)
    }, 3000)
  }

  const quickActions = [
    {
      title: 'Analyze Code',
      description: 'Get insights about your codebase',
      icon: BarChart3,
      action: () => handleSendMessage(),
      color: 'from-blue-500 to-blue-600'
    },
    {
      title: 'Generate Docs',
      description: 'Create documentation automatically',
      icon: BookOpen,
      action: () => handleSendMessage(),
      color: 'from-green-500 to-green-600'
    },
    {
      title: 'Organize Files',
      description: 'Improve project structure',
      icon: FolderOpen,
      action: () => handleSendMessage(),
      color: 'from-purple-500 to-purple-600'
    },
    {
      title: 'Code Review',
      description: 'Get AI-powered code review',
      icon: Code,
      action: () => handleSendMessage(),
      color: 'from-orange-500 to-orange-600'
    }
  ]

  return (
    <div className="flex h-screen bg-[#0a0a0a] text-white">
      {/* Left Sidebar */}
      <div className={cn(
        "flex flex-col border-r border-gray-800 transition-all duration-300",
        sidebarCollapsed ? "w-16" : "w-80"
      )}>
        {/* Sidebar Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-sm font-bold">S</span>
            </div>
            {!sidebarCollapsed && (
              <span className="font-semibold text-lg">sage</span>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="text-gray-400 hover:text-white"
          >
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>

        {/* Navigation */}
        <div className="p-2">
          <div className="space-y-1">
            <NavItem
              icon={MessageSquare}
              label="AI Chat"
              active={activeView === 'chat'}
              onClick={() => setActiveView('chat')}
              collapsed={sidebarCollapsed}
            />
            <NavItem
              icon={Files}
              label="Files"
              active={activeView === 'files'}
              onClick={() => setActiveView('files')}
              collapsed={sidebarCollapsed}
            />
            <NavItem
              icon={CheckSquare}
              label="Tasks"
              active={activeView === 'tasks'}
              onClick={() => setActiveView('tasks')}
              collapsed={sidebarCollapsed}
              badge={tasks.filter(t => t.status === 'running').length}
            />
            <NavItem
              icon={Terminal}
              label="Terminal"
              active={activeView === 'terminal'}
              onClick={() => setActiveView('terminal')}
              collapsed={sidebarCollapsed}
            />
            <NavItem
              icon={Globe}
              label="Browser"
              active={activeView === 'browser'}
              onClick={() => setActiveView('browser')}
              collapsed={sidebarCollapsed}
            />
          </div>
        </div>

        {/* Recent Tasks */}
        {!sidebarCollapsed && (
          <div className="flex-1 p-4">
            <h3 className="text-sm font-medium text-gray-400 mb-3">Recent Tasks</h3>
            <ScrollArea className="h-64">
              <div className="space-y-2">
                {tasks.slice(0, 5).map((task) => (
                  <TaskItem key={task.id} task={task} />
                ))}
              </div>
            </ScrollArea>
          </div>
        )}

        {/* Bottom Actions */}
        <div className="p-4 border-t border-gray-800">
          <div className="flex items-center gap-2">
            <SAGESettings>
              <Button variant="ghost" size="sm" className="text-gray-400">
                <Settings className="h-4 w-4" />
              </Button>
            </SAGESettings>
            <Button variant="ghost" size="sm" className="text-gray-400">
              <User className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" className="text-gray-400">
              <Share className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {/* Top Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-800">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" className="text-gray-400">
              <Search className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-lg font-semibold">{workspaceName}</h1>
              <p className="text-sm text-gray-400">AI-powered development workspace</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" className="text-gray-400">
              <Share className="h-4 w-4" />
              Share
            </Button>
            <Button variant="ghost" size="sm" className="text-gray-400">
              <Bookmark className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" className="text-gray-400">
              <Star className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 flex">
          {/* Main Content */}
          <div className="flex-1 flex flex-col">
            <ScrollArea className="flex-1 p-6">
              {activeView === 'chat' && (
                <ChatView 
                  messages={chatMessages}
                  isThinking={isThinking}
                  quickActions={quickActions}
                />
              )}
              {activeView === 'files' && <FilesView />}
              {activeView === 'tasks' && <TasksView tasks={tasks} />}
              {activeView === 'terminal' && <TerminalView />}
              {activeView === 'browser' && <BrowserView />}
            </ScrollArea>

            {/* Message Input - Only show for chat */}
            {activeView === 'chat' && (
              <div className="p-6 border-t border-gray-800">
                <div className="flex items-center gap-2 bg-gray-900 rounded-lg p-3">
                  <Button variant="ghost" size="sm" className="text-gray-400">
                    <Paperclip className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" className="text-gray-400">
                    <Image className="h-4 w-4" />
                  </Button>
                  <Input
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Ask your AI assistant anything..."
                    className="flex-1 bg-transparent border-none focus:ring-0 text-white placeholder-gray-400"
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  />
                  <Button variant="ghost" size="sm" className="text-gray-400">
                    <Mic className="h-4 w-4" />
                  </Button>
                  <Button 
                    size="sm" 
                    className="bg-blue-600 hover:bg-blue-700"
                    onClick={handleSendMessage}
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Right Panel - Computer/Browser */}
          {showComputer && (
            <ComputerPanel 
              isLive={currentTask !== null}
              currentTask={currentTask}
              tasks={tasks}
            />
          )}
        </div>
      </div>
    </div>
  )
}

// Component definitions
function NavItem({
  icon: Icon,
  label,
  active,
  onClick,
  collapsed,
  badge
}: {
  icon: any
  label: string
  active: boolean
  onClick: () => void
  collapsed: boolean
  badge?: number
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors",
        active
          ? "bg-gray-800 text-white"
          : "text-gray-400 hover:text-white hover:bg-gray-800/50"
      )}
    >
      <Icon className="h-4 w-4 flex-shrink-0" />
      {!collapsed && (
        <>
          <span className="flex-1 text-left">{label}</span>
          {badge && badge > 0 && (
            <Badge variant="secondary" className="bg-blue-600 text-white text-xs">
              {badge}
            </Badge>
          )}
        </>
      )}
    </button>
  )
}

function TaskItem({ task }: { task: WorkspaceTask }) {
  const getTaskIcon = (type: WorkspaceTask['type']) => {
    switch (type) {
      case 'analysis': return BarChart3
      case 'generation': return Code
      case 'organization': return FolderOpen
      case 'research': return Globe
      case 'coding': return Terminal
      default: return Activity
    }
  }

  const Icon = getTaskIcon(task.type)
  const statusColor = task.status === 'completed' ? 'text-green-400' :
                     task.status === 'running' ? 'text-blue-400' :
                     task.status === 'failed' ? 'text-red-400' :
                     'text-gray-400'

  return (
    <div className="flex items-center gap-2 p-2 rounded bg-gray-800/50 hover:bg-gray-800 transition-colors">
      <div className="w-6 h-6 bg-gray-700 rounded flex items-center justify-center flex-shrink-0">
        <Icon className="h-3 w-3 text-purple-400" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-xs font-medium text-white truncate">{task.title}</div>
        <div className="text-xs text-gray-400">{task.timestamp.toLocaleTimeString()}</div>
      </div>
      <div className={cn("w-2 h-2 rounded-full",
        task.status === 'completed' ? 'bg-green-400' :
        task.status === 'running' ? 'bg-blue-400 animate-pulse' :
        task.status === 'failed' ? 'bg-red-400' :
        'bg-gray-400'
      )} />
    </div>
  )
}

function ChatView({
  messages,
  isThinking,
  quickActions
}: {
  messages: ChatMessage[]
  isThinking: boolean
  quickActions: any[]
}) {
  return (
    <div className="space-y-6">
      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {quickActions.map((action, index) => (
          <QuickActionCard key={index} {...action} />
        ))}
      </div>

      {/* Chat Messages */}
      <div className="space-y-4">
        {messages.map((message) => (
          <ChatMessageBubble key={message.id} message={message} />
        ))}
        {isThinking && (
          <div className="flex items-center gap-2 text-blue-400">
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
            <span className="text-sm">AI is thinking...</span>
          </div>
        )}
      </div>
    </div>
  )
}

function QuickActionCard({
  title,
  description,
  icon: Icon,
  action,
  color
}: {
  title: string
  description: string
  icon: any
  action: () => void
  color: string
}) {
  return (
    <div
      onClick={action}
      className="group cursor-pointer bg-gray-900 hover:bg-gray-800 border border-gray-700 rounded-lg p-4 transition-all duration-200 hover:border-gray-600"
    >
      <div className={`w-10 h-10 rounded-lg bg-gradient-to-r ${color} flex items-center justify-center mb-3`}>
        <Icon className="h-5 w-5 text-white" />
      </div>
      <h3 className="font-medium text-white mb-1">{title}</h3>
      <p className="text-sm text-gray-400">{description}</p>
    </div>
  )
}

function ChatMessageBubble({ message }: { message: ChatMessage }) {
  return (
    <div className={cn(
      "flex",
      message.role === 'user' ? 'justify-end' : 'justify-start'
    )}>
      <div className={cn(
        "max-w-[80%] rounded-lg p-3",
        message.role === 'user'
          ? 'bg-blue-600 text-white'
          : 'bg-gray-800 text-gray-100'
      )}>
        <div className="text-sm whitespace-pre-wrap">{message.content}</div>
        <div className="text-xs opacity-70 mt-1">
          {message.timestamp.toLocaleTimeString()}
        </div>
      </div>
    </div>
  )
}

function FilesView() {
  const files = [
    { name: 'components', type: 'folder', modified: new Date(), size: null },
    { name: 'app', type: 'folder', modified: new Date(), size: null },
    { name: 'lib', type: 'folder', modified: new Date(), size: null },
    { name: 'package.json', type: 'file', modified: new Date(), size: 2048 },
    { name: 'README.md', type: 'file', modified: new Date(), size: 1024 },
    { name: 'tailwind.config.js', type: 'file', modified: new Date(), size: 512 },
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-white">Project Files</h2>
        <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
          <Plus className="h-4 w-4 mr-2" />
          New File
        </Button>
      </div>

      <div className="bg-gray-900 rounded-lg border border-gray-700">
        <div className="p-4 border-b border-gray-700">
          <Input
            placeholder="Search files..."
            className="bg-gray-800 border-gray-600 text-white placeholder-gray-400"
          />
        </div>

        <div className="divide-y divide-gray-700">
          {files.map((file, index) => (
            <div key={index} className="flex items-center gap-3 p-4 hover:bg-gray-800 transition-colors">
              <div className="w-8 h-8 bg-gray-800 rounded flex items-center justify-center">
                {file.type === 'folder' ? (
                  <FolderTree className="h-4 w-4 text-blue-400" />
                ) : (
                  <Files className="h-4 w-4 text-gray-400" />
                )}
              </div>
              <div className="flex-1">
                <div className="font-medium text-white">{file.name}</div>
                <div className="text-sm text-gray-400">
                  Modified {file.modified.toLocaleDateString()}
                  {file.size && ` • ${(file.size / 1024).toFixed(1)} KB`}
                </div>
              </div>
              <Button variant="ghost" size="sm" className="text-gray-400">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function TasksView({ tasks }: { tasks: WorkspaceTask[] }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-white">AI Tasks</h2>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="bg-blue-600 text-white">
            {tasks.filter(t => t.status === 'running').length} Running
          </Badge>
          <Button size="sm" variant="outline" className="border-gray-600 text-gray-300">
            Clear Completed
          </Button>
        </div>
      </div>

      <div className="space-y-3">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} />
        ))}
      </div>
    </div>
  )
}

function TaskCard({ task }: { task: WorkspaceTask }) {
  const getTaskIcon = (type: WorkspaceTask['type']) => {
    switch (type) {
      case 'analysis': return BarChart3
      case 'generation': return Code
      case 'organization': return FolderOpen
      case 'research': return Globe
      case 'coding': return Terminal
      default: return Activity
    }
  }

  const Icon = getTaskIcon(task.type)
  const statusColor = task.status === 'completed' ? 'text-green-400' :
                     task.status === 'running' ? 'text-blue-400' :
                     task.status === 'failed' ? 'text-red-400' :
                     'text-gray-400'

  return (
    <div className="bg-gray-900 border border-gray-700 rounded-lg p-4">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gray-800 rounded-lg flex items-center justify-center">
            <Icon className="h-4 w-4 text-purple-400" />
          </div>
          <div className="flex-1">
            <h4 className="font-medium text-white">{task.title}</h4>
            <p className="text-sm text-gray-400">{task.description}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className={cn("text-xs", statusColor)}>
            {task.status}
          </Badge>
          <span className="text-xs text-gray-500">
            {task.timestamp.toLocaleTimeString()}
          </span>
        </div>
      </div>

      {task.status === 'running' && task.progress !== undefined && (
        <div className="mb-3">
          <div className="flex justify-between text-xs text-gray-400 mb-1">
            <span>Progress</span>
            <span>{task.progress}%</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-1">
            <div
              className="bg-blue-500 h-1 rounded-full transition-all duration-300"
              style={{ width: `${task.progress}%` }}
            />
          </div>
        </div>
      )}

      {task.result && (
        <div className="text-sm text-gray-300 bg-gray-800 rounded p-2">
          {task.result}
        </div>
      )}
    </div>
  )
}

function TerminalView() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-white">Terminal</h2>
        <Button size="sm" className="bg-green-600 hover:bg-green-700">
          <Plus className="h-4 w-4 mr-2" />
          New Terminal
        </Button>
      </div>

      <div className="bg-black rounded-lg border border-gray-700 h-96">
        <div className="flex items-center gap-2 p-3 border-b border-gray-700">
          <div className="w-3 h-3 bg-red-500 rounded-full"></div>
          <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          <span className="text-sm text-gray-400 ml-2">Terminal</span>
        </div>

        <div className="p-4 font-mono text-sm text-green-400">
          <div>$ npm run dev</div>
          <div className="text-gray-400">
            {`> sage-designs@0.1.0 dev`}<br/>
            {`> next dev`}<br/><br/>
            ▲ Next.js 14.0.0<br/>
            - Local: http://localhost:3000<br/>
            - Ready in 2.1s<br/>
          </div>
          <div className="flex items-center">
            <span>$ </span>
            <div className="w-2 h-4 bg-green-400 ml-1 animate-pulse"></div>
          </div>
        </div>
      </div>
    </div>
  )
}

function BrowserView() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-white">Web Browser</h2>
        <Button size="sm" className="bg-purple-600 hover:bg-purple-700">
          <Globe className="h-4 w-4 mr-2" />
          New Tab
        </Button>
      </div>

      <div className="bg-gray-900 rounded-lg border border-gray-700">
        <div className="flex items-center gap-2 p-3 border-b border-gray-700">
          <Button variant="ghost" size="sm" className="text-gray-400">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" className="text-gray-400">
            <ChevronRight className="h-4 w-4" />
          </Button>
          <div className="flex-1 bg-gray-800 rounded px-3 py-1">
            <span className="text-sm text-gray-400">https://localhost:3000</span>
          </div>
        </div>

        <div className="h-96 bg-white rounded-b-lg p-4">
          <div className="text-center py-12">
            <Globe className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Web Browser</h3>
            <p className="text-gray-600">Navigate to any website or view your local development server</p>
          </div>
        </div>
      </div>
    </div>
  )
}

function ComputerPanel({
  isLive,
  currentTask,
  tasks
}: {
  isLive: boolean
  currentTask: string | null
  tasks: WorkspaceTask[]
}) {
  const runningTask = tasks.find(t => t.id === currentTask)

  return (
    <div className="w-96 border-l border-gray-800 flex flex-col">
      {/* Computer Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-gray-700 rounded flex items-center justify-center">
            <Eye className="h-3 w-3" />
          </div>
          <span className="font-medium">AI Computer</span>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" className="text-gray-400">
            <Maximize2 className="h-3 w-3" />
          </Button>
          <Button variant="ghost" size="sm" className="text-gray-400">
            <X className="h-3 w-3" />
          </Button>
        </div>
      </div>

      {/* Computer Content */}
      <div className="flex-1 bg-gray-900 p-4">
        <div className="text-xs text-gray-400 mb-2">
          AI is using: Code Editor
        </div>
        {runningTask && (
          <div className="text-xs text-gray-500 mb-4">
            {runningTask.description}
          </div>
        )}

        {/* Code Editor Simulation */}
        <div className="bg-black rounded text-green-400 p-4 text-xs font-mono">
          <div className="space-y-1">
            <div><span className="text-blue-400">import</span> <span className="text-yellow-400">React</span> <span className="text-blue-400">from</span> <span className="text-green-400">'react'</span></div>
            <div><span className="text-blue-400">import</span> <span className="text-yellow-400">{ Button }</span> <span className="text-blue-400">from</span> <span className="text-green-400">'@/components/ui/button'</span></div>
            <div></div>
            <div><span className="text-blue-400">export function</span> <span className="text-yellow-400">Component</span>() {`{`}</div>
            <div>  <span className="text-blue-400">return</span> (</div>
            <div>    <span className="text-red-400">&lt;div</span> <span className="text-green-400">className</span>=<span className="text-green-400">"p-4"</span><span className="text-red-400">&gt;</span></div>
            <div>      <span className="text-red-400">&lt;Button&gt;</span>Click me<span className="text-red-400">&lt;/Button&gt;</span></div>
            <div>    <span className="text-red-400">&lt;/div&gt;</span></div>
            <div>  )</div>
            <div>{`}`}</div>
          </div>
        </div>
      </div>

      {/* Media Controls */}
      <div className="p-4 border-t border-gray-800">
        <div className="flex items-center gap-2 mb-2">
          <Button variant="ghost" size="sm" className="text-gray-400">
            <SkipBack className="h-3 w-3" />
          </Button>
          <Button variant="ghost" size="sm" className="text-gray-400">
            <Play className="h-3 w-3" />
          </Button>
          <Button variant="ghost" size="sm" className="text-gray-400">
            <SkipForward className="h-3 w-3" />
          </Button>
          <div className="flex-1 h-1 bg-gray-700 rounded">
            <div className="w-3/4 h-full bg-blue-500 rounded"></div>
          </div>
          {isLive && (
            <Badge variant="destructive" className="text-xs">
              live
            </Badge>
          )}
        </div>

        {/* Status */}
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
          <span>AI is working: {runningTask?.title || 'Analyzing workspace...'}</span>
        </div>
      </div>
    </div>
  )
}
