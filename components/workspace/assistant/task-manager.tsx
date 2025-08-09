'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Activity,
  CheckCircle,
  AlertCircle,
  Clock,
  Trash2,
  RotateCcw,
  Play,
  Pause,
  Square,
  Eye,
  EyeOff,
  Filter,
  MoreHorizontal,
  Calendar,
  Timer,
  Zap
} from 'lucide-react'
import { cn } from '@/lib/utils'

export interface TaskItem {
  id: string
  title: string
  description: string
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled'
  progress: number
  timestamp: Date
  type: 'analysis' | 'generation' | 'optimization' | 'testing' | 'deployment'
  result?: any
  error?: string
  duration?: number
  estimatedDuration?: number
}

interface TaskManagerProps {
  tasks: TaskItem[]
  onTaskAction?: (taskId: string, action: 'retry' | 'cancel' | 'delete') => void
  onTaskView?: (task: TaskItem) => void
  className?: string
  compact?: boolean
}

const statusConfig = {
  pending: {
    icon: Clock,
    color: 'text-yellow-500',
    bgColor: 'bg-yellow-100',
    label: 'Pending'
  },
  running: {
    icon: Activity,
    color: 'text-blue-500',
    bgColor: 'bg-blue-100',
    label: 'Running'
  },
  completed: {
    icon: CheckCircle,
    color: 'text-green-500',
    bgColor: 'bg-green-100',
    label: 'Completed'
  },
  failed: {
    icon: AlertCircle,
    color: 'text-red-500',
    bgColor: 'bg-red-100',
    label: 'Failed'
  },
  cancelled: {
    icon: Square,
    color: 'text-gray-500',
    bgColor: 'bg-gray-100',
    label: 'Cancelled'
  }
}

const typeConfig = {
  analysis: { color: 'bg-blue-500', label: 'Analysis' },
  generation: { color: 'bg-green-500', label: 'Generation' },
  optimization: { color: 'bg-orange-500', label: 'Optimization' },
  testing: { color: 'bg-purple-500', label: 'Testing' },
  deployment: { color: 'bg-red-500', label: 'Deployment' }
}

