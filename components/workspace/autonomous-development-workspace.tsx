'use client'

import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { SAGELayout } from '@/components/ui/sage-layout'
import { useWorkspaceAI } from '@/hooks/use-workspace-ai'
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
  RotateCcw,
  Send,
  Atom,
  TestTube,
  Server,
  GitBranch,
  Package,
  Shield,
  Cpu,
  Database,
  Cloud,
  Rocket,
  Wrench,
  Search,
  Plus,
  X,
  ChevronRight,
  AlertTriangle,
  CheckCircle,
  Clock,
  ExternalLink
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface AutonomousDevelopmentWorkspaceProps {
  workspaceId: string
  workspaceName: string
  initialMode?: 'autonomous' | 'assisted' | 'manual'
}

interface AITask {
  id: string
  title: string
  description: string
  status: 'pending' | 'running' | 'completed' | 'failed'
  progress?: number
  result?: string
  timestamp: Date
  type: 'analysis' | 'generation' | 'organization' | 'research' | 'development' | 'testing' | 'deployment'
  tool?: string
  metadata?: any
}

interface AIInsight {
  id: string
  type: 'optimization' | 'security' | 'performance' | 'architecture' | 'best-practice' | 'dependency' | 'testing'
  title: string
  description: string
  impact: 'low' | 'medium' | 'high' | 'critical'
  actionable: boolean
  category: string
  priority: number
  estimatedTime?: string
  difficulty?: 'easy' | 'medium' | 'hard'
}

interface ChatMessage {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: Date
  type?: 'text' | 'code' | 'analysis' | 'task' | 'command' | 'result'
  metadata?: any
  toolUsed?: string
  attachments?: any[]
}

interface WorkspaceStats {
  totalProjects: number
  activeServers: number
  completedTasks: number
  codeQualityScore: number
  testCoverage: number
  deploymentStatus: 'ready' | 'pending' | 'failed' | 'deployed'
  lastActivity: Date
}

interface ReactProject {
  id: string
  name: string
  path: string
  framework: 'react' | 'next' | 'vite'
  status: 'active' | 'inactive' | 'building' | 'error'
  port?: number
  lastModified: Date
  dependencies: string[]
  scripts: Record<string, string>
}

interface DevServer {
  id: string
  projectId: string
  name: string
  port: number
  status: 'running' | 'stopped' | 'starting' | 'error'
  url: string
  pid?: number
  startTime?: Date
  logs: string[]
}

