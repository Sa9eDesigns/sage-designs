'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { 
  Wrench,
  CheckCircle,
  AlertCircle,
  Clock,
  Play,
  Loader2,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  Eye,
  Code,
  FileText,
  Terminal,
  Database,
  Globe,
  Zap,
  Settings
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

export interface ToolCall {
  id: string
  name: string
  args: any
  result?: any
  status: 'pending' | 'running' | 'completed' | 'failed'
  startTime?: Date
  endTime?: Date
  error?: string
  metadata?: any
}

interface ToolExecutionDisplayProps {
  toolCalls: ToolCall[]
  onRetry?: (toolCallId: string) => void
  onCancel?: (toolCallId: string) => void
  className?: string
  realTime?: boolean
}

const toolIcons: Record<string, any> = {
  readFile: FileText,
  writeFile: FileText,
  listFiles: FileText,
  analyzeCode: Code,
  createReactComponent: Code,
  getWorkspaceInfo: Settings,
  executeCommand: Terminal,
  searchFiles: Globe,
  optimizeCode: Zap,
  default: Wrench
}

const statusConfig = {
  pending: {
    icon: Clock,
    color: 'text-yellow-500',
    bgColor: 'bg-yellow-50 border-yellow-200',
    label: 'Pending'
  },
  running: {
    icon: Loader2,
    color: 'text-blue-500',
    bgColor: 'bg-blue-50 border-blue-200',
    label: 'Running'
  },
  completed: {
    icon: CheckCircle,
    color: 'text-green-500',
    bgColor: 'bg-green-50 border-green-200',
    label: 'Completed'
  },
  failed: {
    icon: AlertCircle,
    color: 'text-red-500',
    bgColor: 'bg-red-50 border-red-200',
    label: 'Failed'
  }
}

export function ToolExecutionDisplay({ 
  toolCalls, 
  onRetry, 
  onCancel, 
  className, 
  realTime = true 
}: ToolExecutionDisplayProps) {
  const [expandedTools, setExpandedTools] = useState<Set<string>>(new Set())
  const [animatingTools, setAnimatingTools] = useState<Set<string>>(new Set())

  // Auto-expand running tools in real-time mode
  useEffect(() => {
    if (realTime) {
      const runningTools = toolCalls
        .filter(tool => tool.status === 'running')
        .map(tool => tool.id)
      
      setExpandedTools(prev => new Set([...prev, ...runningTools]))
      
      // Add animation for new running tools
      const newRunningTools = runningTools.filter(id => !animatingTools.has(id))
      if (newRunningTools.length > 0) {
        setAnimatingTools(prev => new Set([...prev, ...newRunningTools]))
        
        // Remove animation after a delay
        setTimeout(() => {
          setAnimatingTools(prev => {
            const newSet = new Set(prev)
            newRunningTools.forEach(id => newSet.delete(id))
            return newSet
          })
        }, 1000)
      }
    }
  }, [toolCalls, realTime, animatingTools])

  const toggleExpanded = (toolId: string) => {
    setExpandedTools(prev => {
      const newSet = new Set(prev)
      if (newSet.has(toolId)) {
        newSet.delete(toolId)
      } else {
        newSet.add(toolId)
      }
      return newSet
    })
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast.success('Copied to clipboard')
  }

  const formatToolName = (name: string) => {
    return name
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase())
      .trim()
  }

  const formatDuration = (startTime?: Date, endTime?: Date) => {
    if (!startTime) return null
    const end = endTime || new Date()
    const duration = end.getTime() - startTime.getTime()
    
    if (duration < 1000) return `${duration}ms`
    if (duration < 60000) return `${(duration / 1000).toFixed(1)}s`
    return `${(duration / 60000).toFixed(1)}m`
  }

  const getActiveToolsCount = () => {
    return toolCalls.filter(tool => tool.status === 'running').length
  }

  if (toolCalls.length === 0) {
    return (
      <div className={cn("text-center py-8 text-muted-foreground", className)}>
        <Wrench className="h-8 w-8 mx-auto mb-2 opacity-50" />
        <p className="text-sm">No tool executions yet</p>
        <p className="text-xs mt-1">Tool calls will appear here when the AI uses them</p>
      </div>
    )
  }

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">Tool Executions</h3>
        <div className="flex items-center gap-2">
          {getActiveToolsCount() > 0 && (
            <Badge className="text-xs bg-blue-500 animate-pulse">
              {getActiveToolsCount()} active
            </Badge>
          )}
          <Badge variant="secondary" className="text-xs">
            {toolCalls.length} total
          </Badge>
        </div>
      </div>

      <ScrollArea className="max-h-[500px]">
        <div className="space-y-2">
          {toolCalls.map((toolCall) => (
            <ToolCallCard
              key={toolCall.id}
              toolCall={toolCall}
              isExpanded={expandedTools.has(toolCall.id)}
              isAnimating={animatingTools.has(toolCall.id)}
              onToggleExpanded={() => toggleExpanded(toolCall.id)}
              onRetry={onRetry}
              onCancel={onCancel}
              onCopy={copyToClipboard}
            />
          ))}
        </div>
      </ScrollArea>
    </div>
  )
}

