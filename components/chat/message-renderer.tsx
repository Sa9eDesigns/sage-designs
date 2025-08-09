'use client'

import { useState } from 'react'
import { SAGEUIMessage } from '@/lib/ai/types'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Progress } from '@/components/ui/progress'
import { 
  User, 
  Bot, 
  Copy, 
  Check, 
  Code, 
  FileText, 
  Terminal, 
  CheckCircle, 
  AlertTriangle,
  Info,
  ExternalLink,
  Download,
  Play
} from 'lucide-react'
import { cn } from '@/lib/utils'
import ReactMarkdown from 'react-markdown'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'

interface MessageRendererProps {
  message: SAGEUIMessage
  isStreaming?: boolean
}

export function MessageRenderer({ message, isStreaming }: MessageRendererProps) {
  const [copiedParts, setCopiedParts] = useState<Set<number>>(new Set())

  const isUser = message.role === 'user'
  const isAssistant = message.role === 'assistant'

  const copyToClipboard = async (text: string, partIndex: number) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedParts(prev => new Set(prev).add(partIndex))
      setTimeout(() => {
        setCopiedParts(prev => {
          const newSet = new Set(prev)
          newSet.delete(partIndex)
          return newSet
        })
      }, 2000)
    } catch (error) {
      console.error('Failed to copy:', error)
    }
  }

  return (
    <div className={cn(
      'flex gap-3 group',
      isUser ? 'justify-end' : 'justify-start'
    )}>
      {/* Avatar */}
      {!isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
          <Bot className="h-4 w-4 text-primary" />
        </div>
      )}

      {/* Message Content */}
      <div className={cn(
        'max-w-[80%] space-y-2',
        isUser && 'order-first'
      )}>
        {/* Message Parts */}
        {message.parts.map((part, partIndex) => {
          switch (part.type) {
            case 'text':
              return (
                <Card
                  key={partIndex}
                  className={cn(
                    'p-3 relative group/message',
                    isUser 
                      ? 'bg-primary text-primary-foreground ml-auto' 
                      : 'bg-muted',
                    isStreaming && partIndex === message.parts.length - 1 && 'animate-pulse'
                  )}
                >
                  <div className="prose prose-sm max-w-none dark:prose-invert">
                    <ReactMarkdown
                      components={{
                        code({ node, inline, className, children, ...props }) {
                          const match = /language-(\w+)/.exec(className || '')
                          const language = match ? match[1] : ''
                          
                          if (!inline && language) {
                            return (
                              <div className="relative">
                                <div className="flex items-center justify-between bg-muted px-3 py-2 rounded-t-md">
                                  <span className="text-xs font-medium">{language}</span>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-6 w-6 p-0"
                                    onClick={() => copyToClipboard(String(children), partIndex)}
                                  >
                                    {copiedParts.has(partIndex) ? (
                                      <Check className="h-3 w-3" />
                                    ) : (
                                      <Copy className="h-3 w-3" />
                                    )}
                                  </Button>
                                </div>
                                <SyntaxHighlighter
                                  style={oneDark}
                                  language={language}
                                  PreTag="div"
                                  className="!mt-0 !rounded-t-none"
                                  {...props}
                                >
                                  {String(children).replace(/\n$/, '')}
                                </SyntaxHighlighter>
                              </div>
                            )
                          }
                          
                          return (
                            <code className="bg-muted px-1 py-0.5 rounded text-sm" {...props}>
                              {children}
                            </code>
                          )
                        },
                      }}
                    >
                      {part.text}
                    </ReactMarkdown>
                  </div>
                  
                  {/* Copy button for text */}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute top-2 right-2 h-6 w-6 p-0 opacity-0 group-hover/message:opacity-100 transition-opacity"
                    onClick={() => copyToClipboard(part.text, partIndex)}
                  >
                    {copiedParts.has(partIndex) ? (
                      <Check className="h-3 w-3" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </Button>
                </Card>
              )

            case 'task':
              return (
                <Card key={partIndex} className="p-4 border-l-4 border-l-blue-500">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-blue-500 mt-0.5" />
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium">{part.title}</h4>
                        <Badge variant={
                          part.status === 'done' ? 'default' :
                          part.status === 'in_progress' ? 'secondary' :
                          part.status === 'cancelled' ? 'destructive' :
                          'outline'
                        }>
                          {part.status.replace('_', ' ')}
                        </Badge>
                        <Badge variant="outline" className={
                          part.priority === 'urgent' ? 'border-red-500 text-red-600' :
                          part.priority === 'high' ? 'border-orange-500 text-orange-600' :
                          part.priority === 'medium' ? 'border-yellow-500 text-yellow-600' :
                          'border-green-500 text-green-600'
                        }>
                          {part.priority}
                        </Badge>
                      </div>
                      {part.progress !== undefined && (
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs text-muted-foreground">
                            <span>Progress</span>
                            <span>{part.progress}%</span>
                          </div>
                          <Progress value={part.progress} className="h-1" />
                        </div>
                      )}
                      {part.dueDate && (
                        <p className="text-xs text-muted-foreground">
                          Due: {new Date(part.dueDate).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>
                </Card>
              )

            case 'code':
              return (
                <Card key={partIndex} className="p-0 overflow-hidden">
                  <div className="flex items-center justify-between bg-muted px-4 py-2">
                    <div className="flex items-center gap-2">
                      <Code className="h-4 w-4" />
                      <span className="font-medium">{part.filename || 'Code'}</span>
                      <Badge variant="outline">{part.language}</Badge>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0"
                        onClick={() => copyToClipboard(part.content, partIndex)}
                      >
                        {copiedParts.has(partIndex) ? (
                          <Check className="h-3 w-3" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                      </Button>
                      {part.filename && (
                        <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                          <Download className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                  <SyntaxHighlighter
                    style={oneDark}
                    language={part.language}
                    PreTag="div"
                    className="!m-0"
                  >
                    {part.content}
                  </SyntaxHighlighter>
                  {part.explanation && (
                    <div className="p-3 border-t bg-muted/50">
                      <p className="text-sm text-muted-foreground">{part.explanation}</p>
                    </div>
                  )}
                </Card>
              )

            case 'file':
              return (
                <Card key={partIndex} className={cn(
                  'p-4 border-l-4',
                  part.success 
                    ? 'border-l-green-500' 
                    : 'border-l-red-500'
                )}>
                  <div className="flex items-start gap-3">
                    <FileText className={cn(
                      'h-5 w-5 mt-0.5',
                      part.success ? 'text-green-500' : 'text-red-500'
                    )} />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium">{part.operation}</span>
                        <code className="text-sm bg-muted px-1 py-0.5 rounded">{part.path}</code>
                      </div>
                      {part.error && (
                        <p className="text-sm text-red-600">{part.error}</p>
                      )}
                    </div>
                  </div>
                </Card>
              )

            case 'terminal':
              return (
                <Card key={partIndex} className="p-0 overflow-hidden bg-black">
                  <div className="flex items-center gap-2 px-3 py-2 bg-gray-800 text-white">
                    <Terminal className="h-4 w-4" />
                    <span className="font-mono text-sm">{part.workingDirectory}</span>
                    <Badge variant="outline" className="ml-auto">
                      Exit: {part.exitCode}
                    </Badge>
                  </div>
                  <div className="p-3 font-mono text-sm">
                    <div className="text-green-400 mb-2">$ {part.command}</div>
                    <pre className="text-gray-300 whitespace-pre-wrap">{part.output}</pre>
                  </div>
                </Card>
              )

            case 'notification':
              return (
                <Card key={partIndex} className={cn(
                  'p-4 border-l-4',
                  part.type === 'success' && 'border-l-green-500',
                  part.type === 'warning' && 'border-l-yellow-500',
                  part.type === 'error' && 'border-l-red-500',
                  part.type === 'info' && 'border-l-blue-500'
                )}>
                  <div className="flex items-start gap-3">
                    {part.type === 'success' && <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />}
                    {part.type === 'warning' && <AlertTriangle className="h-5 w-5 text-yellow-500 mt-0.5" />}
                    {part.type === 'error' && <AlertTriangle className="h-5 w-5 text-red-500 mt-0.5" />}
                    {part.type === 'info' && <Info className="h-5 w-5 text-blue-500 mt-0.5" />}
                    <div className="flex-1">
                      <h4 className="font-medium mb-1">{part.title}</h4>
                      <p className="text-sm text-muted-foreground">{part.message}</p>
                      {part.action && (
                        <Button variant="link" className="p-0 h-auto mt-2" asChild>
                          <a href={part.action.url} target="_blank" rel="noopener noreferrer">
                            {part.action.label}
                            <ExternalLink className="h-3 w-3 ml-1" />
                          </a>
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              )

            default:
              return (
                <Card key={partIndex} className="p-3">
                  <p className="text-sm text-muted-foreground">
                    Unsupported message part type: {(part as any).type}
                  </p>
                </Card>
              )
          }
        })}

        {/* Message Metadata */}
        {message.metadata && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            {message.metadata.model && (
              <Badge variant="outline" className="text-xs">
                {message.metadata.model}
              </Badge>
            )}
            {message.metadata.timestamp && (
              <span>
                {new Date(message.metadata.timestamp).toLocaleTimeString()}
              </span>
            )}
            {message.metadata.tokenUsage && (
              <span>
                {message.metadata.tokenUsage.total} tokens
              </span>
            )}
          </div>
        )}
      </div>

      {/* User Avatar */}
      {isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary flex items-center justify-center">
          <User className="h-4 w-4 text-primary-foreground" />
        </div>
      )}
    </div>
  )
}