export function AutonomousDevelopmentWorkspace({ 
  workspaceId, 
  workspaceName,
  initialMode = 'autonomous'
}: AutonomousDevelopmentWorkspaceProps) {
  // State management
  const [activeView, setActiveView] = useState<'chat' | 'insights' | 'tasks' | 'projects' | 'servers' | 'analytics'>('chat')
  const [mode, setMode] = useState<'autonomous' | 'assisted' | 'manual'>(initialMode)
  const [isThinking, setIsThinking] = useState(false)
  const [showComputer, setShowComputer] = useState(false)
  const [currentInput, setCurrentInput] = useState('')
  
  // Data state
  const [tasks, setTasks] = useState<AITask[]>([])
  const [insights, setInsights] = useState<AIInsight[]>([])
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [currentTask, setCurrentTask] = useState<string | null>(null)
  const [workspaceStats, setWorkspaceStats] = useState<WorkspaceStats | null>(null)
  const [reactProjects, setReactProjects] = useState<ReactProject[]>([])
  const [devServers, setDevServers] = useState<DevServer[]>([])
  
  // Loading states
  const [isLoadingStats, setIsLoadingStats] = useState(false)
  const [isLoadingProjects, setIsLoadingProjects] = useState(false)
  const [isLoadingServers, setIsLoadingServers] = useState(false)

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

  // Load workspace data
  const loadWorkspaceStats = useCallback(async () => {
    setIsLoadingStats(true)
    try {
      const response = await fetch(`/api/workspace/stats?workspaceId=${workspaceId}`)
      if (response.ok) {
        const stats = await response.json()
        setWorkspaceStats(stats)
      }
    } catch (error) {
      console.error('Failed to load workspace stats:', error)
    } finally {
      setIsLoadingStats(false)
    }
  }, [workspaceId])

  const loadReactProjects = useCallback(async () => {
    setIsLoadingProjects(true)
    try {
      const response = await fetch(`/api/workspace/react-projects?workspaceId=${workspaceId}`)
      if (response.ok) {
        const projects = await response.json()
        setReactProjects(projects)
      }
    } catch (error) {
      console.error('Failed to load React projects:', error)
    } finally {
      setIsLoadingProjects(false)
    }
  }, [workspaceId])

  const loadDevServers = useCallback(async () => {
    setIsLoadingServers(true)
    try {
      const response = await fetch(`/api/workspace/dev-servers?workspaceId=${workspaceId}`)
      if (response.ok) {
        const servers = await response.json()
        setDevServers(servers)
      }
    } catch (error) {
      console.error('Failed to load dev servers:', error)
    } finally {
      setIsLoadingServers(false)
    }
  }, [workspaceId])

  // Initialize workspace data
  useEffect(() => {
    loadWorkspaceStats()
    loadReactProjects()
    loadDevServers()
  }, [loadWorkspaceStats, loadReactProjects, loadDevServers])

  // Initialize with sample insights and tasks
  useEffect(() => {
    // Sample insights based on real workspace analysis
    setInsights([
      {
        id: '1',
        type: 'performance',
        title: 'Bundle Size Optimization Opportunity',
        description: 'Your main bundle is 2.3MB. Consider implementing code splitting and lazy loading to improve initial load times by up to 40%.',
        impact: 'high',
        actionable: true,
        category: 'Performance',
        priority: 1,
        estimatedTime: '2-3 hours',
        difficulty: 'medium'
      },
      {
        id: '2',
        type: 'security',
        title: 'Dependency Vulnerabilities Detected',
        description: '3 packages have known security vulnerabilities. Immediate updates recommended for lodash, axios, and react-scripts.',
        impact: 'critical',
        actionable: true,
        category: 'Security',
        priority: 1,
        estimatedTime: '30 minutes',
        difficulty: 'easy'
      },
      {
        id: '3',
        type: 'testing',
        title: 'Test Coverage Below Threshold',
        description: 'Current test coverage is 45%. Recommend increasing to 80%+ for better code reliability and confidence.',
        impact: 'medium',
        actionable: true,
        category: 'Quality Assurance',
        priority: 2,
        estimatedTime: '1-2 days',
        difficulty: 'medium'
      },
      {
        id: '4',
        type: 'architecture',
        title: 'Component Structure Optimization',
        description: 'Consider implementing a more consistent folder structure and component organization pattern for better maintainability.',
        impact: 'medium',
        actionable: true,
        category: 'Architecture',
        priority: 3,
        estimatedTime: '4-6 hours',
        difficulty: 'hard'
      }
    ])

    // Sample tasks showing AI tool integration
    setTasks([
      {
        id: '1',
        title: 'Workspace Structure Analysis',
        description: 'Analyzing project structure, dependencies, and code quality using workspace analysis tool',
        status: 'completed',
        progress: 100,
        timestamp: new Date(Date.now() - 3600000),
        type: 'analysis',
        tool: 'workspaceAnalysis',
        result: 'Found 15 optimization opportunities across 47 files'
      },
      {
        id: '2',
        title: 'React Component Generation',
        description: 'Generating UserProfile component with TypeScript, form validation, and accessibility features',
        status: 'running',
        progress: 65,
        timestamp: new Date(Date.now() - 1800000),
        type: 'generation',
        tool: 'reactComponentGenerator'
      },
      {
        id: '3',
        title: 'Test Suite Setup',
        description: 'Setting up comprehensive testing with Vitest, React Testing Library, and Playwright',
        status: 'pending',
        timestamp: new Date(),
        type: 'testing',
        tool: 'testingAutomation'
      }
    ])

    // Welcome message
    const welcomeMessage: ChatMessage = {
      id: 'welcome',
      role: 'system',
      content: `Welcome to your Autonomous Development Workspace! I'm ${sageConfig.name}, your AI development assistant. I can help you with React development, code generation, testing, deployment, and much more. What would you like to build today?`,
      timestamp: new Date(),
      type: 'text'
    }
    setChatMessages([welcomeMessage])
  }, [sageConfig.name])

  // AI message handling with tool integration
  const handleSendMessage = async (message: string, toolHint?: string) => {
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

    // Determine which AI tool to use based on message content and hint
    const toolToUse = toolHint || determineToolFromMessage(message)

    // Create a new task for tracking
    const newTask: AITask = {
      id: Date.now().toString(),
      title: message.slice(0, 50) + (message.length > 50 ? '...' : ''),
      description: `Processing: ${message}`,
      status: 'running',
      progress: 0,
      timestamp: new Date(),
      type: getTaskTypeFromTool(toolToUse),
      tool: toolToUse
    }
    setTasks(prev => [newTask, ...prev])
    setCurrentTask(newTask.id)

    try {
      // Call the appropriate AI tool
      const result = await callAITool(toolToUse, message, workspaceId)

      // Create assistant response
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: result.message || 'Task completed successfully!',
        timestamp: new Date(),
        type: result.type || 'text',
        toolUsed: toolToUse,
        metadata: result.data
      }

      setChatMessages(prev => [...prev, assistantMessage])

      // Update task status
      setTasks(prev => prev.map(task =>
        task.id === newTask.id
          ? {
              ...task,
              status: result.success ? 'completed' : 'failed',
              progress: 100,
              result: result.summary || result.message
            }
          : task
      ))

      // Update insights if analysis was performed
      if (result.insights) {
        setInsights(prev => [...result.insights, ...prev])
      }

      // Refresh workspace data if needed
      if (toolToUse === 'reactViteManager' || toolToUse === 'fileSystem') {
        loadReactProjects()
        loadDevServers()
        loadWorkspaceStats()
      }

    } catch (error) {
      console.error('AI tool execution failed:', error)

      const errorMessage: ChatMessage = {
        id: (Date.now() + 2).toString(),
        role: 'assistant',
        content: `I encountered an error while processing your request: ${error instanceof Error ? error.message : 'Unknown error'}. Please try again or rephrase your request.`,
        timestamp: new Date(),
        type: 'text'
      }

      setChatMessages(prev => [...prev, errorMessage])

      // Update task as failed
      setTasks(prev => prev.map(task =>
        task.id === newTask.id
          ? { ...task, status: 'failed', progress: 100, result: 'Task failed due to error' }
          : task
      ))

      toast.error('AI operation failed')
    } finally {
      setIsThinking(false)
      setCurrentTask(null)
    }
  }

  // Determine which AI tool to use based on message content
  const determineToolFromMessage = (message: string): string => {
    const lowerMessage = message.toLowerCase()

    if (lowerMessage.includes('create') && (lowerMessage.includes('react') || lowerMessage.includes('component'))) {
      return 'reactComponentGenerator'
    }
    if (lowerMessage.includes('project') && (lowerMessage.includes('new') || lowerMessage.includes('create'))) {
      return 'reactViteManager'
    }
    if (lowerMessage.includes('test') || lowerMessage.includes('testing')) {
      return 'testingAutomation'
    }
    if (lowerMessage.includes('analyze') || lowerMessage.includes('analysis')) {
      return 'workspaceAnalysis'
    }
    if (lowerMessage.includes('organize') || lowerMessage.includes('structure')) {
      return 'fileSystem'
    }
    if (lowerMessage.includes('generate') && lowerMessage.includes('code')) {
      return 'codeGeneration'
    }
    if (lowerMessage.includes('terminal') || lowerMessage.includes('command')) {
      return 'terminal'
    }
    if (lowerMessage.includes('search') || lowerMessage.includes('web')) {
      return 'webSearch'
    }
    if (lowerMessage.includes('task') || lowerMessage.includes('todo')) {
      return 'taskManagement'
    }

    // Default to workspace analysis for general queries
    return 'workspaceAnalysis'
  }

  // Get task type from tool name
  const getTaskTypeFromTool = (tool: string): AITask['type'] => {
    switch (tool) {
      case 'workspaceAnalysis': return 'analysis'
      case 'reactComponentGenerator':
      case 'codeGeneration': return 'generation'
      case 'reactViteManager': return 'development'
      case 'testingAutomation': return 'testing'
      case 'fileSystem': return 'organization'
      case 'terminal': return 'development'
      default: return 'research'
    }
  }

  // Call AI tool with proper error handling
  const callAITool = async (toolName: string, message: string, workspaceId: string) => {
    const response = await fetch('/api/workspace/ai', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        workspaceId,
        tool: toolName,
        context: {
          mode,
          activeProjects: reactProjects.map(p => p.id),
          runningServers: devServers.filter(s => s.status === 'running').map(s => s.id)
        }
      }),
    })

    if (!response.ok) {
      throw new Error(`AI tool execution failed: ${response.statusText}`)
    }

    return response.json()
  }

  // Autonomous mode handlers
  const handleAutonomousAction = async (action: string, params?: any) => {
    if (mode !== 'autonomous') {
      toast.error('Autonomous actions are only available in autonomous mode')
      return
    }

    const actionMessage = `Autonomously executing: ${action}`
    await handleSendMessage(actionMessage, params?.tool)
  }

  // Quick action handlers
  const quickActions = {
    analyzeWorkspace: () => handleSendMessage("Perform a comprehensive workspace analysis including code quality, dependencies, security, and performance", 'workspaceAnalysis'),
    createReactProject: () => handleSendMessage("Create a new React TypeScript project with Vite, Tailwind CSS, and modern development tools", 'reactViteManager'),
    generateComponent: () => handleSendMessage("Generate a new React component with TypeScript, proper props interface, and accessibility features", 'reactComponentGenerator'),
    setupTesting: () => handleSendMessage("Set up comprehensive testing with Vitest, React Testing Library, and Playwright for E2E testing", 'testingAutomation'),
    organizeFiles: () => handleSendMessage("Analyze and organize project files and folders for better maintainability and structure", 'fileSystem'),
    optimizePerformance: () => handleSendMessage("Analyze application performance and provide optimization recommendations", 'workspaceAnalysis'),
    securityAudit: () => handleSendMessage("Perform a security audit of dependencies and code for vulnerabilities", 'workspaceAnalysis'),
    generateDocs: () => handleSendMessage("Generate comprehensive documentation for the project including README, API docs, and code comments", 'codeGeneration')
  }

  // Project management functions
  const createNewProject = async (projectConfig: any) => {
    try {
      const response = await fetch('/api/workspace/react-projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...projectConfig, workspaceId })
      })

      if (response.ok) {
        await loadReactProjects()
        toast.success('Project created successfully!')
      }
    } catch (error) {
      toast.error('Failed to create project')
    }
  }

  const startDevServer = async (projectId: string) => {
    try {
      const response = await fetch('/api/workspace/dev-servers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId, action: 'start' })
      })

      if (response.ok) {
        await loadDevServers()
        toast.success('Development server started!')
      }
    } catch (error) {
      toast.error('Failed to start development server')
    }
  }

  const stopDevServer = async (serverId: string) => {
    try {
      const response = await fetch('/api/workspace/dev-servers', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serverId })
      })

      if (response.ok) {
        await loadDevServers()
        toast.success('Development server stopped!')
      }
    } catch (error) {
      toast.error('Failed to stop development server')
    }
  }

  // Utility functions
  const getTaskIcon = (type: AITask['type']) => {
    switch (type) {
      case 'analysis': return BarChart3
      case 'generation': return Code
      case 'organization': return FolderOpen
      case 'research': return Globe
      case 'development': return Atom
      case 'testing': return TestTube
      case 'deployment': return Rocket
      default: return Activity
    }
  }

  const getInsightIcon = (type: AIInsight['type']) => {
    switch (type) {
      case 'performance': return TrendingUp
      case 'security': return Shield
      case 'optimization': return Zap
      case 'architecture': return FolderTree
      case 'best-practice': return Target
      case 'dependency': return Package
      case 'testing': return TestTube
      default: return Lightbulb
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
      case 'running':
      case 'active': return 'text-green-400'
      case 'pending':
      case 'inactive': return 'text-yellow-400'
      case 'failed':
      case 'error': return 'text-red-400'
      default: return 'text-gray-400'
    }
  }

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'critical': return 'text-red-400 border-red-400'
      case 'high': return 'text-orange-400 border-orange-400'
      case 'medium': return 'text-yellow-400 border-yellow-400'
      case 'low': return 'text-green-400 border-green-400'
      default: return 'text-gray-400 border-gray-400'
    }
  }

  return (
    <SAGELayout
      title={`${sageConfig.name} - ${workspaceName}`}
      subtitle={`${mode.charAt(0).toUpperCase() + mode.slice(1)} Development Mode`}
      showComputer={showComputer}
      isLive={currentTask !== null}
    >
      <div className="space-y-6">
        {/* Mode Selector & Stats */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1 bg-gray-900 rounded-lg p-1">
              <Button
                variant={mode === 'autonomous' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setMode('autonomous')}
                className={cn(
                  "text-xs",
                  mode === 'autonomous' && "bg-blue-600 text-white"
                )}
              >
                <Cpu className="h-3 w-3 mr-1" />
                Autonomous
              </Button>
              <Button
                variant={mode === 'assisted' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setMode('assisted')}
                className={cn(
                  "text-xs",
                  mode === 'assisted' && "bg-green-600 text-white"
                )}
              >
                <Users className="h-3 w-3 mr-1" />
                Assisted
              </Button>
              <Button
                variant={mode === 'manual' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setMode('manual')}
                className={cn(
                  "text-xs",
                  mode === 'manual' && "bg-gray-600 text-white"
                )}
              >
                <Wrench className="h-3 w-3 mr-1" />
                Manual
              </Button>
            </div>
            {mode === 'autonomous' && (
              <Badge variant="secondary" className="bg-blue-900 text-blue-300 animate-pulse">
                <Sparkles className="h-3 w-3 mr-1" />
                AI Active
              </Badge>
            )}
          </div>

          {workspaceStats && (
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1">
                <Atom className="h-4 w-4 text-blue-400" />
                <span className="text-gray-300">{workspaceStats.totalProjects} Projects</span>
              </div>
              <div className="flex items-center gap-1">
                <Server className="h-4 w-4 text-green-400" />
                <span className="text-gray-300">{workspaceStats.activeServers} Active</span>
              </div>
              <div className="flex items-center gap-1">
                <CheckCircle className="h-4 w-4 text-purple-400" />
                <span className="text-gray-300">{workspaceStats.completedTasks} Tasks</span>
              </div>
              <div className="flex items-center gap-1">
                <BarChart3 className="h-4 w-4 text-yellow-400" />
                <span className="text-gray-300">{workspaceStats.codeQualityScore}/10 Quality</span>
              </div>
            </div>
          )}
        </div>

        {/* Quick Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <QuickActionCard
            title="Analyze Workspace"
            description="Comprehensive analysis of code quality, dependencies, and structure"
            icon={BarChart3}
            onClick={quickActions.analyzeWorkspace}
            color="from-blue-500 to-blue-600"
            badge="Analysis"
          />
          <QuickActionCard
            title="Create React Project"
            description="Generate new React TypeScript project with modern tooling"
            icon={Atom}
            onClick={quickActions.createReactProject}
            color="from-green-500 to-green-600"
            badge="Development"
          />
          <QuickActionCard
            title="Generate Component"
            description="Create React components with TypeScript and accessibility"
            icon={Code}
            onClick={quickActions.generateComponent}
            color="from-purple-500 to-purple-600"
            badge="Generation"
          />
          <QuickActionCard
            title="Setup Testing"
            description="Configure comprehensive testing with Vitest and Playwright"
            icon={TestTube}
            onClick={quickActions.setupTesting}
            color="from-orange-500 to-orange-600"
            badge="Testing"
          />
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 bg-gray-900 rounded-lg p-1 overflow-x-auto">
          <Button
            variant={activeView === 'chat' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setActiveView('chat')}
            className={cn(
              "flex-shrink-0",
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
              "flex-shrink-0",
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
              "flex-shrink-0",
              activeView === 'tasks' && "bg-gray-700 text-white"
            )}
          >
            <Activity className="h-4 w-4 mr-2" />
            Tasks ({tasks.length})
          </Button>
          <Button
            variant={activeView === 'projects' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setActiveView('projects')}
            className={cn(
              "flex-shrink-0",
              activeView === 'projects' && "bg-gray-700 text-white"
            )}
          >
            <FolderOpen className="h-4 w-4 mr-2" />
            Projects ({reactProjects.length})
          </Button>
          <Button
            variant={activeView === 'servers' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setActiveView('servers')}
            className={cn(
              "flex-shrink-0",
              activeView === 'servers' && "bg-gray-700 text-white"
            )}
          >
            <Server className="h-4 w-4 mr-2" />
            Servers ({devServers.length})
          </Button>
          <Button
            variant={activeView === 'analytics' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setActiveView('analytics')}
            className={cn(
              "flex-shrink-0",
              activeView === 'analytics' && "bg-gray-700 text-white"
            )}
          >
            <TrendingUp className="h-4 w-4 mr-2" />
            Analytics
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
                    I can help you with React development, code generation, testing, deployment, and much more.
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {sageConfig.specialties.slice(0, 6).map((specialty, index) => (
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

            {/* Chat Input */}
            <div className="flex items-center gap-2">
              <Input
                value={currentInput}
                onChange={(e) => setCurrentInput(e.target.value)}
                placeholder="Ask me anything about your workspace..."
                className="flex-1 bg-gray-900 border-gray-700 text-white placeholder-gray-400"
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    handleSendMessage(currentInput)
                    setCurrentInput('')
                  }
                }}
              />
              <Button
                onClick={() => {
                  handleSendMessage(currentInput)
                  setCurrentInput('')
                }}
                disabled={!currentInput.trim() || isThinking}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {activeView === 'insights' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">Workspace Insights</h3>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  onClick={quickActions.analyzeWorkspace}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Refresh Analysis
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setInsights([])}
                  className="border-gray-600 text-gray-300"
                >
                  Clear All
                </Button>
              </div>
            </div>
            <div className="grid gap-4">
              {insights
                .sort((a, b) => a.priority - b.priority)
                .map((insight) => (
                  <InsightCard key={insight.id} insight={insight} onAction={(action) => handleSendMessage(action)} />
                ))}
              {insights.length === 0 && (
                <div className="text-center py-8 text-gray-400">
                  No insights available. Run a workspace analysis to get started.
                </div>
              )}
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
                    <Activity className="h-3 w-3 mr-1" />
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

        {activeView === 'projects' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">React Projects</h3>
              <Button
                size="sm"
                onClick={quickActions.createReactProject}
                className="bg-green-600 hover:bg-green-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                New Project
              </Button>
            </div>
            <div className="grid gap-4">
              {reactProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onStart={() => startDevServer(project.id)}
                  onAnalyze={() => handleSendMessage(`Analyze the ${project.name} project for optimization opportunities`)}
                />
              ))}
              {reactProjects.length === 0 && (
                <div className="text-center py-8 text-gray-400">
                  No React projects found. Create a new project to get started.
                </div>
              )}
            </div>
          </div>
        )}

        {activeView === 'servers' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">Development Servers</h3>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="bg-green-900 text-green-300">
                  {devServers.filter(s => s.status === 'running').length} Running
                </Badge>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={loadDevServers}
                  className="border-gray-600 text-gray-300"
                >
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Refresh
                </Button>
              </div>
            </div>
            <div className="grid gap-4">
              {devServers.map((server) => (
                <ServerCard
                  key={server.id}
                  server={server}
                  onStop={() => stopDevServer(server.id)}
                  onRestart={() => {
                    stopDevServer(server.id)
                    setTimeout(() => startDevServer(server.projectId), 1000)
                  }}
                />
              ))}
              {devServers.length === 0 && (
                <div className="text-center py-8 text-gray-400">
                  No development servers running. Start a project to see servers here.
                </div>
              )}
            </div>
          </div>
        )}

        {activeView === 'analytics' && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Workspace Analytics</h3>
            {workspaceStats ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <AnalyticsCard
                  title="Code Quality"
                  value={`${workspaceStats.codeQualityScore}/10`}
                  icon={BarChart3}
                  color="text-blue-400"
                  trend="+0.5 this week"
                />
                <AnalyticsCard
                  title="Test Coverage"
                  value={`${workspaceStats.testCoverage}%`}
                  icon={TestTube}
                  color="text-green-400"
                  trend="+12% this month"
                />
                <AnalyticsCard
                  title="Active Projects"
                  value={workspaceStats.totalProjects.toString()}
                  icon={FolderOpen}
                  color="text-purple-400"
                  trend="+2 this week"
                />
                <AnalyticsCard
                  title="Deployment Status"
                  value={workspaceStats.deploymentStatus}
                  icon={Rocket}
                  color="text-orange-400"
                  trend="Last: 2 days ago"
                />
              </div>
            ) : (
              <div className="text-center py-8 text-gray-400">
                Loading analytics...
              </div>
            )}
          </div>
        )}
      </div>
    </SAGELayout>
  )
}

