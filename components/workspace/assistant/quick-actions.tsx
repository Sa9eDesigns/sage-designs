'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  BarChart3,
  Code,
  Zap,
  FileText,
  Terminal,
  GitBranch,
  Database,
  Globe,
  Wrench,
  Lightbulb,
  Search,
  RefreshCw,
  Play,
  Package,
  Bug,
  Rocket,
  Shield,
  Cpu
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface QuickAction {
  id: string
  title: string
  description: string
  icon: any
  message: string
  color: string
  category: 'analysis' | 'generation' | 'debugging' | 'optimization' | 'deployment'
  tags?: string[]
}

interface QuickActionsProps {
  onActionClick: (message: string) => void
  className?: string
  compact?: boolean
}

const quickActions: QuickAction[] = [
  // Analysis Actions
  {
    id: 'analyze-project',
    title: 'Analyze Project',
    description: 'Get insights about your codebase structure and quality',
    icon: BarChart3,
    message: 'Analyze my project structure, dependencies, and provide optimization suggestions',
    color: 'bg-blue-500',
    category: 'analysis',
    tags: ['structure', 'quality', 'metrics']
  },
  {
    id: 'analyze-code',
    title: 'Code Review',
    description: 'Review code quality and suggest improvements',
    icon: Search,
    message: 'Review my code for quality issues, best practices, and potential improvements',
    color: 'bg-purple-500',
    category: 'analysis',
    tags: ['review', 'quality', 'best-practices']
  },
  {
    id: 'analyze-performance',
    title: 'Performance Analysis',
    description: 'Identify performance bottlenecks and optimization opportunities',
    icon: Cpu,
    message: 'Analyze my application for performance issues and suggest optimizations',
    color: 'bg-orange-500',
    category: 'analysis',
    tags: ['performance', 'optimization', 'speed']
  },

  // Generation Actions
  {
    id: 'generate-component',
    title: 'Generate Component',
    description: 'Create new React components with TypeScript',
    icon: Code,
    message: 'Help me generate a new React component with TypeScript and proper interfaces',
    color: 'bg-green-500',
    category: 'generation',
    tags: ['react', 'typescript', 'component']
  },
  {
    id: 'generate-docs',
    title: 'Generate Documentation',
    description: 'Create comprehensive documentation for your project',
    icon: FileText,
    message: 'Generate documentation for my project including API docs and usage examples',
    color: 'bg-indigo-500',
    category: 'generation',
    tags: ['documentation', 'api', 'examples']
  },
  {
    id: 'generate-tests',
    title: 'Generate Tests',
    description: 'Create unit and integration tests for your code',
    icon: Shield,
    message: 'Generate comprehensive tests for my components and functions',
    color: 'bg-teal-500',
    category: 'generation',
    tags: ['testing', 'unit-tests', 'integration']
  },

  // Debugging Actions
  {
    id: 'debug-issues',
    title: 'Debug Issues',
    description: 'Find and fix problems in your code',
    icon: Bug,
    message: 'Help me debug issues in my code and find potential problems',
    color: 'bg-red-500',
    category: 'debugging',
    tags: ['debugging', 'errors', 'troubleshooting']
  },
  {
    id: 'fix-errors',
    title: 'Fix Errors',
    description: 'Resolve compilation and runtime errors',
    icon: Zap,
    message: 'Help me fix compilation errors and runtime issues in my application',
    color: 'bg-yellow-500',
    category: 'debugging',
    tags: ['errors', 'compilation', 'runtime']
  },

  // Optimization Actions
  {
    id: 'optimize-code',
    title: 'Optimize Code',
    description: 'Improve code performance and efficiency',
    icon: RefreshCw,
    message: 'Optimize my code for better performance, readability, and maintainability',
    color: 'bg-cyan-500',
    category: 'optimization',
    tags: ['optimization', 'performance', 'refactoring']
  },
  {
    id: 'optimize-bundle',
    title: 'Bundle Optimization',
    description: 'Reduce bundle size and improve loading times',
    icon: Package,
    message: 'Analyze and optimize my bundle size, reduce dependencies, and improve loading performance',
    color: 'bg-pink-500',
    category: 'optimization',
    tags: ['bundle', 'size', 'loading']
  },

  // Deployment Actions
  {
    id: 'deploy-setup',
    title: 'Deployment Setup',
    description: 'Configure deployment pipelines and environments',
    icon: Rocket,
    message: 'Help me set up deployment pipelines and configure production environments',
    color: 'bg-emerald-500',
    category: 'deployment',
    tags: ['deployment', 'ci-cd', 'production']
  },
  {
    id: 'env-config',
    title: 'Environment Config',
    description: 'Set up environment variables and configurations',
    icon: Wrench,
    message: 'Help me configure environment variables and application settings for different environments',
    color: 'bg-slate-500',
    category: 'deployment',
    tags: ['environment', 'config', 'variables']
  }
]

