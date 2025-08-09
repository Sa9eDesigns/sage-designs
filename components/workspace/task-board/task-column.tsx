'use client'

import { useState, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  Plus, 
  MoreHorizontal, 
  ChevronDown, 
  ChevronRight,
  Settings,
  Trash2
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { TaskCard } from './task-card'
import { TaskColumnProps, TaskStatus } from './types'

export function TaskColumn({
  column,
  tasks,
  users,
  labels,
  readOnly = false,
  enableDragDrop = true,
  onTaskCreate,
  onTaskMove,
  onColumnUpdate,
  className,
}: TaskColumnProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const [isCollapsed, setIsCollapsed] = useState(column.isCollapsed || false)

  const columnTasks = tasks.filter(task => task.status === column.status)
  const isOverLimit = column.limit && columnTasks.length > column.limit

  const handleDragOver = useCallback((e: React.DragEvent) => {
    if (!enableDragDrop || readOnly) return
    
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setIsDragOver(true)
  }, [enableDragDrop, readOnly])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    if (!enableDragDrop || readOnly) return
    
    // Only set drag over to false if we're actually leaving the column
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDragOver(false)
    }
  }, [enableDragDrop, readOnly])

  const handleDrop = useCallback((e: React.DragEvent) => {
    if (!enableDragDrop || readOnly) return
    
    e.preventDefault()
    setIsDragOver(false)
    
    const taskId = e.dataTransfer.getData('text/plain')
    if (taskId) {
      onTaskMove?.(taskId, column.status)
    }
  }, [enableDragDrop, readOnly, onTaskMove, column.status])

  const handleCreateTask = useCallback(() => {
    onTaskCreate?.(column.status)
  }, [onTaskCreate, column.status])

  const handleToggleCollapse = useCallback(() => {
    const newCollapsed = !isCollapsed
    setIsCollapsed(newCollapsed)
    onColumnUpdate?.(column.id, { isCollapsed: newCollapsed })
  }, [isCollapsed, onColumnUpdate, column.id])

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case 'TODO': return 'bg-gray-100 border-gray-300'
      case 'IN_PROGRESS': return 'bg-blue-100 border-blue-300'
      case 'REVIEW': return 'bg-yellow-100 border-yellow-300'
      case 'TESTING': return 'bg-purple-100 border-purple-300'
      case 'DONE': return 'bg-green-100 border-green-300'
      case 'CANCELLED': return 'bg-red-100 border-red-300'
      default: return 'bg-gray-100 border-gray-300'
    }
  }

  return (
    <Card
      className={cn(
        'flex flex-col h-full min-w-[300px] max-w-[350px]',
        isDragOver && 'ring-2 ring-primary ring-offset-2',
        isOverLimit && 'border-orange-300 bg-orange-50/50',
        className
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleToggleCollapse}
              className="h-6 w-6 p-0"
            >
              {isCollapsed ? (
                <ChevronRight className="h-3 w-3" />
              ) : (
                <ChevronDown className="h-3 w-3" />
              )}
            </Button>
            
            <CardTitle className="text-sm font-medium">
              {column.title}
            </CardTitle>
            
            <Badge 
              variant="secondary" 
              className={cn(
                'text-xs',
                isOverLimit && 'bg-orange-100 text-orange-700 border-orange-300'
              )}
            >
              {columnTasks.length}
              {column.limit && `/${column.limit}`}
            </Badge>
          </div>

          <div className="flex items-center gap-1">
            {!readOnly && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCreateTask}
                className="h-6 w-6 p-0"
                title="Add task"
              >
                <Plus className="h-3 w-3" />
              </Button>
            )}
            
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              title="Column options"
            >
              <MoreHorizontal className="h-3 w-3" />
            </Button>
          </div>
        </div>

        {/* Column limit warning */}
        {isOverLimit && (
          <div className="text-xs text-orange-600 bg-orange-100 px-2 py-1 rounded">
            Column limit exceeded ({columnTasks.length}/{column.limit})
          </div>
        )}
      </CardHeader>

      {!isCollapsed && (
        <CardContent className="flex-1 pt-0">
          <ScrollArea className="h-full">
            <div className="space-y-3 pb-4">
              {columnTasks.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <div className={cn(
                    'w-16 h-16 rounded-full mx-auto mb-3 flex items-center justify-center',
                    getStatusColor(column.status)
                  )}>
                    <Plus className="h-6 w-6" />
                  </div>
                  <p className="text-sm">No tasks</p>
                  {!readOnly && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleCreateTask}
                      className="mt-2 text-xs"
                    >
                      Add first task
                    </Button>
                  )}
                </div>
              ) : (
                columnTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    users={users}
                    labels={labels}
                    readOnly={readOnly}
                    onEdit={(task) => {
                      // Handle task edit
                      console.log('Edit task:', task.id)
                    }}
                    onDelete={(taskId) => {
                      // Handle task delete
                      console.log('Delete task:', taskId)
                    }}
                    onAssign={(taskId, assigneeId) => {
                      // Handle task assignment
                      console.log('Assign task:', taskId, 'to:', assigneeId)
                    }}
                    onStatusChange={(taskId, status) => {
                      onTaskMove?.(taskId, status)
                    }}
                    onPriorityChange={(taskId, priority) => {
                      // Handle priority change
                      console.log('Change priority:', taskId, 'to:', priority)
                    }}
                  />
                ))
              )}
            </div>
          </ScrollArea>
        </CardContent>
      )}

      {/* Drop zone indicator */}
      {isDragOver && !isCollapsed && (
        <div className="absolute inset-0 bg-primary/10 border-2 border-dashed border-primary rounded-lg flex items-center justify-center">
          <div className="bg-primary text-primary-foreground px-3 py-1 rounded text-sm font-medium">
            Drop task here
          </div>
        </div>
      )}
    </Card>
  )
}
