'use client'

import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  Code, 
  Terminal, 
  FileText,
  Loader2
} from 'lucide-react'

interface ToolExecutionDisplayProps {
  toolName: string
  status: 'pending' | 'running' | 'completed' | 'failed'
  progress?: number
  result?: any
  error?: string
}

export function ToolExecutionDisplay({
  toolName,
  status,
  progress,
  result,
  error
}: ToolExecutionDisplayProps) {
  const getStatusIcon = () => {
    switch (status) {
      case 'completed':
        return CheckCircle
      case 'failed':
        return AlertCircle
      case 'running':
        return Loader2
      default:
        return Clock
    }
  }

  const getStatusColor = () => {
    switch (status) {
      case 'completed':
        return 'text-green-500'
      case 'failed':
        return 'text-red-500'
      case 'running':
        return 'text-blue-500'
      default:
        return 'text-muted-foreground'
    }
  }

  const getToolIcon = () => {
    switch (toolName) {
      case 'codeGeneration':
        return Code
      case 'terminal':
        return Terminal
      case 'fileSystem':
        return FileText
      default:
        return FileText
    }
  }

  const StatusIcon = getStatusIcon()
  const ToolIcon = getToolIcon()

  return (
    <Card className="p-3 border-l-4 border-l-blue-500">
      <div className="flex items-center gap-3">
        <ToolIcon className="h-5 w-5 text-blue-500" />
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-medium text-sm">{toolName}</span>
            <Badge variant="outline" className="text-xs">
              {status}
            </Badge>
          </div>
          
          {progress !== undefined && status === 'running' && (
            <div className="space-y-1">
              <Progress value={progress} className="h-1" />
              <div className="text-xs text-muted-foreground">
                {progress}% complete
              </div>
            </div>
          )}
          
          {error && (
            <p className="text-sm text-red-600 mt-1">{error}</p>
          )}
        </div>
        
        <StatusIcon 
          className={`h-4 w-4 ${getStatusColor()} ${
            status === 'running' ? 'animate-spin' : ''
          }`} 
        />
      </div>
    </Card>
  )
}
