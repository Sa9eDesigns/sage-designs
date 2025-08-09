'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { SAGELayout } from '@/components/ui/sage-layout'
import { useWorkspaceAI, type AnalysisType, type SuggestionType } from '@/hooks/use-workspace-ai'
import { getSAGEConfig, getSAGEGreeting } from '@/lib/ai/sage-agent'
import {
  Brain,
  Lightbulb,
  MessageSquare,
  BarChart3,
  FolderTree,
  Activity,
  CheckSquare,
  Loader2,
  Sparkles,
  FileText,
  FolderOpen,
  Code,
  Terminal,
  Globe,
  Zap,
  Target,
  TrendingUp,
  Users,
  Settings,
  Play,
  Pause,
  RotateCcw
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface WorkspaceAIAssistantProps {
  workspaceId: string
  workspaceName: string
}

interface AITask {
  id: string
  title: string
  description: string
  status: 'pending' | 'running' | 'completed' | 'failed'
  progress?: number
  result?: string
  timestamp: Date
  type: 'analysis' | 'generation' | 'organization' | 'research'
}

interface AIInsight {
  id: string
  type: 'optimization' | 'security' | 'performance' | 'architecture' | 'best-practice'
  title: string
  description: string
  impact: 'low' | 'medium' | 'high'
  actionable: boolean
  category: string
}

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  type?: 'text' | 'code' | 'analysis' | 'task'
  metadata?: any
}

