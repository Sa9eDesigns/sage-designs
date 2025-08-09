'use client'

import { useRef, useEffect, useState } from 'react'
import { useChat } from '@ai-sdk/react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Send,
  Bot,
  User,
  Loader2,
  Square,
  Copy,
  AlertCircle,
  CheckCircle,
  Clock,
  Wrench
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

interface AIChatInterfaceProps {
  workspaceId: string
  onToolCall?: (toolCall: any) => void
  onToolResult?: (toolCall: any, result: any) => void
  className?: string
}

interface MessageProps {
  message: any
  isLast: boolean
}

const MessageComponent = ({ message, isLast }: MessageProps) => {
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast.success('Copied to clipboard')
  }

  const formatTimestamp = (timestamp: string | Date) => {
    const date = new Date(timestamp)
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div className={cn(
      "group relative mb-4",
      message.role === 'user' ? "ml-8" : "mr-8"
    )}>
      <div className={cn(
        "flex items-start gap-3 p-4 rounded-lg",
        message.role === 'user' 
          ? "bg-blue-500 text-white" 
          : "bg-muted"
      )}>
        <div className="flex-shrink-0">
          {message.role === 'user' ? (
            <User className="h-4 w-4 mt-0.5" />
          ) : (
            <Bot className="h-4 w-4 mt-0.5" />
          )}
        </div>
        
        <div className="flex-1 min-w-0">
          {/* Message content */}
          <div className="prose prose-sm max-w-none">
            {typeof message.content === 'string' ? (
              <p className="whitespace-pre-wrap break-words">{message.content}</p>
            ) : (
              <div>{message.content}</div>
            )}
          </div>

          {/* Tool calls */}
          {message.toolInvocations && message.toolInvocations.length > 0 && (
            <div className="mt-3 space-y-2">
              {message.toolInvocations.map((tool: any, index: number) => (
                <ToolCallDisplay key={index} toolCall={tool} />
              ))}
            </div>
          )}

          {/* Timestamp and actions */}
          <div className="flex items-center justify-between mt-2 pt-2 border-t border-border/20">
            <span className="text-xs opacity-70">
              {formatTimestamp(message.createdAt || new Date())}
            </span>
            
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => copyToClipboard(message.content)}
                className="h-6 w-6 p-0"
              >
                <Copy className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const ToolCallDisplay = ({ toolCall }: { toolCall: any }) => {
  const getStatusIcon = () => {
    switch (toolCall.state) {
      case 'call':
        return <Clock className="h-3 w-3 text-yellow-500" />
      case 'result':
        return <CheckCircle className="h-3 w-3 text-green-500" />
      case 'error':
        return <AlertCircle className="h-3 w-3 text-red-500" />
      default:
        return <Wrench className="h-3 w-3 text-blue-500" />
    }
  }

  const getStatusColor = () => {
    switch (toolCall.state) {
      case 'call':
        return 'bg-yellow-100 text-yellow-800'
      case 'result':
        return 'bg-green-100 text-green-800'
      case 'error':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-blue-100 text-blue-800'
    }
  }

  const formatToolName = (name: string) => {
    return name
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase())
      .trim()
  }

  return (
    <Card className="border-l-4 border-l-blue-500">
      <CardContent className="p-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            {getStatusIcon()}
            <span className="font-medium text-sm">
              {formatToolName(toolCall.toolName)}
            </span>
          </div>
          <Badge variant="secondary" className={cn("text-xs", getStatusColor())}>
            {toolCall.state}
          </Badge>
        </div>

        {/* Tool arguments */}
        {toolCall.args && Object.keys(toolCall.args).length > 0 && (
          <div className="mb-2">
            <div className="text-xs text-muted-foreground mb-1">Parameters:</div>
            <div className="bg-muted/50 rounded p-2 text-xs font-mono">
              {JSON.stringify(toolCall.args, null, 2)}
            </div>
          </div>
        )}

        {/* Tool result */}
        {toolCall.result && (
          <div>
            <div className="text-xs text-muted-foreground mb-1">Result:</div>
            <div className="bg-muted/50 rounded p-2 text-xs">
              {typeof toolCall.result === 'string' ? (
                <pre className="whitespace-pre-wrap">{toolCall.result}</pre>
              ) : (
                <pre className="whitespace-pre-wrap">
                  {JSON.stringify(toolCall.result, null, 2)}
                </pre>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export function AIChatInterface({ 
  workspaceId, 
  onToolCall, 
  onToolResult, 
  className 
}: AIChatInterfaceProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Local input state
  const [input, setInput] = useState('')

  // AI SDK useChat hook - using compatible configuration
  const {
    messages,
    isLoading,
    error,
    handleSubmit,
    stop,
    reload,
  } = useChat({
    api: '/api/assistant',
    body: {
      workspaceId,
    },
    onError: (error: Error) => {
      console.error('Chat error:', error)
      toast.error('Failed to send message. Please try again.')
    },
    onFinish: (message: any) => {
      console.log('Message finished:', message)
    },
    onToolCall: ({ toolCall }: any) => {
      console.log('Tool call:', toolCall)
      onToolCall?.(toolCall)
    },
    onToolResult: ({ toolCall, result }: any) => {
      console.log('Tool result:', toolCall, result)
      onToolResult?.(toolCall, result)
    },
  })


  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Handle form submission
  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input?.trim() || isLoading) return

    // Create a synthetic event with the input value
    const syntheticEvent = {
      ...e,
      target: { value: input }
    } as any

    handleSubmit(syntheticEvent)

    // Clear input and reset textarea height
    setInput('')
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  // Handle textarea auto-resize
  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value)

    // Auto-resize textarea
    const textarea = e.target
    textarea.style.height = 'auto'
    textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px'
  }

  return (
    <div className={cn("h-full flex flex-col", className)}>
      {/* Messages */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-1">
          {messages.length === 0 && (
            <div className="text-center py-8">
              <Bot className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Welcome to SAGE Assistant</h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                I'm here to help you with development tasks, code analysis, project management, and more. 
                What would you like to work on today?
              </p>
            </div>
          )}
          
          {messages.map((message, index) => (
            <MessageComponent 
              key={message.id} 
              message={message} 
              isLast={index === messages.length - 1}
            />
          ))}
          
          {isLoading && (
            <div className="flex items-center gap-2 text-muted-foreground p-4">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span className="text-sm">SAGE is thinking...</span>
            </div>
          )}
        </div>
        <div ref={messagesEndRef} />
      </ScrollArea>

      {/* Error display */}
      {error && (
        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-2 text-red-500 text-sm">
            <AlertCircle className="h-4 w-4" />
            <span>Error: {error.message}</span>
            <Button variant="ghost" size="sm" onClick={reload}>
              Retry
            </Button>
          </div>
        </div>
      )}

      {/* Input form */}
      <form onSubmit={onSubmit} className="p-4 border-t border-border">
        <div className="flex gap-2">
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={handleTextareaChange}
            placeholder="Ask me anything about your project..."
            className="flex-1 min-h-[40px] max-h-[120px] resize-none"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                onSubmit(e)
              }
            }}
            disabled={isLoading}
          />
          <div className="flex flex-col gap-1">
            <Button
              type="submit"
              disabled={!input?.trim() || isLoading}
              size="sm"
              className="h-10"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
            {isLoading && (
              <Button 
                type="button"
                variant="outline"
                size="sm"
                onClick={stop}
                className="h-8"
              >
                <Square className="h-3 w-3" />
              </Button>
            )}
          </div>
        </div>
      </form>
    </div>
  )
}