// Component definitions
interface QuickActionCardProps {
  title: string
  description: string
  icon: any
  onClick: () => void
  color: string
  badge?: string
}

function QuickActionCard({ title, description, icon: Icon, onClick, color, badge }: QuickActionCardProps) {
  return (
    <div
      onClick={onClick}
      className="group cursor-pointer bg-gray-900 hover:bg-gray-800 border border-gray-700 rounded-lg p-4 transition-all duration-200 hover:border-gray-600 hover:shadow-lg"
    >
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-lg bg-gradient-to-r ${color} flex items-center justify-center`}>
          <Icon className="h-5 w-5 text-white" />
        </div>
        {badge && (
          <Badge variant="secondary" className="text-xs bg-gray-800 text-gray-300">
            {badge}
          </Badge>
        )}
      </div>
      <h3 className="font-medium text-white mb-1">{title}</h3>
      <p className="text-sm text-gray-400">{description}</p>
    </div>
  )
}

interface ChatMessageBubbleProps {
  message: ChatMessage
}

function ChatMessageBubble({ message }: ChatMessageBubbleProps) {
  return (
    <div className={cn(
      "flex",
      message.role === 'user' ? 'justify-end' : 'justify-start'
    )}>
      <div className={cn(
        "max-w-[80%] rounded-lg p-3",
        message.role === 'user'
          ? 'bg-blue-600 text-white'
          : message.role === 'system'
          ? 'bg-purple-900 text-purple-100 border border-purple-700'
          : 'bg-gray-800 text-gray-100'
      )}>
        <div className="text-sm whitespace-pre-wrap">{message.content}</div>
        <div className="flex items-center justify-between mt-2">
          <div className="text-xs opacity-70">
            {message.timestamp.toLocaleTimeString()}
          </div>
          {message.toolUsed && (
            <Badge variant="outline" className="text-xs">
              {message.toolUsed}
            </Badge>
          )}
        </div>
      </div>
    </div>
  )
}

interface InsightCardProps {
  insight: AIInsight
  onAction: (action: string) => void
}

function InsightCard({ insight, onAction }: InsightCardProps) {
  const Icon = insight.type === 'performance' ? TrendingUp :
              insight.type === 'security' ? Shield :
              insight.type === 'optimization' ? Zap :
              insight.type === 'architecture' ? FolderTree :
              insight.type === 'testing' ? TestTube :
              insight.type === 'dependency' ? Package :
              Lightbulb

  const impactColor = insight.impact === 'critical' ? 'text-red-400 border-red-400' :
                     insight.impact === 'high' ? 'text-orange-400 border-orange-400' :
                     insight.impact === 'medium' ? 'text-yellow-400 border-yellow-400' :
                     'text-green-400 border-green-400'

  return (
    <div className="bg-gray-900 border border-gray-700 rounded-lg p-4 hover:border-gray-600 transition-colors">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gray-800 rounded-lg flex items-center justify-center">
            <Icon className="h-4 w-4 text-blue-400" />
          </div>
          <div>
            <h4 className="font-medium text-white">{insight.title}</h4>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="secondary" className="text-xs">
                {insight.category}
              </Badge>
              {insight.estimatedTime && (
                <Badge variant="outline" className="text-xs text-gray-400">
                  <Clock className="h-3 w-3 mr-1" />
                  {insight.estimatedTime}
                </Badge>
              )}
              {insight.difficulty && (
                <Badge variant="outline" className="text-xs text-gray-400">
                  {insight.difficulty}
                </Badge>
              )}
            </div>
          </div>
        </div>
        <Badge variant="outline" className={cn("text-xs", impactColor)}>
          {insight.impact} impact
        </Badge>
      </div>
      <p className="text-sm text-gray-300 mb-3">{insight.description}</p>
      {insight.actionable && (
        <Button
          size="sm"
          variant="outline"
          className="border-gray-600 text-gray-300 hover:bg-gray-800"
          onClick={() => onAction(`Fix the ${insight.title.toLowerCase()} issue: ${insight.description}`)}
        >
          <Target className="h-3 w-3 mr-2" />
          Take Action
        </Button>
      )}
    </div>
  )
}

interface TaskCardProps {
  task: AITask
}

function TaskCard({ task }: TaskCardProps) {
  const Icon = task.type === 'analysis' ? BarChart3 :
              task.type === 'generation' ? Code :
              task.type === 'organization' ? FolderOpen :
              task.type === 'research' ? Globe :
              task.type === 'development' ? Atom :
              task.type === 'testing' ? TestTube :
              task.type === 'deployment' ? Rocket :
              Activity

  const statusColor = task.status === 'completed' ? 'text-green-400' :
                     task.status === 'running' ? 'text-blue-400' :
                     task.status === 'failed' ? 'text-red-400' :
                     'text-gray-400'

  return (
    <div className="bg-gray-900 border border-gray-700 rounded-lg p-4 hover:border-gray-600 transition-colors">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gray-800 rounded-lg flex items-center justify-center">
            <Icon className="h-4 w-4 text-purple-400" />
          </div>
          <div className="flex-1">
            <h4 className="font-medium text-white">{task.title}</h4>
            <p className="text-sm text-gray-400">{task.description}</p>
            {task.tool && (
              <Badge variant="outline" className="text-xs mt-1 text-gray-400">
                {task.tool}
              </Badge>
            )}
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

interface ProjectCardProps {
  project: ReactProject
  onStart: () => void
  onAnalyze: () => void
}

function ProjectCard({ project, onStart, onAnalyze }: ProjectCardProps) {
  const statusColor = project.status === 'active' ? 'text-green-400' :
                     project.status === 'building' ? 'text-blue-400' :
                     project.status === 'error' ? 'text-red-400' :
                     'text-gray-400'

  const frameworkIcon = project.framework === 'react' ? Atom :
                       project.framework === 'next' ? Code :
                       Atom

  return (
    <div className="bg-gray-900 border border-gray-700 rounded-lg p-4 hover:border-gray-600 transition-colors">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gray-800 rounded-lg flex items-center justify-center">
            {React.createElement(frameworkIcon, { className: "h-4 w-4 text-blue-400" })}
          </div>
          <div>
            <h4 className="font-medium text-white">{project.name}</h4>
            <p className="text-sm text-gray-400">{project.path}</p>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="secondary" className="text-xs">
                {project.framework}
              </Badge>
              {project.port && (
                <Badge variant="outline" className="text-xs text-gray-400">
                  :{project.port}
                </Badge>
              )}
            </div>
          </div>
        </div>
        <Badge variant="outline" className={cn("text-xs", statusColor)}>
          {project.status}
        </Badge>
      </div>

      <div className="flex items-center gap-2">
        <Button
          size="sm"
          onClick={onStart}
          className="bg-green-600 hover:bg-green-700"
          disabled={project.status === 'active'}
        >
          <Play className="h-3 w-3 mr-1" />
          {project.status === 'active' ? 'Running' : 'Start'}
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={onAnalyze}
          className="border-gray-600 text-gray-300"
        >
          <Search className="h-3 w-3 mr-1" />
          Analyze
        </Button>
        {project.status === 'active' && project.port && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => window.open(`http://localhost:${project.port}`, '_blank')}
            className="border-gray-600 text-gray-300"
          >
            <ExternalLink className="h-3 w-3 mr-1" />
            Open
          </Button>
        )}
      </div>
    </div>
  )
}

