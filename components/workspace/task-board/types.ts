export interface Task {
  id: string
  title: string
  description?: string
  status: TaskStatus
  priority: TaskPriority
  assigneeId?: string
  assignee?: User
  labels: TaskLabel[]
  dueDate?: Date
  createdAt: Date
  updatedAt: Date
  completedAt?: Date
  estimatedHours?: number
  actualHours?: number
  parentTaskId?: string
  subtasks?: Task[]
  attachments?: TaskAttachment[]
  comments?: TaskComment[]
  dependencies?: string[]
  blockedBy?: string[]
  metadata?: Record<string, any>
}

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'TESTING' | 'DONE' | 'CANCELLED'

export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'

export interface TaskLabel {
  id: string
  name: string
  color: string
  description?: string
}

export interface User {
  id: string
  name: string
  email: string
  avatar?: string
  role?: string
}

export interface TaskAttachment {
  id: string
  name: string
  url: string
  type: string
  size: number
  uploadedAt: Date
  uploadedBy: string
}

export interface TaskComment {
  id: string
  content: string
  authorId: string
  author: User
  createdAt: Date
  updatedAt?: Date
  parentCommentId?: string
  mentions?: string[]
}

export interface TaskColumn {
  id: string
  title: string
  status: TaskStatus
  color?: string
  limit?: number
  order: number
  isCollapsed?: boolean
}

export interface TaskBoard {
  id: string
  name: string
  description?: string
  columns: TaskColumn[]
  tasks: Task[]
  members: User[]
  settings: TaskBoardSettings
  createdAt: Date
  updatedAt: Date
}

export interface TaskBoardSettings {
  allowedStatuses: TaskStatus[]
  defaultAssignee?: string
  autoAssignCreator: boolean
  enableTimeTracking: boolean
  enableSubtasks: boolean
  enableDependencies: boolean
  enableComments: boolean
  enableAttachments: boolean
  workingDays: number[]
  workingHours: { start: string; end: string }
  notifications: {
    onTaskCreated: boolean
    onTaskAssigned: boolean
    onTaskCompleted: boolean
    onTaskOverdue: boolean
    onCommentAdded: boolean
  }
}

export interface TaskBoardProps {
  board?: TaskBoard
  tasks?: Task[]
  columns?: TaskColumn[]
  users?: User[]
  labels?: TaskLabel[]
  readOnly?: boolean
  showFilters?: boolean
  showSearch?: boolean
  enableDragDrop?: boolean
  className?: string
  onTaskCreate?: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Task>
  onTaskUpdate?: (taskId: string, updates: Partial<Task>) => Promise<Task>
  onTaskDelete?: (taskId: string) => Promise<void>
  onTaskMove?: (taskId: string, newStatus: TaskStatus, newOrder?: number) => Promise<void>
  onTaskAssign?: (taskId: string, assigneeId: string) => Promise<void>
  onCommentAdd?: (taskId: string, comment: string) => Promise<TaskComment>
  onError?: (error: Error) => void
}

export interface TaskCardProps {
  task: Task
  users: User[]
  labels: TaskLabel[]
  readOnly?: boolean
  showDetails?: boolean
  onEdit?: (task: Task) => void
  onDelete?: (taskId: string) => void
  onAssign?: (taskId: string, assigneeId: string) => void
  onStatusChange?: (taskId: string, status: TaskStatus) => void
  onPriorityChange?: (taskId: string, priority: TaskPriority) => void
  className?: string
}

export interface TaskColumnProps {
  column: TaskColumn
  tasks: Task[]
  users: User[]
  labels: TaskLabel[]
  readOnly?: boolean
  enableDragDrop?: boolean
  onTaskCreate?: (status: TaskStatus) => void
  onTaskMove?: (taskId: string, newStatus: TaskStatus) => void
  onColumnUpdate?: (columnId: string, updates: Partial<TaskColumn>) => void
  className?: string
}

export interface TaskFiltersProps {
  filters: TaskFilters
  users: User[]
  labels: TaskLabel[]
  onFiltersChange: (filters: TaskFilters) => void
  onClear: () => void
  className?: string
}

export interface TaskFilters {
  search: string
  status: TaskStatus[]
  priority: TaskPriority[]
  assignee: string[]
  labels: string[]
  dueDate: {
    from?: Date
    to?: Date
  }
  createdDate: {
    from?: Date
    to?: Date
  }
  hasSubtasks?: boolean
  isOverdue?: boolean
}

export interface TaskModalProps {
  task?: Task
  isOpen: boolean
  mode: 'create' | 'edit' | 'view'
  users: User[]
  labels: TaskLabel[]
  onClose: () => void
  onSave: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'> | Task) => Promise<void>
  onDelete?: (taskId: string) => Promise<void>
}

export interface TaskTimelineProps {
  tasks: Task[]
  startDate: Date
  endDate: Date
  viewMode: 'day' | 'week' | 'month'
  onTaskMove?: (taskId: string, newStartDate: Date, newEndDate: Date) => void
  className?: string
}

export interface TaskAnalyticsProps {
  tasks: Task[]
  timeRange: { from: Date; to: Date }
  groupBy: 'status' | 'priority' | 'assignee' | 'label'
  className?: string
}

export interface TaskProvider {
  getTasks: (filters?: Partial<TaskFilters>) => Promise<Task[]>
  getTask: (taskId: string) => Promise<Task>
  createTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Task>
  updateTask: (taskId: string, updates: Partial<Task>) => Promise<Task>
  deleteTask: (taskId: string) => Promise<void>
  moveTask: (taskId: string, newStatus: TaskStatus, newOrder?: number) => Promise<void>
  assignTask: (taskId: string, assigneeId: string) => Promise<void>
  addComment: (taskId: string, comment: string) => Promise<TaskComment>
  addAttachment: (taskId: string, file: File) => Promise<TaskAttachment>
  getUsers: () => Promise<User[]>
  getLabels: () => Promise<TaskLabel[]>
  createLabel: (label: Omit<TaskLabel, 'id'>) => Promise<TaskLabel>
  updateLabel: (labelId: string, updates: Partial<TaskLabel>) => Promise<TaskLabel>
  deleteLabel: (labelId: string) => Promise<void>
}
