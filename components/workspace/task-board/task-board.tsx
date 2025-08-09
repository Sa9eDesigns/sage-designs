'use client'

import { useState, useCallback, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { 
  Plus, 
  Search, 
  Filter, 
  Settings, 
  MoreHorizontal,
  Users,
  Calendar,
  BarChart3,
  Kanban
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { TaskColumn } from './task-column'
import { TaskBoardProps, TaskFilters, TaskColumn as TaskColumnType, Task, TaskStatus } from './types'
import { useWorkspaceStore } from '@/lib/stores/workspace-store'
import { toast } from 'sonner'

const DEFAULT_COLUMNS: TaskColumnType[] = [
  { id: 'todo', title: 'To Do', status: 'TODO', order: 0, color: '#6b7280' },
  { id: 'in-progress', title: 'In Progress', status: 'IN_PROGRESS', order: 1, color: '#3b82f6', limit: 3 },
  { id: 'review', title: 'Review', status: 'REVIEW', order: 2, color: '#f59e0b' },
  { id: 'testing', title: 'Testing', status: 'TESTING', order: 3, color: '#8b5cf6' },
  { id: 'done', title: 'Done', status: 'DONE', order: 4, color: '#10b981' },
]

const DEFAULT_FILTERS: TaskFilters = {
  search: '',
  status: [],
  priority: [],
  assignee: [],
  labels: [],
  dueDate: {},
  createdDate: {},
}

export function TaskBoard({
  board,
  tasks: propTasks,
  columns: propColumns,
  users = [],
  labels = [],
  readOnly = false,
  showFilters = true,
  showSearch = true,
  enableDragDrop = true,
  className,
  onTaskCreate,
  onTaskUpdate,
  onTaskDelete,
  onTaskMove,
  onTaskAssign,
  onCommentAdd,
  onError,
}: TaskBoardProps) {
  const { tasks: storeTasks, setTasks, addTask, updateTask, deleteTask } = useWorkspaceStore()
  
  const [filters, setFilters] = useState<TaskFilters>(DEFAULT_FILTERS)
  const [showFiltersPanel, setShowFiltersPanel] = useState(false)
  const [viewMode, setViewMode] = useState<'board' | 'list' | 'timeline'>('board')

  // Use prop tasks or store tasks
  const allTasks = propTasks || storeTasks.map(t => ({
    id: t.id,
    title: t.title,
    description: t.description,
    status: t.status as TaskStatus,
    priority: t.priority as any,
    assigneeId: t.assigneeId,
    labels: [],
    dueDate: t.dueDate ? new Date(t.dueDate) : undefined,
    createdAt: new Date(t.createdAt),
    updatedAt: new Date(t.updatedAt),
  })) as Task[]

  const columns = propColumns || DEFAULT_COLUMNS

  // Filter tasks based on current filters
  const filteredTasks = useMemo(() => {
    return allTasks.filter(task => {
      // Search filter
      if (filters.search) {
        const searchLower = filters.search.toLowerCase()
        if (!task.title.toLowerCase().includes(searchLower) &&
            !task.description?.toLowerCase().includes(searchLower)) {
          return false
        }
      }

      // Status filter
      if (filters.status.length > 0 && !filters.status.includes(task.status)) {
        return false
      }

      // Priority filter
      if (filters.priority.length > 0 && !filters.priority.includes(task.priority)) {
        return false
      }

      // Assignee filter
      if (filters.assignee.length > 0) {
        if (!task.assigneeId || !filters.assignee.includes(task.assigneeId)) {
          return false
        }
      }

      // Labels filter
      if (filters.labels.length > 0) {
        const taskLabelIds = task.labels.map(l => l.id)
        if (!filters.labels.some(labelId => taskLabelIds.includes(labelId))) {
          return false
        }
      }

      // Due date filter
      if (filters.dueDate.from || filters.dueDate.to) {
        if (!task.dueDate) return false
        
        if (filters.dueDate.from && task.dueDate < filters.dueDate.from) {
          return false
        }
        
        if (filters.dueDate.to && task.dueDate > filters.dueDate.to) {
          return false
        }
      }

      // Overdue filter
      if (filters.isOverdue) {
        if (!task.dueDate || task.dueDate >= new Date() || task.status === 'DONE') {
          return false
        }
      }

      return true
    })
  }, [allTasks, filters])

  // Handle task creation
  const handleTaskCreate = useCallback(async (status: TaskStatus) => {
    try {
      const newTask = {
        title: 'New Task',
        description: '',
        status,
        priority: 'MEDIUM' as const,
        labels: [],
        dueDate: undefined,
      }

      if (onTaskCreate) {
        await onTaskCreate(newTask)
      } else {
        // Use workspace store
        addTask({
          id: `task_${Date.now()}`,
          title: newTask.title,
          description: newTask.description,
          status: newTask.status,
          priority: newTask.priority,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        })
      }

      toast.success('Task created')
    } catch (error) {
      toast.error('Failed to create task')
      onError?.(error instanceof Error ? error : new Error('Failed to create task'))
    }
  }, [onTaskCreate, addTask, onError])

  // Handle task movement
  const handleTaskMove = useCallback(async (taskId: string, newStatus: TaskStatus) => {
    try {
      if (onTaskMove) {
        await onTaskMove(taskId, newStatus)
      } else {
        // Use workspace store
        updateTask(taskId, { 
          status: newStatus,
          updatedAt: new Date().toISOString(),
        })
      }

      toast.success('Task moved')
    } catch (error) {
      toast.error('Failed to move task')
      onError?.(error instanceof Error ? error : new Error('Failed to move task'))
    }
  }, [onTaskMove, updateTask, onError])

  // Handle column updates
  const handleColumnUpdate = useCallback((columnId: string, updates: Partial<TaskColumnType>) => {
    // Update column configuration
    console.log('Update column:', columnId, updates)
  }, [])

  // Handle search
  const handleSearchChange = useCallback((search: string) => {
    setFilters(prev => ({ ...prev, search }))
  }, [])

  // Clear filters
  const handleClearFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS)
  }, [])

  const hasActiveFilters = Object.values(filters).some(value => {
    if (typeof value === 'string') return value !== ''
    if (Array.isArray(value)) return value.length > 0
    if (typeof value === 'object' && value !== null) {
      return Object.values(value).some(v => v !== undefined)
    }
    return false
  })

  return (
    <div className={cn('flex flex-col h-full', className)}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-4">
          <h2 className="text-lg font-semibold">
            {board?.name || 'Task Board'}
          </h2>
          
          {board?.description && (
            <p className="text-sm text-muted-foreground">
              {board.description}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant={viewMode === 'board' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('board')}
          >
            <Kanban className="h-4 w-4 mr-1" />
            Board
          </Button>
          
          <Button
            variant={viewMode === 'timeline' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('timeline')}
          >
            <Calendar className="h-4 w-4 mr-1" />
            Timeline
          </Button>
          
          <Button
            variant={viewMode === 'list' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('list')}
          >
            <BarChart3 className="h-4 w-4 mr-1" />
            Analytics
          </Button>
          
          <Separator orientation="vertical" className="h-6" />
          
          <Button variant="ghost" size="sm">
            <Users className="h-4 w-4 mr-1" />
            Members
          </Button>
          
          <Button variant="ghost" size="sm">
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Filters and Search */}
      {(showSearch || showFilters) && (
        <div className="flex items-center gap-4 p-4 border-b bg-muted/20">
          {showSearch && (
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search tasks..."
                value={filters.search}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="pl-9"
              />
            </div>
          )}

          {showFilters && (
            <div className="flex items-center gap-2">
              <Button
                variant={showFiltersPanel ? 'default' : 'outline'}
                size="sm"
                onClick={() => setShowFiltersPanel(!showFiltersPanel)}
              >
                <Filter className="h-4 w-4 mr-1" />
                Filters
                {hasActiveFilters && (
                  <span className="ml-1 bg-primary text-primary-foreground rounded-full w-2 h-2" />
                )}
              </Button>

              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClearFilters}
                >
                  Clear
                </Button>
              )}
            </div>
          )}

          {!readOnly && (
            <Button
              size="sm"
              onClick={() => handleTaskCreate('TODO')}
            >
              <Plus className="h-4 w-4 mr-1" />
              New Task
            </Button>
          )}
        </div>
      )}

      {/* Task Board */}
      <div className="flex-1 overflow-hidden">
        {viewMode === 'board' && (
          <ScrollArea className="h-full">
            <div className="flex gap-4 p-4 min-h-full">
              {columns
                .sort((a, b) => a.order - b.order)
                .map((column) => (
                  <TaskColumn
                    key={column.id}
                    column={column}
                    tasks={filteredTasks}
                    users={users}
                    labels={labels}
                    readOnly={readOnly}
                    enableDragDrop={enableDragDrop}
                    onTaskCreate={handleTaskCreate}
                    onTaskMove={handleTaskMove}
                    onColumnUpdate={handleColumnUpdate}
                  />
                ))}
            </div>
          </ScrollArea>
        )}

        {viewMode === 'timeline' && (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center">
              <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-medium mb-2">Timeline View</h3>
              <p className="text-sm">Timeline view coming soon</p>
            </div>
          </div>
        )}

        {viewMode === 'list' && (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center">
              <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-medium mb-2">Analytics View</h3>
              <p className="text-sm">Analytics view coming soon</p>
            </div>
          </div>
        )}
      </div>

      {/* Status Bar */}
      <div className="flex items-center justify-between px-4 py-2 border-t bg-muted/20 text-xs text-muted-foreground">
        <div className="flex items-center gap-4">
          <span>{filteredTasks.length} tasks</span>
          {hasActiveFilters && (
            <span>({allTasks.length} total)</span>
          )}
        </div>
        
        <div className="flex items-center gap-4">
          <span>
            {filteredTasks.filter(t => t.status === 'DONE').length} completed
          </span>
          <span>
            {filteredTasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'DONE').length} overdue
          </span>
        </div>
      </div>
    </div>
  )
}