const categoryColors = {
  analysis: 'bg-blue-100 text-blue-800',
  generation: 'bg-green-100 text-green-800',
  debugging: 'bg-red-100 text-red-800',
  optimization: 'bg-orange-100 text-orange-800',
  deployment: 'bg-purple-100 text-purple-800'
}

const categoryIcons = {
  analysis: BarChart3,
  generation: Code,
  debugging: Bug,
  optimization: RefreshCw,
  deployment: Rocket
}

export function QuickActions({ onActionClick, className, compact = false }: QuickActionsProps) {
  const handleActionClick = (action: QuickAction) => {
    onActionClick(action.message)
  }

  if (compact) {
    return (
      <div className={cn("space-y-2", className)}>
        <h3 className="text-sm font-medium mb-3">Quick Actions</h3>
        <div className="grid gap-2">
          {quickActions.slice(0, 6).map((action) => (
            <Button
              key={action.id}
              variant="outline"
              size="sm"
              onClick={() => handleActionClick(action)}
              className="justify-start h-auto p-3"
            >
              <action.icon className="h-4 w-4 mr-2 flex-shrink-0" />
              <div className="text-left">
                <div className="font-medium text-sm">{action.title}</div>
                <div className="text-xs text-muted-foreground">{action.description}</div>
              </div>
            </Button>
          ))}
        </div>
      </div>
    )
  }

  const groupedActions = quickActions.reduce((acc, action) => {
    if (!acc[action.category]) {
      acc[action.category] = []
    }
    acc[action.category].push(action)
    return acc
  }, {} as Record<string, QuickAction[]>)

  return (
    <div className={cn("space-y-6", className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Quick Actions</h3>
        <Badge variant="secondary" className="text-xs">
          {quickActions.length} actions
        </Badge>
      </div>

      {Object.entries(groupedActions).map(([category, actions]) => {
        const CategoryIcon = categoryIcons[category as keyof typeof categoryIcons]
        
        return (
          <div key={category} className="space-y-3">
            <div className="flex items-center gap-2">
              <CategoryIcon className="h-4 w-4" />
              <h4 className="font-medium capitalize">{category}</h4>
              <Badge 
                variant="secondary" 
                className={cn("text-xs", categoryColors[category as keyof typeof categoryColors])}
              >
                {actions.length}
              </Badge>
            </div>
            
            <div className="grid gap-3 md:grid-cols-2">
              {actions.map((action) => (
                <QuickActionCard
                  key={action.id}
                  action={action}
                  onClick={() => handleActionClick(action)}
                />
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

interface QuickActionCardProps {
  action: QuickAction
  onClick: () => void
}

function QuickActionCard({ action, onClick }: QuickActionCardProps) {
  return (
    <Card 
      className="cursor-pointer hover:bg-muted/50 transition-all duration-200 hover:shadow-md group" 
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className={cn("p-2 rounded-lg transition-transform group-hover:scale-110", action.color)}>
            <action.icon className="h-4 w-4 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-medium text-sm mb-1">{action.title}</h4>
            <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
              {action.description}
            </p>
            {action.tags && (
              <div className="flex flex-wrap gap-1">
                {action.tags.slice(0, 3).map((tag) => (
                  <Badge 
                    key={tag} 
                    variant="secondary" 
                    className="text-xs px-1.5 py-0.5"
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Export individual action categories for use in other components
export const getActionsByCategory = (category: QuickAction['category']) => {
  return quickActions.filter(action => action.category === category)
}

export const getActionById = (id: string) => {
  return quickActions.find(action => action.id === id)
}

export { quickActions }