export function TaskManager({ 
  tasks, 
  onTaskAction, 
  onTaskView, 
  className, 
  compact = false 
}: TaskManagerProps) {
  const [filter, setFilter] = useState<'all' | 'running' | 'completed' | 'failed'>('all')
  const [showDetails, setShowDetails] = useState<string | null>(null)

  const filteredTasks = tasks.filter(task => {
    if (filter === 'all') return true
    return task.status === filter
  })

  const getTaskStats = () => {
    return {
      total: tasks.length,
      running: tasks.filter(t => t.status === 'running').length,
      completed: tasks.filter(t => t.status === 'completed').length,
      failed: tasks.filter(t => t.status === 'failed').length,
    }
  }

  const stats = getTaskStats()

  const formatDuration = (ms: number) => {
    const seconds = Math.floor(ms / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)

    if (hours > 0) return `${hours}h ${minutes % 60}m`
    if (minutes > 0) return `${minutes}m ${seconds % 60}s`
    return `${seconds}s`
  }

  const formatTimestamp = (timestamp: Date) => {
    const now = new Date()
    const diff = now.getTime() - timestamp.getTime()
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)

    if (days > 0) return `${days}d ago`
    if (hours > 0) return `${hours}h ago`
    if (minutes > 0) return `${minutes}m ago`
    return 'Just now'
  }

  if (compact) {
    return (
      <div className={cn("space-y-3", className)}>
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium">Active Tasks</h3>
          <Badge variant="secondary" className="text-xs">
            {stats.running} running
          </Badge>
        </div>
        
        <div className="space-y-2">
          {filteredTasks.slice(0, 5).map((task) => (
            <CompactTaskCard 
              key={task.id} 
              task={task} 
              onAction={onTaskAction}
              onView={onTaskView}
            />
          ))}
          
          {filteredTasks.length === 0 && (
            <div className="text-center py-4 text-muted-foreground text-sm">
              No tasks found
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className={cn("space-y-4", className)}>
      {/* Header with stats */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Task Manager</h3>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-xs">
            {stats.total} total
          </Badge>
          {stats.running > 0 && (
            <Badge className="text-xs bg-blue-500">
              {stats.running} running
            </Badge>
          )}
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-4 gap-2">
        <Card className="p-3">
          <div className="text-center">
            <div className="text-lg font-semibold">{stats.total}</div>
            <div className="text-xs text-muted-foreground">Total</div>
          </div>
        </Card>
        <Card className="p-3">
          <div className="text-center">
            <div className="text-lg font-semibold text-blue-500">{stats.running}</div>
            <div className="text-xs text-muted-foreground">Running</div>
          </div>
        </Card>
        <Card className="p-3">
          <div className="text-center">
            <div className="text-lg font-semibold text-green-500">{stats.completed}</div>
            <div className="text-xs text-muted-foreground">Completed</div>
          </div>
        </Card>
        <Card className="p-3">
          <div className="text-center">
            <div className="text-lg font-semibold text-red-500">{stats.failed}</div>
            <div className="text-xs text-muted-foreground">Failed</div>
          </div>
        </Card>
      </div>

      {/* Filter tabs */}
      <Tabs value={filter} onValueChange={(value: any) => setFilter(value)}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="running">Running</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
          <TabsTrigger value="failed">Failed</TabsTrigger>
        </TabsList>

        <TabsContent value={filter} className="mt-4">
          <ScrollArea className="h-[400px]">
            <div className="space-y-3">
              {filteredTasks.map((task) => (
                <DetailedTaskCard 
                  key={task.id} 
                  task={task} 
                  onAction={onTaskAction}
                  onView={onTaskView}
                  showDetails={showDetails === task.id}
                  onToggleDetails={() => setShowDetails(
                    showDetails === task.id ? null : task.id
                  )}
                />
              ))}
              
              {filteredTasks.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <Activity className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No {filter !== 'all' ? filter : ''} tasks found</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  )
}

interface TaskCardProps {
  task: TaskItem
  onAction?: (taskId: string, action: 'retry' | 'cancel' | 'delete') => void
  onView?: (task: TaskItem) => void
}

function CompactTaskCard({ task, onAction, onView }: TaskCardProps) {
  const config = statusConfig[task.status]
  const StatusIcon = config.icon

  return (
    <Card className="p-3 hover:bg-muted/50 transition-colors">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <StatusIcon className={cn("h-3 w-3 flex-shrink-0", config.color)} />
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium truncate">{task.title}</div>
            <div className="text-xs text-muted-foreground">
              {formatTimestamp(task.timestamp)}
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-1">
          <Badge 
            variant="secondary" 
            className={cn("text-xs", typeConfig[task.type].color, "text-white")}
          >
            {typeConfig[task.type].label}
          </Badge>
          
          {task.status === 'running' && (
            <div className="w-8">
              <Progress value={task.progress} className="h-1" />
            </div>
          )}
        </div>
      </div>
    </Card>
  )
}

interface DetailedTaskCardProps extends TaskCardProps {
  showDetails: boolean
  onToggleDetails: () => void
}

function DetailedTaskCard({ 
  task, 
  onAction, 
  onView, 
  showDetails, 
  onToggleDetails 
}: DetailedTaskCardProps) {
  const config = statusConfig[task.status]
  const StatusIcon = config.icon

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={cn("p-2 rounded-lg", config.bgColor)}>
              <StatusIcon className={cn("h-4 w-4", config.color)} />
            </div>
            <div>
              <CardTitle className="text-sm">{task.title}</CardTitle>
              <p className="text-xs text-muted-foreground mt-1">
                {task.description}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-xs">
              {config.label}
            </Badge>
            <Badge 
              className={cn("text-xs text-white", typeConfig[task.type].color)}
            >
              {typeConfig[task.type].label}
            </Badge>
            <Button
              variant="ghost"
              size="sm"
              onClick={onToggleDetails}
              className="h-6 w-6 p-0"
            >
              {showDetails ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
            </Button>
          </div>
        </div>
        
        {task.status === 'running' && (
          <div className="mt-3">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>Progress</span>
              <span>{task.progress}%</span>
            </div>
            <Progress value={task.progress} className="h-2" />
          </div>
        )}
      </CardHeader>
      
      {showDetails && (
        <CardContent className="pt-0">
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-muted-foreground">Started</div>
                <div>{task.timestamp.toLocaleString()}</div>
              </div>
              {task.duration && (
                <div>
                  <div className="text-xs text-muted-foreground">Duration</div>
                  <div>{formatDuration(task.duration)}</div>
                </div>
              )}
            </div>
            
            {task.error && (
              <div className="p-3 bg-red-50 rounded-lg">
                <div className="text-xs text-red-600 font-medium mb-1">Error</div>
                <div className="text-xs text-red-700">{task.error}</div>
              </div>
            )}
            
            {task.result && (
              <div className="p-3 bg-green-50 rounded-lg">
                <div className="text-xs text-green-600 font-medium mb-1">Result</div>
                <div className="text-xs text-green-700 font-mono">
                  {typeof task.result === 'string' 
                    ? task.result 
                    : JSON.stringify(task.result, null, 2)
                  }
                </div>
              </div>
            )}
            
            <div className="flex items-center gap-2 pt-2 border-t">
              {task.status === 'failed' && onAction && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onAction(task.id, 'retry')}
                >
                  <RotateCcw className="h-3 w-3 mr-1" />
                  Retry
                </Button>
              )}
              
              {task.status === 'running' && onAction && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onAction(task.id, 'cancel')}
                >
                  <Square className="h-3 w-3 mr-1" />
                  Cancel
                </Button>
              )}
              
              {onAction && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onAction(task.id, 'delete')}
                  className="text-red-500 hover:text-red-600"
                >
                  <Trash2 className="h-3 w-3 mr-1" />
                  Delete
                </Button>
              )}
              
              {onView && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onView(task)}
                >
                  <Eye className="h-3 w-3 mr-1" />
                  View Details
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  )
}
