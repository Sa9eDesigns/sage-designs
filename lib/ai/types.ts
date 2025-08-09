import { UIMessage } from 'ai'

// Custom message types for our AI assistant
export type SAGEUIMessage = UIMessage<
  // Metadata type
  {
    model?: string
    tokenUsage?: {
      input: number
      output: number
      total: number
    }
    timestamp?: number
    workspaceId?: string
    taskId?: string
  },
  // Data parts type
  {
    // Task management data
    task: {
      id: string
      title: string
      status: 'todo' | 'in_progress' | 'review' | 'done' | 'cancelled'
      priority: 'low' | 'medium' | 'high' | 'urgent'
      progress?: number
      assignee?: string
      dueDate?: string
    }
    
    // Code generation data
    code: {
      language: string
      filename?: string
      content: string
      diff?: string
      explanation?: string
    }
    
    // File system operations
    file: {
      operation: 'create' | 'update' | 'delete' | 'read'
      path: string
      content?: string
      success: boolean
      error?: string
    }
    
    // Terminal operations
    terminal: {
      command: string
      output: string
      exitCode: number
      workingDirectory: string
    }
    
    // Knowledge base operations
    knowledge: {
      operation: 'search' | 'add' | 'update' | 'delete'
      query?: string
      results?: Array<{
        id: string
        title: string
        content: string
        relevance: number
        source: string
      }>
      document?: {
        id: string
        title: string
        type: string
        size: number
      }
    }
    
    // Progress indicators
    progress: {
      id: string
      title: string
      current: number
      total: number
      status: 'running' | 'completed' | 'error'
      message?: string
    }
    
    // Notifications
    notification: {
      type: 'info' | 'success' | 'warning' | 'error'
      title: string
      message: string
      action?: {
        label: string
        url: string
      }
    }
    
    // Workspace data
    workspace: {
      id: string
      name: string
      files: Array<{
        path: string
        type: 'file' | 'directory'
        size?: number
        modified?: string
      }>
    }
    
    // Analysis results
    analysis: {
      type: 'code_review' | 'performance' | 'security' | 'quality'
      summary: string
      issues: Array<{
        severity: 'low' | 'medium' | 'high' | 'critical'
        message: string
        file?: string
        line?: number
        suggestion?: string
      }>
      metrics?: Record<string, number>
    }
  }
>

// Tool execution context
export interface ToolExecutionContext {
  userId: string
  workspaceId?: string
  sessionId: string
  permissions: string[]
  metadata?: Record<string, any>
}

// Agent configuration
export interface AgentConfig {
  model: string
  temperature: number
  maxTokens: number
  stopSequences?: string[]
  tools: string[]
  systemPrompt?: string
  context?: Record<string, any>
}

// Agentic workflow types
export interface WorkflowStep {
  id: string
  name: string
  type: 'llm' | 'tool' | 'condition' | 'parallel'
  config: Record<string, any>
  dependencies?: string[]
}

export interface WorkflowExecution {
  id: string
  workflowId: string
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled'
  steps: Array<{
    stepId: string
    status: 'pending' | 'running' | 'completed' | 'failed' | 'skipped'
    startTime?: Date
    endTime?: Date
    result?: any
    error?: string
  }>
  startTime: Date
  endTime?: Date
  metadata?: Record<string, any>
}

// Stream data types
export interface StreamData {
  type: string
  id?: string
  data: any
  transient?: boolean
  timestamp: number
}

// Error types
export interface AIError {
  code: string
  message: string
  details?: Record<string, any>
  retryable: boolean
}

// Model selection criteria
export interface ModelSelectionCriteria {
  taskType: 'chat' | 'code' | 'analysis' | 'reasoning'
  complexity: 'low' | 'medium' | 'high'
  multimodal?: boolean
  contextSize?: 'small' | 'medium' | 'large'
  speed?: 'fast' | 'balanced' | 'quality'
}
