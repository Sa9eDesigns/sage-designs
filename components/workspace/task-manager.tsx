'use client'

import { useState } from 'react'
import { useWorkspaceStore } from '@/lib/stores/workspace-store'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { 
  Plus, 
  Search, 
  CheckCircle, 
  Circle, 
  Clock, 
  AlertCircle,
  MoreHorizontal,
  Calendar
} from 'lucide-react'
import { cn } from '@/lib/utils'

// Mock tasks data
const mockTasks = [
  {
    id: '1',
    title: 'Implement user authentication',
    description: 'Add NextAuth.js integration with Google and GitHub providers',
    status: 'IN_PROGRESS' as const,
    priority: 'HIGH' as const,
    dueDate: '2024-01-15',
    createdAt: '2024-01-10T10:00:00Z',
    updatedAt: '2024-01-12T14:30:00Z',
  },
  {
    id: '2',
    title: 'Design database schema',
    description: 'Create Prisma schema for users, workspaces, and tasks',
    status: 'DONE' as const,
    priority: 'MEDIUM' as const,
    dueDate: '2024-01-12',
    createdAt: '2024-01-08T09:00:00Z',
    updatedAt: '2024-01-11T16:45:00Z',
  },
  {
    id: '3',
    title: 'Set up CI/CD pipeline',
    description: 'Configure GitHub Actions for automated testing and deployment',
    status: 'TODO' as const,
    priority: 'LOW' as const,
    dueDate: '2024-01-20',
    createdAt: '2024-01-10T11:30:00Z',
    updatedAt: '2024-01-10T11:30:00Z',
  },
  {
    id: '4',
    title: 'Fix responsive layout issues',
    description: 'Address mobile layout problems in the chat interface',
    status: 'REVIEW' as const,
    priority: 'URGENT' as const,
    dueDate: '2024-01-14',
    createdAt: '2024-01-11T08:15:00Z',
    updatedAt: '2024-01-13T10:20:00Z',
  },
]

export function TaskManager() {
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const { tasks, selectedTask, selectTask, addTask, updateTask } = useWorkspaceStore()

  // Use mock data for now
  const allTasks = mockTasks

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'DONE':
        return CheckCircle
      case 'IN_PROGRESS':
        return Clock
      case 'REVIEW':
        return AlertCircle
      default:
        return Circle
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'DONE':
        return 'text-green-500'
      case 'IN_PROGRESS':
        return 'text-blue-500'
      case 'REVIEW':
        return 'text-yellow-500'
      case 'CANCELLED':
        return 'text-red-500'
      default:
        return 'text-muted-foreground'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'URGENT':
        return 'border-red-500 text-red-600'
      case 'HIGH':
        return 'border-orange-500 text-orange-600'
      case 'MEDIUM':
        return 'border-yellow-500 text-yellow-600'
      case 'LOW':
        return 'border-green-500 text-green-600'
      default:
        return 'border-gray-500 text-gray-600'
    }
  }

  const filteredTasks = allTasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         task.description?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = filterStatus === 'all' || task.status === filterStatus
    return matchesSearch && matchesStatus
  })

  const isOverdue = (dueDate: string) => {
    return new Date(dueDate) < new Date() && dueDate !== undefined
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-3 w-3 text-muted-foreground" />
          <Input
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-7 h-8 text-xs"
          />
        </div>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {/* Status Filter */}
      <div className="flex gap-1 text-xs">
        {['all', 'TODO', 'IN_PROGRESS', 'REVIEW', 'DONE'].map((status) => (
          <Button
            key={status}
            variant={filterStatus === status ? 'default' : 'ghost'}
            size="sm"
            className="h-6 px-2 text-xs"
            onClick={() => setFilterStatus(status)}
          >
            {status === 'all' ? 'All' : status.replace('_', ' ')}
          </Button>
        ))}
      </div>

      <ScrollArea className="h-[400px]">
        <div className="space-y-2">
          {filteredTasks.map((task) => {
            const StatusIcon = getStatusIcon(task.status)
            const isSelected = selectedTask === task.id
            const taskIsOverdue = task.dueDate && isOverdue(task.dueDate)

            return (
              <Card
                key={task.id}
                className={cn(
                  'p-3 cursor-pointer hover:bg-muted/50 transition-colors',
                  isSelected && 'ring-2 ring-primary',
                  taskIsOverdue && 'border-red-200 bg-red-50/50'
                )}
                onClick={() => selectTask(task.id)}
              >
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <StatusIcon className={cn('h-4 w-4 mt-0.5 flex-shrink-0', getStatusColor(task.status))} />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm truncate">{task.title}</h4>
                      {task.description && (
                        <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                          {task.description}
                        </p>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-4 w-4 p-0 opacity-0 group-hover:opacity-100"
                      onClick={(e) => {
                        e.stopPropagation()
                        // Handle task actions
                      }}
                    >
                      <MoreHorizontal className="h-3 w-3" />
                    </Button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge
                        variant="outline"
                        className={cn('text-xs', getPriorityColor(task.priority))}
                      >
                        {task.priority}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {task.status.replace('_', ' ')}
                      </Badge>
                    </div>

                    {task.dueDate && (
                      <div className={cn(
                        'flex items-center gap-1 text-xs',
                        taskIsOverdue ? 'text-red-600' : 'text-muted-foreground'
                      )}>
                        <Calendar className="h-3 w-3" />
                        <span>
                          {new Date(task.dueDate).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            )
          })}

          {filteredTasks.length === 0 && (
            <div className="text-center py-8">
              <CheckCircle className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No tasks found</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
