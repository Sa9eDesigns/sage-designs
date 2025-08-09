'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { 
  Calendar,
  Clock,
  MessageSquare,
  Paperclip,
  MoreHorizontal,
  Edit,
  Trash2,
  User,
  Flag,
  CheckCircle,
  Circle,
  AlertCircle,
  ArrowUp,
  ArrowDown,
  Minus
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { TaskCardProps, TaskStatus, TaskPriority } from './types'
import { formatDistanceToNow } from 'date-fns'

export function TaskCard({
  task,
  users,
  labels,
  readOnly = false,
  showDetails = true,
  onEdit,
  onDelete,
  onAssign,
  onStatusChange,
  onPriorityChange,
  className,
}: TaskCardProps) {
  const [isDragging, setIsDragging] = useState(false)

  const assignee = users.find(u => u.id === task.assigneeId)
  
  const getPriorityIcon = (priority: TaskPriority) => {
    switch (priority) {
      case 'URGENT': return <ArrowUp className="h-3 w-3 text-red-500" />
      case 'HIGH': return <ArrowUp className="h-3 w-3 text-orange-500" />
      case 'MEDIUM': return <Minus className="h-3 w-3 text-yellow-500" />
      case 'LOW': return <ArrowDown className="h-3 w-3 text-green-500" />
    }
  }

  const getPriorityColor = (priority: TaskPriority) => {
    switch (priority) {
      case 'URGENT': return 'border-red-500 text-red-600'
      case 'HIGH': return 'border-orange-500 text-orange-600'
      case 'MEDIUM': return 'border-yellow-500 text-yellow-600'
      case 'LOW': return 'border-green-500 text-green-600'
    }
  }

  const getStatusIcon = (status: TaskStatus) => {
    switch (status) {
      case 'DONE': return <CheckCircle className="h-3 w-3 text-green-500" />
      case 'IN_PROGRESS': return <Clock className="h-3 w-3 text-blue-500" />
      case 'REVIEW': return <AlertCircle className="h-3 w-3 text-yellow-500" />
      case 'TESTING': return <AlertCircle className="h-3 w-3 text-purple-500" />
      case 'CANCELLED': return <Circle className="h-3 w-3 text-red-500" />
      default: return <Circle className="h-3 w-3 text-muted-foreground" />
    }
  }

  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'DONE'

  const handleDragStart = (e: React.DragEvent) => {
    setIsDragging(true)
    e.dataTransfer.setData('text/plain', task.id)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragEnd = () => {
    setIsDragging(false)
  }

  return (
    <Card
      className={cn(
        'cursor-pointer transition-all duration-200 hover:shadow-md',
        isDragging && 'opacity-50 rotate-2',
        isOverdue && 'border-red-200 bg-red-50/50',
        className
      )}
      draggable={!readOnly}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={() => onEdit?.(task)}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h4 className="font-medium text-sm line-clamp-2 mb-1">
              {task.title}
            </h4>
            
            {task.description && showDetails && (
              <p className="text-xs text-muted-foreground line-clamp-2">
                {task.description}
              </p>
            )}
          </div>

          {!readOnly && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100"
                  onClick={(e) => e.stopPropagation()}
                >
                  <MoreHorizontal className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onEdit?.(task)}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </DropdownMenuItem>
                
                <DropdownMenuItem onClick={() => onAssign?.(task.id, '')}>
                  <User className="h-4 w-4 mr-2" />
                  Assign
                </DropdownMenuItem>
                
                <DropdownMenuSeparator />
                
                <DropdownMenuItem 
                  onClick={() => onDelete?.(task.id)}
                  className="text-destructive"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </CardHeader>

      <CardContent className="pt-0 space-y-3">
        {/* Labels */}
        {task.labels.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {task.labels.slice(0, 3).map((label) => (
              <Badge
                key={label.id}
                variant="outline"
                className="text-xs"
                style={{ 
                  borderColor: label.color,
                  color: label.color,
                  backgroundColor: `${label.color}10`
                }}
              >
                {label.name}
              </Badge>
            ))}
            {task.labels.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{task.labels.length - 3}
              </Badge>
            )}
          </div>
        )}

        {/* Status and Priority */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              {getStatusIcon(task.status)}
              <span className="ml-1">{task.status.replace('_', ' ')}</span>
            </Badge>
            
            <Badge variant="outline" className={cn('text-xs', getPriorityColor(task.priority))}>
              {getPriorityIcon(task.priority)}
              <span className="ml-1">{task.priority}</span>
            </Badge>
          </div>
        </div>

        {/* Assignee and Due Date */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {assignee ? (
              <div className="flex items-center gap-1">
                <Avatar className="h-5 w-5">
                  <AvatarImage src={assignee.avatar} alt={assignee.name} />
                  <AvatarFallback className="text-xs">
                    {assignee.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <span className="text-xs text-muted-foreground">
                  {assignee.name}
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-1 text-muted-foreground">
                <User className="h-3 w-3" />
                <span className="text-xs">Unassigned</span>
              </div>
            )}
          </div>

          {task.dueDate && (
            <div className={cn(
              'flex items-center gap-1 text-xs',
              isOverdue ? 'text-red-600' : 'text-muted-foreground'
            )}>
              <Calendar className="h-3 w-3" />
              <span>
                {formatDistanceToNow(new Date(task.dueDate), { addSuffix: true })}
              </span>
            </div>
          )}
        </div>

        {/* Metadata */}
        {showDetails && (
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-3">
              {task.comments && task.comments.length > 0 && (
                <div className="flex items-center gap-1">
                  <MessageSquare className="h-3 w-3" />
                  <span>{task.comments.length}</span>
                </div>
              )}
              
              {task.attachments && task.attachments.length > 0 && (
                <div className="flex items-center gap-1">
                  <Paperclip className="h-3 w-3" />
                  <span>{task.attachments.length}</span>
                </div>
              )}
              
              {task.subtasks && task.subtasks.length > 0 && (
                <div className="flex items-center gap-1">
                  <CheckCircle className="h-3 w-3" />
                  <span>
                    {task.subtasks.filter(st => st.status === 'DONE').length}/
                    {task.subtasks.length}
                  </span>
                </div>
              )}
            </div>

            {task.estimatedHours && (
              <div className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                <span>{task.estimatedHours}h</span>
              </div>
            )}
          </div>
        )}

        {/* Progress Bar for Subtasks */}
        {task.subtasks && task.subtasks.length > 0 && showDetails && (
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Subtasks</span>
              <span>
                {task.subtasks.filter(st => st.status === 'DONE').length}/
                {task.subtasks.length}
              </span>
            </div>
            <div className="w-full bg-muted rounded-full h-1">
              <div
                className="bg-primary h-1 rounded-full transition-all"
                style={{
                  width: `${(task.subtasks.filter(st => st.status === 'DONE').length / task.subtasks.length) * 100}%`
                }}
              />
            </div>
          </div>
        )}

        {/* Overdue Warning */}
        {isOverdue && (
          <div className="flex items-center gap-1 text-xs text-red-600 bg-red-50 px-2 py-1 rounded">
            <AlertCircle className="h-3 w-3" />
            <span>Overdue</span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
