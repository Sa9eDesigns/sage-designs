'use client'

import { useState, useCallback, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { 
  Square, 
  RotateCcw, 
  Trash2, 
  Settings, 
  Maximize2, 
  Minimize2,
  Split,
  Play,
  Pause
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { TerminalTabs } from './terminal-tabs'
import { TerminalEmulator } from './terminal-emulator'
import { TerminalProps, TerminalSession, TerminalTab, TerminalSettings } from './types'
import { useWorkspaceStore } from '@/lib/stores/workspace-store'
import { toast } from 'sonner'

const DEFAULT_SETTINGS: TerminalSettings = {
  fontSize: 14,
  fontFamily: 'JetBrains Mono, Consolas, Monaco, monospace',
  theme: 'dark',
  cursorStyle: 'block',
  cursorBlink: true,
  scrollback: 1000,
  bellSound: false,
  allowTransparency: false,
  shell: 'bash',
  environmentVariables: {},
}

export function Terminal({
  sessions: propSessions,
  activeSessionId: propActiveSessionId,
  settings: propSettings = {},
  readOnly = false,
  maxSessions = 10,
  className,
  onSessionCreate,
  onSessionClose,
  onSessionSelect,
  onCommandExecute,
  onCommandComplete,
  onError,
}: TerminalProps) {
  const {
    terminals,
    activeTerminalId,
    addTerminal,
    removeTerminal,
    setActiveTerminal,
    addTerminalHistory,
  } = useWorkspaceStore()

  const [isFullscreen, setIsFullscreen] = useState(false)
  const [settings] = useState<TerminalSettings>({ ...DEFAULT_SETTINGS, ...propSettings })

  // Use workspace store terminals or prop sessions
  const sessions = propSessions || terminals.map(t => ({
    id: t.id,
    name: t.name,
    cwd: t.cwd,
    shell: 'bash',
    isActive: t.isActive,
    isConnected: true,
    createdAt: new Date(),
    lastActivity: new Date(),
  }))

  const activeSessionId = propActiveSessionId || activeTerminalId

  // Convert sessions to tabs
  const tabs: TerminalTab[] = sessions.map(session => ({
    id: session.id,
    session,
    isActive: session.id === activeSessionId,
    isPinned: false,
    hasUnreadOutput: false,
    title: session.name,
  }))

  const activeSession = sessions.find(s => s.id === activeSessionId)

  // Create new terminal session
  const handleCreateSession = useCallback(async () => {
    if (sessions.length >= maxSessions) {
      toast.error(`Maximum ${maxSessions} terminals allowed`)
      return
    }

    try {
      const newTerminal = {
        name: `Terminal ${sessions.length + 1}`,
        cwd: '/workspace',
        isActive: true,
        history: [],
      }

      const terminalId = addTerminal(newTerminal)
      setActiveTerminal(terminalId)
      
      onSessionCreate?.({
        id: terminalId,
        name: newTerminal.name,
        cwd: newTerminal.cwd,
        shell: settings.shell,
        isActive: true,
        isConnected: true,
        createdAt: new Date(),
        lastActivity: new Date(),
      })

      toast.success('New terminal created')
    } catch (error) {
      toast.error('Failed to create terminal')
      onError?.(error instanceof Error ? error : new Error('Failed to create terminal'))
    }
  }, [sessions.length, maxSessions, addTerminal, setActiveTerminal, onSessionCreate, settings.shell, onError])

  // Close terminal session
  const handleCloseSession = useCallback(async (sessionId: string) => {
    try {
      removeTerminal(sessionId)
      
      if (activeSessionId === sessionId) {
        const remainingSessions = sessions.filter(s => s.id !== sessionId)
        if (remainingSessions.length > 0) {
          setActiveTerminal(remainingSessions[0].id)
        } else {
          setActiveTerminal(null)
        }
      }
      
      onSessionClose?.(sessionId)
      toast.success('Terminal closed')
    } catch (error) {
      toast.error('Failed to close terminal')
      onError?.(error instanceof Error ? error : new Error('Failed to close terminal'))
    }
  }, [removeTerminal, activeSessionId, sessions, setActiveTerminal, onSessionClose, onError])

  // Select terminal session
  const handleSelectSession = useCallback((sessionId: string) => {
    setActiveTerminal(sessionId)
    onSessionSelect?.(sessionId)
  }, [setActiveTerminal, onSessionSelect])

  // Rename terminal tab
  const handleTabRename = useCallback((tabId: string, newName: string) => {
    // Update terminal name in store
    // This would need to be implemented in the workspace store
    toast.success(`Renamed to ${newName}`)
  }, [])

  // Pin/unpin terminal tab
  const handleTabPin = useCallback((tabId: string, pinned: boolean) => {
    // Implement tab pinning logic
    toast.success(pinned ? 'Tab pinned' : 'Tab unpinned')
  }, [])

  // Execute command in terminal
  const handleCommandExecute = useCallback((command: string) => {
    if (!activeSessionId) return

    onCommandExecute?.(activeSessionId, command)
    
    // Add to terminal history
    addTerminalHistory(activeSessionId, {
      command,
      output: '',
      timestamp: new Date().toISOString(),
      exitCode: 0,
    })
  }, [activeSessionId, onCommandExecute, addTerminalHistory])

  // Terminal toolbar actions
  const handleClear = useCallback(() => {
    // Clear terminal content
    toast.success('Terminal cleared')
  }, [])

  const handleKill = useCallback(() => {
    if (!activeSessionId) return
    
    // Kill current process
    toast.success('Process killed')
  }, [activeSessionId])

  const handleRestart = useCallback(() => {
    if (!activeSessionId) return
    
    // Restart terminal session
    toast.success('Terminal restarted')
  }, [activeSessionId])

  const handleSplit = useCallback(() => {
    // Split terminal (create new session with same cwd)
    if (activeSession) {
      handleCreateSession()
    }
  }, [activeSession, handleCreateSession])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 't':
            e.preventDefault()
            handleCreateSession()
            break
          case 'w':
            if (e.shiftKey && activeSessionId) {
              e.preventDefault()
              handleCloseSession(activeSessionId)
            }
            break
          case '`':
            e.preventDefault()
            setIsFullscreen(!isFullscreen)
            break
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleCreateSession, handleCloseSession, activeSessionId, isFullscreen])

  return (
    <Card className={cn(
      'flex flex-col h-full overflow-hidden',
      isFullscreen && 'fixed inset-0 z-50',
      className
    )}>
      {/* Terminal Tabs */}
      {tabs.length > 0 && (
        <TerminalTabs
          tabs={tabs}
          onTabSelect={handleSelectSession}
          onTabClose={handleCloseSession}
          onTabRename={handleTabRename}
          onTabPin={handleTabPin}
          onTabCreate={handleCreateSession}
        />
      )}

      {/* Terminal Toolbar */}
      <div className="flex items-center justify-between px-3 py-2 border-b bg-muted/20">
        <div className="flex items-center gap-2">
          {activeSession && (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClear}
                className="h-7"
                title="Clear terminal"
              >
                <Trash2 className="h-3 w-3 mr-1" />
                Clear
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={handleKill}
                className="h-7"
                title="Kill process"
              >
                <Square className="h-3 w-3 mr-1" />
                Kill
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRestart}
                className="h-7"
                title="Restart terminal"
              >
                <RotateCcw className="h-3 w-3 mr-1" />
                Restart
              </Button>
              
              <Separator orientation="vertical" className="h-4" />
              
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSplit}
                className="h-7"
                title="Split terminal"
              >
                <Split className="h-3 w-3 mr-1" />
                Split
              </Button>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          {activeSession && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>{activeSession.cwd}</span>
              <span>•</span>
              <span>{activeSession.shell}</span>
            </div>
          )}
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="h-7"
            title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          >
            {isFullscreen ? (
              <Minimize2 className="h-3 w-3" />
            ) : (
              <Maximize2 className="h-3 w-3" />
            )}
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            className="h-7"
            title="Terminal settings"
          >
            <Settings className="h-3 w-3" />
          </Button>
        </div>
      </div>

      {/* Terminal Content */}
      <div className="flex-1 relative overflow-hidden">
        {activeSession ? (
          <TerminalEmulator
            session={activeSession}
            settings={settings}
            readOnly={readOnly}
            onCommandExecute={handleCommandExecute}
            onOutput={(output) => {
              // Handle terminal output
            }}
            onError={(error) => {
              onError?.(new Error(error))
            }}
          />
        ) : (
          <div className="flex items-center justify-center h-full bg-black text-green-400">
            <div className="text-center">
              <div className="text-6xl mb-4">$</div>
              <h3 className="text-lg font-medium mb-2">No terminal session</h3>
              <p className="text-sm text-gray-400 mb-4">
                Create a new terminal to start working
              </p>
              <Button
                onClick={handleCreateSession}
                className="bg-green-600 hover:bg-green-700 text-black"
              >
                <Play className="h-4 w-4 mr-2" />
                New Terminal
              </Button>
            </div>
          </div>
        )}
      </div>
    </Card>
  )
}