export function WorkspaceAIAssistant({ workspaceId, workspaceName }: WorkspaceAIAssistantProps) {
  const [activeView, setActiveView] = useState<'chat' | 'insights' | 'tasks'>('chat')
  const [isThinking, setIsThinking] = useState(false)
  const [showComputer, setShowComputer] = useState(false)
  const [tasks, setTasks] = useState<AITask[]>([])
  const [insights, setInsights] = useState<AIInsight[]>([])
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [currentTask, setCurrentTask] = useState<string | null>(null)

  // Get SAGE agent configuration
  const sageConfig = getSAGEConfig()

  const {
    // State
    isAnalyzing,
    isLoadingSuggestions,
    isChatLoading,
    analysis,
    suggestions,
    messages,
    input,
    chatError,

    // Actions
    analyzeWorkspace,
    getSuggestions,
    askWorkspaceAI,
    clearChat,
    handleInputChange,
    handleSubmit,

    // Quick actions
    organizeWorkspace,
    generateContent,
    analyzeContent,

    // Utilities
    hasAnalysis,
    hasSuggestions,
    hasMessages,
    isLoading,
  } = useWorkspaceAI({
    workspaceId,
    onError: (error) => {
      toast.error(`AI Error: ${error.message}`)
    },
    onSuccess: (data) => {
      toast.success('AI operation completed successfully')
    },
  })

  // Initialize with some sample data
  useEffect(() => {
    // Sample insights
    setInsights([
      {
        id: '1',
        type: 'performance',
        title: 'Bundle Size Optimization',
        description: 'Your main bundle is 2.3MB. Consider code splitting to improve load times.',
        impact: 'high',
        actionable: true,
        category: 'Performance'
      },
      {
        id: '2',
        type: 'security',
        title: 'Dependency Vulnerabilities',
        description: '3 packages have known security vulnerabilities. Update recommended.',
        impact: 'medium',
        actionable: true,
        category: 'Security'
      },
      {
        id: '3',
        type: 'best-practice',
        title: 'Code Organization',
        description: 'Consider implementing a more consistent folder structure for better maintainability.',
        impact: 'medium',
        actionable: true,
        category: 'Architecture'
      }
    ])

    // Sample tasks
    setTasks([
      {
        id: '1',
        title: 'Analyze workspace structure',
        description: 'Analyzing file organization and suggesting improvements',
        status: 'completed',
        progress: 100,
        timestamp: new Date(Date.now() - 3600000),
        type: 'analysis',
        result: 'Found 15 optimization opportunities'
      },
      {
        id: '2',
        title: 'Generate documentation',
        description: 'Creating comprehensive README and API docs',
        status: 'running',
        progress: 65,
        timestamp: new Date(Date.now() - 1800000),
        type: 'generation'
      }
    ])
  }, [])

  const handleSendMessage = async (message: string) => {
    if (!message.trim()) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: message,
      timestamp: new Date(),
      type: 'text'
    }

    setChatMessages(prev => [...prev, userMessage])
    setIsThinking(true)
    setShowComputer(true)

    // Create a new task
    const newTask: AITask = {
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
        content: `I'll help you with that. Let me analyze your workspace and provide some insights.`,
        timestamp: new Date(),
        type: 'text'
      }

      setChatMessages(prev => [...prev, assistantMessage])
      setIsThinking(false)

      // Update task status
      setTasks(prev => prev.map(task =>
        task.id === newTask.id
          ? { ...task, status: 'completed', progress: 100, result: 'Analysis completed successfully' }
          : task
      ))
      setCurrentTask(null)
    }, 3000)
  }

  const getTaskIcon = (type: AITask['type']) => {
    switch (type) {
      case 'analysis': return BarChart3
      case 'generation': return Code
      case 'organization': return FolderOpen
      case 'research': return Globe
      default: return Activity
    }
  }

  const getInsightIcon = (type: AIInsight['type']) => {
    switch (type) {
      case 'performance': return TrendingUp
      case 'security': return Settings
      case 'optimization': return Zap
      case 'architecture': return FolderTree
      case 'best-practice': return Target
      default: return Lightbulb
    }
  }

  return (
    <SAGELayout
      title={`${sageConfig.name} - ${workspaceName}`}
      subtitle={sageConfig.role}
      showComputer={showComputer}
      isLive={currentTask !== null}
    >
      <div className="space-y-6">
        {/* Quick Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <QuickActionCard
            title="Analyze Workspace"
            description="Get insights about your project structure and code quality"
            icon={BarChart3}
            onClick={() => handleSendMessage("Analyze my workspace structure and provide optimization suggestions")}
            color="from-blue-500 to-blue-600"
          />
          <QuickActionCard
            title="Generate Content"
            description="Create documentation, code templates, or project files"
            icon={Code}
            onClick={() => handleSendMessage("Help me generate documentation for this project")}
            color="from-green-500 to-green-600"
          />
          <QuickActionCard
            title="Organize Files"
            description="Get suggestions for better project organization"
            icon={FolderOpen}
            onClick={() => handleSendMessage("Help me organize my project files and folders")}
            color="from-purple-500 to-purple-600"
          />
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 bg-gray-900 rounded-lg p-1">
          <Button
            variant={activeView === 'chat' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setActiveView('chat')}
            className={cn(
              "flex-1",
              activeView === 'chat' && "bg-gray-700 text-white"
            )}
          >
            <MessageSquare className="h-4 w-4 mr-2" />
            Chat
          </Button>
          <Button
            variant={activeView === 'insights' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setActiveView('insights')}
            className={cn(
              "flex-1",
              activeView === 'insights' && "bg-gray-700 text-white"
            )}
          >
            <Lightbulb className="h-4 w-4 mr-2" />
            Insights ({insights.length})
          </Button>
          <Button
            variant={activeView === 'tasks' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setActiveView('tasks')}
            className={cn(
              "flex-1",
              activeView === 'tasks' && "bg-gray-700 text-white"
            )}
          >
            <Activity className="h-4 w-4 mr-2" />
            Tasks ({tasks.length})
          </Button>
        </div>

        {/* Content Sections */}
        {activeView === 'chat' && (
          <div className="space-y-4">
            {/* Chat Messages */}
            <div className="space-y-4">
              {chatMessages.length === 0 ? (
                <div className="text-center py-12">
                  <Brain className="h-12 w-12 text-gray-600 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-300 mb-2">
                    {getSAGEGreeting().split('.')[0]}!
                  </h3>
                  <p className="text-gray-400 mb-6">
                    {sageConfig.capabilities.slice(0, 4).join(', ').toLowerCase()}, and much more.
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {sageConfig.specialties.slice(0, 4).map((specialty, index) => (
                      <Badge key={index} variant="secondary" className="bg-gray-800 text-gray-300">
                        {specialty}
                      </Badge>
                    ))}
                  </div>
                </div>
              ) : (
                <ScrollArea className="h-96">
                  <div className="space-y-4 pr-4">
                    {chatMessages.map((message) => (
                      <ChatMessageBubble key={message.id} message={message} />
                    ))}
                    {isThinking && (
                      <div className="flex items-center gap-2 text-blue-400">
                        <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                        <span className="text-sm">AI is thinking...</span>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              )}
            </div>
          </div>
        )}

        {activeView === 'insights' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">Workspace Insights</h3>
              <Button
                size="sm"
                onClick={() => handleSendMessage("Analyze my workspace and provide new insights")}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>
            <div className="grid gap-4">
              {insights.map((insight) => (
                <InsightCard key={insight.id} insight={insight} />
              ))}
            </div>
          </div>
        )}

        {activeView === 'tasks' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">AI Tasks</h3>
              <div className="flex items-center gap-2">
                {currentTask && (
                  <Badge variant="destructive" className="animate-pulse">
                    Running
                  </Badge>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setTasks([])}
                  className="border-gray-600 text-gray-300"
                >
                  Clear All
                </Button>
              </div>
            </div>
            <div className="space-y-3">
              {tasks.map((task) => (
                <TaskCard key={task.id} task={task} />
              ))}
              {tasks.length === 0 && (
                <div className="text-center py-8 text-gray-400">
                  No tasks yet. Start a conversation to see AI tasks in action.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </SAGELayout>
  )
}

// Component definitions
function QuickActionCard({
  title,
  description,
  icon: Icon,
  onClick,
  color
}: {
  title: string
  description: string
  icon: any
  onClick: () => void
  color: string
}) {
  return (
    <div
      onClick={onClick}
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
        <div className="text-sm">{message.content}</div>
        <div className="text-xs opacity-70 mt-1">
          {message.timestamp.toLocaleTimeString()}
        </div>
      </div>
    </div>
  )
}

function InsightCard({ insight }: { insight: AIInsight }) {
  const Icon = insight.type === 'performance' ? TrendingUp :
              insight.type === 'security' ? Settings :
              insight.type === 'optimization' ? Zap :
              insight.type === 'architecture' ? FolderTree :
              Lightbulb

  const impactColor = insight.impact === 'high' ? 'text-red-400' :
                     insight.impact === 'medium' ? 'text-yellow-400' :
                     'text-green-400'

  return (
    <div className="bg-gray-900 border border-gray-700 rounded-lg p-4">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gray-800 rounded-lg flex items-center justify-center">
            <Icon className="h-4 w-4 text-blue-400" />
          </div>
          <div>
            <h4 className="font-medium text-white">{insight.title}</h4>
            <Badge variant="secondary" className="text-xs mt-1">
              {insight.category}
            </Badge>
          </div>
        </div>
        <Badge variant="outline" className={cn("text-xs", impactColor)}>
          {insight.impact} impact
        </Badge>
      </div>
      <p className="text-sm text-gray-300 mb-3">{insight.description}</p>
      {insight.actionable && (
        <Button size="sm" variant="outline" className="border-gray-600 text-gray-300">
          <Target className="h-3 w-3 mr-2" />
          Take Action
        </Button>
      )}
    </div>
  )
}

function TaskCard({ task }: { task: AITask }) {
  const Icon = task.type === 'analysis' ? BarChart3 :
              task.type === 'generation' ? Code :
              task.type === 'organization' ? FolderOpen :
              task.type === 'research' ? Globe :
              Activity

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