interface ToolCallCardProps {
  toolCall: ToolCall
  isExpanded: boolean
  isAnimating: boolean
  onToggleExpanded: () => void
  onRetry?: (toolCallId: string) => void
  onCancel?: (toolCallId: string) => void
  onCopy: (text: string) => void
}

function ToolCallCard({
  toolCall,
  isExpanded,
  isAnimating,
  onToggleExpanded,
  onRetry,
  onCancel,
  onCopy
}: ToolCallCardProps) {
  const config = statusConfig[toolCall.status]
  const StatusIcon = config.icon
  const ToolIcon = toolIcons[toolCall.name] || toolIcons.default
  const duration = formatDuration(toolCall.startTime, toolCall.endTime)

  return (
    <Card className={cn(
      "transition-all duration-300",
      config.bgColor,
      isAnimating && "scale-105 shadow-lg",
      toolCall.status === 'running' && "animate-pulse"
    )}>
      <Collapsible open={isExpanded} onOpenChange={onToggleExpanded}>
        <CollapsibleTrigger asChild>
          <CardHeader className="pb-3 cursor-pointer hover:bg-muted/20 transition-colors">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <ToolIcon className="h-4 w-4 text-muted-foreground" />
                  <StatusIcon className={cn(
                    "h-4 w-4",
                    config.color,
                    toolCall.status === 'running' && "animate-spin"
                  )} />
                </div>
                <div>
                  <CardTitle className="text-sm">
                    {formatToolName(toolCall.name)}
                  </CardTitle>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="secondary" className="text-xs">
                      {config.label}
                    </Badge>
                    {duration && (
                      <span className="text-xs text-muted-foreground">
                        {duration}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                {toolCall.status === 'running' && (
                  <div className="w-16">
                    <Progress value={undefined} className="h-1" />
                  </div>
                )}
                {isExpanded ? (
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                )}
              </div>
            </div>
          </CardHeader>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <CardContent className="pt-0">
            <div className="space-y-3">
              {/* Tool Arguments */}
              {toolCall.args && Object.keys(toolCall.args).length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-xs font-medium text-muted-foreground">
                      Parameters
                    </h4>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onCopy(JSON.stringify(toolCall.args, null, 2))}
                      className="h-6 w-6 p-0"
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-3">
                    <pre className="text-xs font-mono whitespace-pre-wrap">
                      {JSON.stringify(toolCall.args, null, 2)}
                    </pre>
                  </div>
                </div>
              )}

              {/* Tool Result */}
              {toolCall.result && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-xs font-medium text-muted-foreground">
                      Result
                    </h4>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onCopy(
                          typeof toolCall.result === 'string' 
                            ? toolCall.result 
                            : JSON.stringify(toolCall.result, null, 2)
                        )}
                        className="h-6 w-6 p-0"
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                    <pre className="text-xs whitespace-pre-wrap">
                      {typeof toolCall.result === 'string' 
                        ? toolCall.result 
                        : JSON.stringify(toolCall.result, null, 2)
                      }
                    </pre>
                  </div>
                </div>
              )}

              {/* Error */}
              {toolCall.error && (
                <div>
                  <h4 className="text-xs font-medium text-muted-foreground mb-2">
                    Error
                  </h4>
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                    <pre className="text-xs text-red-700 whitespace-pre-wrap">
                      {toolCall.error}
                    </pre>
                  </div>
                </div>
              )}

              {/* Metadata */}
              {toolCall.metadata && (
                <div>
                  <h4 className="text-xs font-medium text-muted-foreground mb-2">
                    Metadata
                  </h4>
                  <div className="bg-muted/50 rounded-lg p-3">
                    <pre className="text-xs font-mono whitespace-pre-wrap">
                      {JSON.stringify(toolCall.metadata, null, 2)}
                    </pre>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center gap-2 pt-2 border-t border-border/50">
                {toolCall.status === 'failed' && onRetry && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onRetry(toolCall.id)}
                    className="h-7 text-xs"
                  >
                    <Play className="h-3 w-3 mr-1" />
                    Retry
                  </Button>
                )}
                
                {toolCall.status === 'running' && onCancel && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onCancel(toolCall.id)}
                    className="h-7 text-xs"
                  >
                    <AlertCircle className="h-3 w-3 mr-1" />
                    Cancel
                  </Button>
                )}

                <div className="flex-1" />
                
                {toolCall.startTime && (
                  <span className="text-xs text-muted-foreground">
                    {toolCall.startTime.toLocaleTimeString()}
                  </span>
                )}
              </div>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  )
}
