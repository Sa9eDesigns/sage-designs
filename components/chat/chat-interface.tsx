'use client'

import { useState, useRef, useEffect } from 'react'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'
import { useChatStore } from '@/lib/stores/chat-store'
import { useWorkspaceStore } from '@/lib/stores/workspace-store'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { 
  Send, 
  Square, 
  Loader2, 
  Brain, 
  Code, 
  FileText, 
  Terminal,
  CheckCircle,
  AlertCircle,
  Info
} from 'lucide-react'
import { MessageRenderer } from './message-renderer'
import { ToolExecutionDisplay } from './tool-execution-display'
import { cn } from '@/lib/utils'

interface ChatInterfaceProps {
  className?: string
}

export function ChatInterface({ className }: ChatInterfaceProps) {
  const [input, setInput] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  
  const { currentWorkspace } = useWorkspaceStore()
  const {
    currentChatId,
    getCurrentChat,
    addMessage,
    agentStatus,
    currentStep,
    executionProgress,
    startStreaming,
    stopStreaming,
    setAgentStatus,
    setCurrentStep,
    setExecutionProgress,
  } = useChatStore()

  const currentChat = getCurrentChat()

  // Initialize chat transport
  const { messages, sendMessage, status, stop, reload } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/chat',
      headers: () => ({
        'Content-Type': 'application/json',
      }),
      body: () => ({
        workspaceId: currentWorkspace?.id,
        options: {
          chatId: currentChatId,
          maxSteps: 10,
          temperature: 0.7,
          taskType: 'chat',
        },
      }),
    }),
    onError: (error) => {
      console.error('Chat error:', error)
      setAgentStatus('error')
      stopStreaming()
    },
    onFinish: () => {
      setAgentStatus('idle')
      stopStreaming()
      setCurrentStep(null)
      setExecutionProgress(null)
    },
  })

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Handle status changes
  useEffect(() => {
    if (status === 'streaming') {
      setAgentStatus('executing')
    } else if (status === 'ready') {
      setAgentStatus('idle')
    }
  }, [status, setAgentStatus])

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!input.trim() || status === 'streaming') return

    const userMessage = input.trim()
    setInput('')
    
    // Resize textarea back to original size
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }

    try {
      setAgentStatus('thinking')
      await sendMessage({
        text: userMessage,
      })
    } catch (error) {
      console.error('Failed to send message:', error)
      setAgentStatus('error')
    }
  }

  // Handle textarea auto-resize
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value)
    
    // Auto-resize textarea
    const textarea = e.target
    textarea.style.height = 'auto'
    textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`
  }

  // Handle keyboard shortcuts
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  // Stop generation
  const handleStop = () => {
    stop()
    setAgentStatus('idle')
    stopStreaming()
    setCurrentStep(null)
    setExecutionProgress(null)
  }

  return (
    <div className={cn('flex flex-col h-full', className)}>
      {/* Agent Status Bar */}
      {agentStatus !== 'idle' && (
        <Card className="mx-4 mt-4 p-3 border-l-4 border-l-blue-500">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {agentStatus === 'thinking' && (
                <>
                  <Brain className="h-4 w-4 text-blue-500 animate-pulse" />
                  <span className="text-sm font-medium">Thinking...</span>
                </>
              )}
              {agentStatus === 'executing' && (
                <>
                  <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />
                  <span className="text-sm font-medium">Executing</span>
                  {currentStep && (
                    <Badge variant="secondary" className="text-xs">
                      {currentStep}
                    </Badge>
                  )}
                </>
              )}
              {agentStatus === 'error' && (
                <>
                  <AlertCircle className="h-4 w-4 text-red-500" />
                  <span className="text-sm font-medium text-red-600">Error occurred</span>
                </>
              )}
            </div>
            
            {status === 'streaming' && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleStop}
                className="h-7"
              >
                <Square className="h-3 w-3 mr-1" />
                Stop
              </Button>
            )}
          </div>
          
          {/* Execution Progress */}
          {executionProgress && (
            <div className="mt-2 space-y-1">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{executionProgress.message}</span>
                <span>{executionProgress.current}/{executionProgress.total}</span>
              </div>
              <Progress 
                value={(executionProgress.current / executionProgress.total) * 100} 
                className="h-1"
              />
            </div>
          )}
        </Card>
      )}

      {/* Messages */}
      <ScrollArea className="flex-1 px-4">
        <div className="space-y-4 py-4">
          {messages.length === 0 ? (
            <div className="text-center py-12">
              <Brain className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Welcome to SAGE Designs</h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                I'm your AI assistant for code generation, task management, research, and more. 
                How can I help you today?
              </p>
            </div>
          ) : (
            messages.map((message) => (
              <MessageRenderer
                key={message.id}
                message={message}
                isStreaming={status === 'streaming' && message === messages[messages.length - 1]}
              />
            ))
          )}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Input Form */}
      <div className="border-t bg-background p-4">
        <form onSubmit={handleSubmit} className="space-y-2">
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Textarea
                ref={textareaRef}
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder="Ask me anything... (Shift+Enter for new line)"
                className="min-h-[44px] max-h-[200px] resize-none pr-12"
                disabled={status === 'streaming'}
              />
              <Button
                type="submit"
                size="sm"
                disabled={!input.trim() || status === 'streaming'}
                className="absolute right-2 bottom-2 h-8 w-8 p-0"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
          
          {/* Quick Actions */}
          <div className="flex gap-2 text-xs">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-6 px-2"
              onClick={() => setInput('Generate a React component for ')}
            >
              <Code className="h-3 w-3 mr-1" />
              Code
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-6 px-2"
              onClick={() => setInput('Create a task for ')}
            >
              <CheckCircle className="h-3 w-3 mr-1" />
              Task
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-6 px-2"
              onClick={() => setInput('Search the knowledge base for ')}
            >
              <FileText className="h-3 w-3 mr-1" />
              Research
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-6 px-2"
              onClick={() => setInput('Run the command: ')}
            >
              <Terminal className="h-3 w-3 mr-1" />
              Terminal
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
