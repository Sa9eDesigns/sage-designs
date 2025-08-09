'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Progress } from '@/components/ui/progress'
import { 
  Bot, 
  Code, 
  Zap, 
  Play, 
  TestTube, 
  Package, 
  Globe, 
  GitBranch,
  Monitor,
  Settings,
  Activity,
  Sparkles,
  Rocket,
  Brain,
  Target,
  CheckCircle,
  AlertCircle,
  Clock
} from 'lucide-react'
import { toast } from 'sonner'
import { useWorkspaceAI } from '@/hooks/use-workspace-ai'
import { ReactProjectManager } from './react-project-manager'
import { DevServerManager } from './dev-server-manager'
import { WorkspaceAIAssistant } from './ai-assistant'

interface WorkspaceStats {
  projects: number
  components: number
  tests: number
  deployments: number
  uptime: string
  lastActivity: Date
}

interface AutonomousTask {
  id: string
  type: 'create_project' | 'generate_component' | 'run_tests' | 'deploy' | 'optimize'
  status: 'pending' | 'running' | 'completed' | 'failed'
  description: string
  progress: number
  startTime: Date
  estimatedDuration: number
  result?: any
}

interface AutonomousDevWorkspaceProps {
  workspaceId: string
  className?: string
}

export function AutonomousDevWorkspace({ workspaceId, className }: AutonomousDevWorkspaceProps) {
  const { data: session } = useSession()
  const [activeTab, setActiveTab] = useState('overview')
  const [stats, setStats] = useState<WorkspaceStats>({
    projects: 0,
    components: 0,
    tests: 0,
    deployments: 0,
    uptime: '0h 0m',
    lastActivity: new Date(),
  })
  const [autonomousTasks, setAutonomousTasks] = useState<AutonomousTask[]>([])
  const [isAutonomousMode, setIsAutonomousMode] = useState(false)

  const { 
    askWorkspaceAI, 
    analyzeWorkspace, 
    isLoading: aiLoading,
    hasMessages 
  } = useWorkspaceAI({ workspaceId })

  useEffect(() => {
    loadWorkspaceStats()
    loadAutonomousTasks()
    
    // Set up real-time updates
    const interval = setInterval(() => {
      updateStats()
      updateTaskProgress()
    }, 5000)

    return () => clearInterval(interval)
  }, [workspaceId])

  const loadWorkspaceStats = async () => {
    try {
      const response = await fetch(`/api/workspace/stats?workspaceId=${workspaceId}`)
      if (response.ok) {
        const data = await response.json()
        setStats(data.stats)
      }
    } catch (error) {
      console.error('Failed to load workspace stats:', error)
    }
  }

  const loadAutonomousTasks = async () => {
    try {
      const response = await fetch(`/api/workspace/autonomous-tasks?workspaceId=${workspaceId}`)
      if (response.ok) {
        const data = await response.json()
        setAutonomousTasks(data.tasks || [])
      }
    } catch (error) {
      console.error('Failed to load autonomous tasks:', error)
    }
  }

  const updateStats = () => {
    // Update uptime and last activity
    setStats(prev => ({
      ...prev,
      lastActivity: new Date(),
    }))
  }

  const updateTaskProgress = () => {
    setAutonomousTasks(prev => 
      prev.map(task => {
        if (task.status === 'running') {
          const elapsed = Date.now() - task.startTime.getTime()
          const progress = Math.min((elapsed / (task.estimatedDuration * 1000)) * 100, 95)
          return { ...task, progress }
        }
        return task
      })
    )
  }

  const startAutonomousMode = async () => {
    setIsAutonomousMode(true)
    toast.success('Autonomous development mode activated')
    
    // Start autonomous workflow
    const aiQuery = `Activate autonomous development mode for this workspace. Please:
    1. Analyze the current workspace structure and projects
    2. Identify opportunities for improvement and optimization
    3. Suggest and implement automated workflows
    4. Monitor development processes and provide proactive assistance
    5. Generate reports on productivity and code quality`

    try {
      await askWorkspaceAI(aiQuery, 'analyze')
    } catch (error) {
      console.error('Failed to start autonomous mode:', error)
      toast.error('Failed to activate autonomous mode')
      setIsAutonomousMode(false)
    }
  }

  const stopAutonomousMode = () => {
    setIsAutonomousMode(false)
    toast.info('Autonomous development mode deactivated')
  }

  const createFullStackApp = async () => {
    const aiQuery = `Create a complete full-stack React application with the following specifications:

    Frontend:
    - React 19 with TypeScript
    - Vite for build tooling
    - Tailwind CSS for styling
    - React Router 7 for navigation
    - Zustand for state management
    - React Hook Form with Zod validation
    - React Query for data fetching

    Backend Integration:
    - API integration setup
    - Authentication flow
    - Error handling and loading states
    - Responsive design patterns

    Development Setup:
    - Comprehensive testing with Vitest and Playwright
    - ESLint and Prettier configuration
    - Husky pre-commit hooks
    - GitHub Actions CI/CD pipeline
    - Docker containerization

    Please create the complete project structure, implement core features, and set up the development environment.`

    try {
      await askWorkspaceAI(aiQuery, 'generate')
      toast.success('Full-stack application creation initiated')
    } catch (error) {
      console.error('Failed to create full-stack app:', error)
      toast.error('Failed to create full-stack application')
    }
  }

  const optimizeWorkspace = async () => {
    const aiQuery = `Perform comprehensive workspace optimization:

    1. Code Quality Analysis:
       - Review all React components for best practices
       - Identify performance bottlenecks
       - Check for accessibility issues
       - Analyze bundle sizes and dependencies

    2. Testing Coverage:
       - Audit existing tests
       - Generate missing test cases
       - Implement E2E test scenarios
       - Set up automated testing workflows

    3. Development Workflow:
       - Optimize build processes
       - Configure development servers
       - Set up hot reloading and fast refresh
       - Implement code splitting strategies

    4. Deployment Preparation:
       - Configure production builds
       - Set up environment variables
       - Implement CI/CD pipelines
       - Prepare deployment configurations

    Provide detailed reports and implement improvements automatically.`

    try {
      await askWorkspaceAI(aiQuery, 'analyze')
      toast.success('Workspace optimization started')
    } catch (error) {
      console.error('Failed to optimize workspace:', error)
      toast.error('Failed to optimize workspace')
    }
  }

  const getTaskStatusIcon = (status: AutonomousTask['status']) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'running': return <Clock className="h-4 w-4 text-blue-500 animate-spin" />
      case 'failed': return <AlertCircle className="h-4 w-4 text-red-500" />
      default: return <Clock className="h-4 w-4 text-gray-500" />
    }
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Bot className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-3xl font-bold">Autonomous Development Workspace</h1>
              <p className="text-muted-foreground">
                AI-powered development environment with autonomous workflows
              </p>
            </div>
          </div>
          <Badge variant={isAutonomousMode ? "default" : "secondary"} className="ml-4">
            <Brain className="h-3 w-3 mr-1" />
            {isAutonomousMode ? 'Autonomous Mode Active' : 'Manual Mode'}
          </Badge>
        </div>
        
        <div className="flex items-center gap-2">
          {!isAutonomousMode ? (
            <Button onClick={startAutonomousMode} disabled={aiLoading}>
              <Sparkles className="h-4 w-4 mr-2" />
              Activate Autonomous Mode
            </Button>
          ) : (
            <Button variant="outline" onClick={stopAutonomousMode}>
              <Target className="h-4 w-4 mr-2" />
              Manual Control
            </Button>
          )}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Code className="h-5 w-5 text-blue-500" />
              <div>
                <p className="text-2xl font-bold">{stats.projects}</p>
                <p className="text-xs text-muted-foreground">Active Projects</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Package className="h-5 w-5 text-green-500" />
              <div>
                <p className="text-2xl font-bold">{stats.components}</p>
                <p className="text-xs text-muted-foreground">Components</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TestTube className="h-5 w-5 text-purple-500" />
              <div>
                <p className="text-2xl font-bold">{stats.tests}</p>
                <p className="text-xs text-muted-foreground">Tests Passing</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Rocket className="h-5 w-5 text-orange-500" />
              <div>
                <p className="text-2xl font-bold">{stats.deployments}</p>
                <p className="text-xs text-muted-foreground">Deployments</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="projects">Projects</TabsTrigger>
          <TabsTrigger value="servers">Dev Servers</TabsTrigger>
          <TabsTrigger value="tasks">Autonomous Tasks</TabsTrigger>
          <TabsTrigger value="ai">AI Assistant</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Quick Actions
              </CardTitle>
              <CardDescription>
                Start common development tasks with AI assistance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button onClick={createFullStackApp} disabled={aiLoading} className="h-20 flex-col">
                  <Rocket className="h-6 w-6 mb-2" />
                  Create Full-Stack App
                </Button>
                <Button onClick={optimizeWorkspace} disabled={aiLoading} variant="outline" className="h-20 flex-col">
                  <Activity className="h-6 w-6 mb-2" />
                  Optimize Workspace
                </Button>
                <Button onClick={() => setActiveTab('ai')} variant="outline" className="h-20 flex-col">
                  <Brain className="h-6 w-6 mb-2" />
                  AI Assistant
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Active Tasks */}
          {autonomousTasks.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Active Autonomous Tasks</CardTitle>
                <CardDescription>
                  AI-driven tasks currently running in the background
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {autonomousTasks.slice(0, 3).map((task) => (
                    <div key={task.id} className="flex items-center gap-4 p-3 border rounded-lg">
                      {getTaskStatusIcon(task.status)}
                      <div className="flex-1">
                        <p className="font-medium">{task.description}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Progress value={task.progress} className="flex-1 h-2" />
                          <span className="text-xs text-muted-foreground">
                            {Math.round(task.progress)}%
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="projects">
          <ReactProjectManager workspaceId={workspaceId} />
        </TabsContent>

        <TabsContent value="servers">
          <DevServerManager workspaceId={workspaceId} />
        </TabsContent>

        <TabsContent value="tasks">
          <Card>
            <CardHeader>
              <CardTitle>Autonomous Task Queue</CardTitle>
              <CardDescription>
                Monitor and manage AI-driven development tasks
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                <div className="space-y-4">
                  {autonomousTasks.map((task) => (
                    <div key={task.id} className="flex items-start gap-4 p-4 border rounded-lg">
                      {getTaskStatusIcon(task.status)}
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium">{task.description}</h4>
                          <Badge variant="outline">{task.type}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          Started: {task.startTime.toLocaleTimeString()}
                        </p>
                        {task.status === 'running' && (
                          <div className="mt-2">
                            <Progress value={task.progress} className="h-2" />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ai">
          <WorkspaceAIAssistant
            workspaceId={workspaceId}
            workspaceName="Autonomous Development Workspace"
          />
        </TabsContent>

        <TabsContent value="analytics">
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Development Analytics</CardTitle>
                <CardDescription>
                  Insights and metrics for your autonomous development workflow
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <Monitor className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Analytics Dashboard</h3>
                  <p className="text-muted-foreground">
                    Detailed analytics and insights will be displayed here
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
