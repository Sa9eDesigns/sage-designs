'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  ChevronRight, 
  Copy, 
  Download, 
  Search,
  X,
  ArrowUp,
  ArrowDown
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { TerminalEmulatorProps, TerminalCommand } from './types'
import { toast } from 'sonner'

interface TerminalLine {
  id: string
  type: 'command' | 'output' | 'error' | 'system'
  content: string
  timestamp: Date
  command?: TerminalCommand
}

export function TerminalEmulator({
  session,
  settings,
  readOnly = false,
  onCommandExecute,
  onOutput,
  onError,
  onResize,
}: TerminalEmulatorProps) {
  const [lines, setLines] = useState<TerminalLine[]>([])
  const [currentCommand, setCurrentCommand] = useState('')
  const [commandHistory, setCommandHistory] = useState<string[]>([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const [isExecuting, setIsExecuting] = useState(false)
  const [searchVisible, setSearchVisible] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedText, setSelectedText] = useState('')

  const terminalRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom when new lines are added
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [lines])

  // Focus input when terminal is clicked
  const handleTerminalClick = useCallback(() => {
    if (!readOnly) {
      inputRef.current?.focus()
    }
  }, [readOnly])

  // Handle command execution
  const executeCommand = useCallback(async (command: string) => {
    if (!command.trim() || isExecuting) return

    setIsExecuting(true)
    
    // Add command to history
    setCommandHistory(prev => [...prev, command])
    setHistoryIndex(-1)
    
    // Add command line
    const commandLine: TerminalLine = {
      id: `cmd-${Date.now()}`,
      type: 'command',
      content: command,
      timestamp: new Date(),
    }
    
    setLines(prev => [...prev, commandLine])
    setCurrentCommand('')

    try {
      // Execute command
      onCommandExecute?.(command)
      
      // Simulate command execution (replace with actual implementation)
      await new Promise(resolve => setTimeout(resolve, 100))
      
      // Mock output based on command
      let output = ''
      let exitCode = 0
      
      if (command.startsWith('ls')) {
        output = 'file1.txt\nfile2.js\nfolder1/\nfolder2/'
      } else if (command.startsWith('pwd')) {
        output = session.cwd
      } else if (command.startsWith('echo')) {
        output = command.substring(5)
      } else if (command.startsWith('cd')) {
        const path = command.substring(3).trim()
        output = path ? `Changed directory to ${path}` : ''
      } else if (command === 'clear') {
        setLines([])
        setIsExecuting(false)
        return
      } else if (command === 'exit') {
        output = 'Session ended'
        exitCode = 0
      } else {
        output = `Command not found: ${command}`
        exitCode = 1
      }
      
      // Add output lines
      if (output) {
        const outputLines = output.split('\n').map((line, index) => ({
          id: `out-${Date.now()}-${index}`,
          type: exitCode === 0 ? 'output' as const : 'error' as const,
          content: line,
          timestamp: new Date(),
        }))
        
        setLines(prev => [...prev, ...outputLines])
      }
      
      onOutput?.(output)
      
    } catch (error) {
      const errorLine: TerminalLine = {
        id: `err-${Date.now()}`,
        type: 'error',
        content: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date(),
      }
      
      setLines(prev => [...prev, errorLine])
      onError?.(error instanceof Error ? error.message : 'Unknown error')
    } finally {
      setIsExecuting(false)
    }
  }, [isExecuting, session.cwd, onCommandExecute, onOutput, onError])

  // Handle input key events
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'Enter':
        e.preventDefault()
        executeCommand(currentCommand)
        break
        
      case 'ArrowUp':
        e.preventDefault()
        if (commandHistory.length > 0) {
          const newIndex = historyIndex === -1 
            ? commandHistory.length - 1 
            : Math.max(0, historyIndex - 1)
          setHistoryIndex(newIndex)
          setCurrentCommand(commandHistory[newIndex])
        }
        break
        
      case 'ArrowDown':
        e.preventDefault()
        if (historyIndex >= 0) {
          const newIndex = historyIndex + 1
          if (newIndex >= commandHistory.length) {
            setHistoryIndex(-1)
            setCurrentCommand('')
          } else {
            setHistoryIndex(newIndex)
            setCurrentCommand(commandHistory[newIndex])
          }
        }
        break
        
      case 'Tab':
        e.preventDefault()
        // Implement tab completion
        break
        
      case 'c':
        if (e.ctrlKey) {
          e.preventDefault()
          // Interrupt current command
          if (isExecuting) {
            setIsExecuting(false)
            const interruptLine: TerminalLine = {
              id: `int-${Date.now()}`,
              type: 'system',
              content: '^C',
              timestamp: new Date(),
            }
            setLines(prev => [...prev, interruptLine])
          }
        }
        break
        
      case 'l':
        if (e.ctrlKey) {
          e.preventDefault()
          setLines([])
        }
        break
        
      case 'f':
        if (e.ctrlKey) {
          e.preventDefault()
          setSearchVisible(true)
        }
        break
    }
  }, [currentCommand, commandHistory, historyIndex, isExecuting, executeCommand])

  // Handle text selection
  const handleMouseUp = useCallback(() => {
    const selection = window.getSelection()
    if (selection && selection.toString()) {
      setSelectedText(selection.toString())
    } else {
      setSelectedText('')
    }
  }, [])

  // Copy selected text
  const copySelectedText = useCallback(() => {
    if (selectedText) {
      navigator.clipboard.writeText(selectedText)
      toast.success('Copied to clipboard')
    }
  }, [selectedText])

  // Export session
  const exportSession = useCallback(() => {
    const content = lines.map(line => {
      const timestamp = line.timestamp.toLocaleTimeString()
      const prefix = line.type === 'command' ? `[${timestamp}] $ ` : `[${timestamp}] `
      return prefix + line.content
    }).join('\n')
    
    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `terminal-${session.id}-${new Date().toISOString().split('T')[0]}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }, [lines, session.id])

  // Search functionality
  const searchInTerminal = useCallback((query: string) => {
    if (!query) return
    
    const terminalElement = terminalRef.current
    if (!terminalElement) return
    
    // Simple text search implementation
    const walker = document.createTreeWalker(
      terminalElement,
      NodeFilter.SHOW_TEXT,
      null
    )
    
    let node
    while (node = walker.nextNode()) {
      const text = node.textContent || ''
      if (text.toLowerCase().includes(query.toLowerCase())) {
        // Highlight found text
        const parent = node.parentElement
        if (parent) {
          parent.style.backgroundColor = 'yellow'
          parent.scrollIntoView({ behavior: 'smooth', block: 'center' })
          break
        }
      }
    }
  }, [])

  const getLineTypeColor = (type: TerminalLine['type']) => {
    switch (type) {
      case 'command': return 'text-blue-400'
      case 'error': return 'text-red-400'
      case 'system': return 'text-yellow-400'
      default: return 'text-green-400'
    }
  }

  const getPrompt = () => {
    const user = 'user'
    const host = 'localhost'
    const cwd = session.cwd.replace(/^\/home\/[^\/]+/, '~')
    return `${user}@${host}:${cwd}$`
  }

  return (
    <div className="flex flex-col h-full bg-black text-green-400 font-mono text-sm">
      {/* Search Bar */}
      {searchVisible && (
        <div className="flex items-center gap-2 p-2 bg-gray-800 border-b">
          <Search className="h-4 w-4" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                searchInTerminal(searchQuery)
              } else if (e.key === 'Escape') {
                setSearchVisible(false)
                setSearchQuery('')
              }
            }}
            placeholder="Search in terminal..."
            className="flex-1 h-7 bg-black border-gray-600 text-green-400"
            autoFocus
          />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => searchInTerminal(searchQuery)}
            className="h-7 text-green-400 hover:bg-gray-700"
          >
            <ArrowDown className="h-3 w-3" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSearchVisible(false)}
            className="h-7 text-green-400 hover:bg-gray-700"
          >
            <X className="h-3 w-3" />
          </Button>
        </div>
      )}

      {/* Terminal Content */}
      <ScrollArea className="flex-1" ref={scrollRef}>
        <div
          ref={terminalRef}
          className="p-4 min-h-full cursor-text"
          onClick={handleTerminalClick}
          onMouseUp={handleMouseUp}
          role="log"
          aria-label="Terminal output"
          aria-live="polite"
        >
          {/* Welcome message */}
          {lines.length === 0 && (
            <div className="text-gray-400 mb-4">
              <p>Welcome to SAGE Terminal</p>
              <p>Session: {session.name}</p>
              <p>Working directory: {session.cwd}</p>
              <p>Type 'help' for available commands</p>
            </div>
          )}

          {/* Terminal lines */}
          {lines.map((line) => (
            <div key={line.id} className="flex items-start gap-2 mb-1">
              <span className="text-xs text-gray-500 w-20 flex-shrink-0">
                {line.timestamp.toLocaleTimeString()}
              </span>
              
              {line.type === 'command' && (
                <span className="text-blue-400 flex-shrink-0">
                  {getPrompt()}
                </span>
              )}
              
              <span className={cn('flex-1 whitespace-pre-wrap', getLineTypeColor(line.type))}>
                {line.content}
              </span>
            </div>
          ))}

          {/* Current command input */}
          {!readOnly && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500 w-20 flex-shrink-0">
                {new Date().toLocaleTimeString()}
              </span>
              
              <span className="text-blue-400 flex-shrink-0">
                {getPrompt()}
              </span>
              
              <div className="flex-1 relative">
                <Input
                  ref={inputRef}
                  value={currentCommand}
                  onChange={(e) => setCurrentCommand(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={isExecuting}
                  className="bg-transparent border-none p-0 text-green-400 focus:ring-0 focus:outline-none"
                  placeholder={isExecuting ? 'Executing...' : ''}
                  autoFocus
                />
                
                {isExecuting && (
                  <div className="absolute right-0 top-1/2 transform -translate-y-1/2">
                    <div className="animate-spin w-3 h-3 border border-green-400 border-t-transparent rounded-full" />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Status Bar */}
      <div className="flex items-center justify-between px-4 py-1 bg-gray-800 border-t text-xs">
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="text-green-400 border-green-400">
            {session.shell}
          </Badge>
          
          <span className="text-gray-400">
            PID: {session.pid || 'N/A'}
          </span>
          
          <span className="text-gray-400">
            Lines: {lines.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {selectedText && (
            <Button
              variant="ghost"
              size="sm"
              onClick={copySelectedText}
              className="h-6 text-green-400 hover:bg-gray-700"
            >
              <Copy className="h-3 w-3 mr-1" />
              Copy
            </Button>
          )}
          
          <Button
            variant="ghost"
            size="sm"
            onClick={exportSession}
            className="h-6 text-green-400 hover:bg-gray-700"
          >
            <Download className="h-3 w-3 mr-1" />
            Export
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSearchVisible(!searchVisible)}
            className="h-6 text-green-400 hover:bg-gray-700"
          >
            <Search className="h-3 w-3" />
          </Button>
        </div>
      </div>
    </div>
  )
}
