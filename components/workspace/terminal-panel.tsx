'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Terminal, 
  Plus, 
  X, 
  Play,
  Square,
  MoreHorizontal
} from 'lucide-react'

// Mock terminal data
const mockTerminals = [
  {
    id: 'terminal_1',
    name: 'Main Terminal',
    cwd: '/workspace',
    isActive: true,
    history: [
      {
        command: 'npm install',
        output: 'added 1234 packages in 45s',
        timestamp: '2024-01-13T10:30:00Z',
        exitCode: 0,
      },
      {
        command: 'npm run dev',
        output: 'Local: http://localhost:3000\nReady in 2.3s',
        timestamp: '2024-01-13T10:31:00Z',
        exitCode: 0,
      },
    ],
  },
  {
    id: 'terminal_2',
    name: 'Build Terminal',
    cwd: '/workspace',
    isActive: false,
    history: [
      {
        command: 'npm run build',
        output: 'Build completed successfully\nOutput: .next/',
        timestamp: '2024-01-13T09:15:00Z',
        exitCode: 0,
      },
    ],
  },
]

export function TerminalPanel() {
  const [activeTerminalId, setActiveTerminalId] = useState('terminal_1')
  const [terminals] = useState(mockTerminals)

  const activeTerminal = terminals.find(t => t.id === activeTerminalId)

  return (
    <div className="space-y-2 rounded-none">
      {/* Terminal Tabs */}
      <div className="flex items-center gap-1">
        <div className="flex-1 flex gap-1 overflow-x-auto">
          {terminals.map((terminal) => (
            <Button
              key={terminal.id}
              variant={activeTerminalId === terminal.id ? 'default' : 'ghost'}
              size="sm"
              className="h-7 px-2 text-xs flex-shrink-0"
              onClick={() => setActiveTerminalId(terminal.id)}
            >
              <Terminal className="h-3 w-3 mr-1" />
              {terminal.name}
              <Button
                variant="ghost"
                size="sm"
                className="h-4 w-4 p-0 ml-1 hover:bg-destructive hover:text-destructive-foreground"
                onClick={(e) => {
                  e.stopPropagation()
                  // Handle terminal close
                }}
              >
                <X className="h-2 w-2" />
              </Button>
            </Button>
          ))}
        </div>
        <Button variant="ghost" size="sm" className="h-7 w-7 p-0 flex-shrink-0">
          <Plus className="h-3 w-3" />
        </Button>
      </div>

      {/* Terminal Content */}
      {activeTerminal && (
        <Card className="p-0 bg-black text-green-400 font-mono text-xs overflow-hidden">
          {/* Terminal Header */}
          <div className="flex items-center justify-between px-3 py-2 bg-gray-800 text-white">
            <div className="flex items-center gap-2">
              <Terminal className="h-4 w-4" />
              <span>{activeTerminal.name}</span>
              <Badge variant="outline" className="text-xs">
                {activeTerminal.cwd}
              </Badge>
            </div>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-white hover:bg-gray-700">
                <Play className="h-3 w-3" />
              </Button>
              <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-white hover:bg-gray-700">
                <Square className="h-3 w-3" />
              </Button>
              <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-white hover:bg-gray-700">
                <MoreHorizontal className="h-3 w-3" />
              </Button>
            </div>
          </div>

          {/* Terminal Output */}
          <ScrollArea className="h-[300px]">
            <div className="p-3 space-y-2">
              {activeTerminal.history.map((entry, index) => (
                <div key={index} className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-blue-400">$</span>
                    <span className="text-white">{entry.command}</span>
                    <Badge 
                      variant="outline" 
                      className={`text-xs ml-auto ${
                        entry.exitCode === 0 
                          ? 'border-green-500 text-green-400' 
                          : 'border-red-500 text-red-400'
                      }`}
                    >
                      {entry.exitCode}
                    </Badge>
                  </div>
                  {entry.output && (
                    <pre className="text-gray-300 whitespace-pre-wrap pl-4">
                      {entry.output}
                    </pre>
                  )}
                  <div className="text-gray-500 text-xs pl-4">
                    {new Date(entry.timestamp).toLocaleTimeString()}
                  </div>
                </div>
              ))}
              
              {/* Current prompt */}
              <div className="flex items-center gap-2">
                <span className="text-blue-400">$</span>
                <span className="text-white animate-pulse">_</span>
              </div>
            </div>
          </ScrollArea>
        </Card>
      )}

      {/* Quick Commands */}
      <div className="grid grid-cols-2 gap-1">
        <Button variant="outline" size="sm" className="h-7 text-xs">
          npm install
        </Button>
        <Button variant="outline" size="sm" className="h-7 text-xs">
          npm run dev
        </Button>
        <Button variant="outline" size="sm" className="h-7 text-xs">
          git status
        </Button>
        <Button variant="outline" size="sm" className="h-7 text-xs">
          npm run build
        </Button>
      </div>
    </div>
  )
}