interface ServerCardProps {
  server: DevServer
  onStop: () => void
  onRestart: () => void
}

function ServerCard({ server, onStop, onRestart }: ServerCardProps) {
  const statusColor = server.status === 'running' ? 'text-green-400' :
                     server.status === 'starting' ? 'text-blue-400' :
                     server.status === 'error' ? 'text-red-400' :
                     'text-gray-400'

  return (
    <div className="bg-gray-900 border border-gray-700 rounded-lg p-4 hover:border-gray-600 transition-colors">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gray-800 rounded-lg flex items-center justify-center">
            <Server className="h-4 w-4 text-green-400" />
          </div>
          <div>
            <h4 className="font-medium text-white">{server.name}</h4>
            <p className="text-sm text-gray-400">{server.url}</p>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="outline" className="text-xs text-gray-400">
                Port {server.port}
              </Badge>
              {server.pid && (
                <Badge variant="outline" className="text-xs text-gray-400">
                  PID {server.pid}
                </Badge>
              )}
              {server.startTime && (
                <Badge variant="outline" className="text-xs text-gray-400">
                  <Clock className="h-3 w-3 mr-1" />
                  {new Date(server.startTime).toLocaleTimeString()}
                </Badge>
              )}
            </div>
          </div>
        </div>
        <Badge variant="outline" className={cn("text-xs", statusColor)}>
          {server.status}
        </Badge>
      </div>

      <div className="flex items-center gap-2">
        {server.status === 'running' && (
          <>
            <Button
              size="sm"
              variant="outline"
              onClick={() => window.open(server.url, '_blank')}
              className="border-gray-600 text-gray-300"
            >
              <ExternalLink className="h-3 w-3 mr-1" />
              Open
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={onRestart}
              className="border-gray-600 text-gray-300"
            >
              <RotateCcw className="h-3 w-3 mr-1" />
              Restart
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={onStop}
            >
              <Pause className="h-3 w-3 mr-1" />
              Stop
            </Button>
          </>
        )}
        {server.status === 'stopped' && (
          <Button
            size="sm"
            onClick={() => {/* Start server logic */}}
            className="bg-green-600 hover:bg-green-700"
          >
            <Play className="h-3 w-3 mr-1" />
            Start
          </Button>
        )}
      </div>

      {server.logs && server.logs.length > 0 && (
        <div className="mt-3">
          <details className="text-sm">
            <summary className="text-gray-400 cursor-pointer hover:text-gray-300">
              View Logs ({server.logs.length})
            </summary>
            <div className="mt-2 bg-gray-800 rounded p-2 max-h-32 overflow-y-auto">
              {server.logs.slice(-5).map((log, index) => (
                <div key={index} className="text-xs text-gray-300 font-mono">
                  {log}
                </div>
              ))}
            </div>
          </details>
        </div>
      )}
    </div>
  )
}

interface AnalyticsCardProps {
  title: string
  value: string
  icon: any
  color: string
  trend?: string
}

function AnalyticsCard({ title, value, icon: Icon, color, trend }: AnalyticsCardProps) {
  return (
    <div className="bg-gray-900 border border-gray-700 rounded-lg p-4 hover:border-gray-600 transition-colors">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Icon className={cn("h-4 w-4", color)} />
          <span className="text-sm text-gray-400">{title}</span>
        </div>
      </div>
      <div className="text-2xl font-bold text-white mb-1">{value}</div>
      {trend && (
        <div className="text-xs text-gray-500">{trend}</div>
      )}
    </div>
  )
}
