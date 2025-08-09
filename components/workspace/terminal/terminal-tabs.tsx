'use client'

import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '@/components/ui/context-menu'
import { 
  X, 
  Plus, 
  Terminal, 
  Pin, 
  PinOff, 
  Edit, 
  Copy,
  Download,
  Trash2,
  Circle
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { TerminalTabsProps } from './types'

export function TerminalTabs({
  tabs,
  onTabSelect,
  onTabClose,
  onTabRename,
  onTabPin,
  onTabCreate,
  className,
}: TerminalTabsProps) {
  const [renamingTab, setRenamingTab] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  const handleRenameStart = (tabId: string, currentName: string) => {
    setRenamingTab(tabId)
    setRenameValue(currentName)
    setTimeout(() => {
      inputRef.current?.focus()
      inputRef.current?.select()
    }, 0)
  }

  const handleRenameComplete = () => {
    if (renamingTab && renameValue.trim()) {
      onTabRename(renamingTab, renameValue.trim())
    }
    setRenamingTab(null)
    setRenameValue('')
  }

  const handleRenameCancel = () => {
    setRenamingTab(null)
    setRenameValue('')
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleRenameComplete()
    } else if (e.key === 'Escape') {
      handleRenameCancel()
    }
  }

  const getSessionStatus = (session: any) => {
    if (!session.isConnected) return 'disconnected'
    if (session.isActive) return 'active'
    return 'idle'
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-500'
      case 'idle': return 'text-yellow-500'
      case 'disconnected': return 'text-red-500'
      default: return 'text-muted-foreground'
    }
  }

  return (
    <div className={cn('flex items-center border-b bg-background', className)}>
      <ScrollArea className="flex-1" ref={scrollRef}>
        <div className="flex items-center">
          {tabs.map((tab) => {
            const status = getSessionStatus(tab.session)
            const isRenaming = renamingTab === tab.id

            return (
              <ContextMenu key={tab.id}>
                <ContextMenuTrigger asChild>
                  <div
                    className={cn(
                      'group relative flex items-center gap-2 px-3 py-2 text-sm border-r cursor-pointer select-none min-w-0 max-w-[200px]',
                      'hover:bg-muted/50 transition-colors',
                      tab.isActive && 'bg-background border-b-2 border-b-primary',
                      !tab.isActive && 'bg-muted/20',
                      !tab.session.isConnected && 'opacity-60'
                    )}
                    onClick={() => onTabSelect(tab.id)}
                    role="tab"
                    aria-selected={tab.isActive}
                    aria-label={`Terminal: ${tab.title || tab.session.name}`}
                  >
                    {/* Pin indicator */}
                    {tab.isPinned && (
                      <Pin className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                    )}
                    
                    {/* Terminal icon with status */}
                    <div className="relative flex-shrink-0">
                      <Terminal className="h-4 w-4" />
                      <Circle 
                        className={cn(
                          'absolute -bottom-0.5 -right-0.5 h-2 w-2 fill-current',
                          getStatusColor(status)
                        )} 
                      />
                    </div>
                    
                    {/* Tab name */}
                    {isRenaming ? (
                      <Input
                        ref={inputRef}
                        value={renameValue}
                        onChange={(e) => setRenameValue(e.target.value)}
                        onBlur={handleRenameComplete}
                        onKeyDown={handleKeyDown}
                        className="h-5 px-1 text-xs flex-1 min-w-0"
                        autoFocus
                      />
                    ) : (
                      <span className="truncate flex-1 min-w-0">
                        {tab.title || tab.session.name}
                      </span>
                    )}
                    
                    {/* Unread output indicator */}
                    {tab.hasUnreadOutput && !tab.isActive && (
                      <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0" />
                    )}
                    
                    {/* Close button */}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-4 w-4 p-0 opacity-0 group-hover:opacity-100 hover:bg-destructive hover:text-destructive-foreground flex-shrink-0"
                      onClick={(e) => {
                        e.stopPropagation()
                        onTabClose(tab.id)
                      }}
                      aria-label={`Close terminal ${tab.title || tab.session.name}`}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                </ContextMenuTrigger>
                
                <ContextMenuContent>
                  <ContextMenuItem onClick={() => handleRenameStart(tab.id, tab.title || tab.session.name)}>
                    <Edit className="h-4 w-4 mr-2" />
                    Rename
                  </ContextMenuItem>
                  
                  <ContextMenuItem onClick={() => onTabPin(tab.id, !tab.isPinned)}>
                    {tab.isPinned ? (
                      <>
                        <PinOff className="h-4 w-4 mr-2" />
                        Unpin Tab
                      </>
                    ) : (
                      <>
                        <Pin className="h-4 w-4 mr-2" />
                        Pin Tab
                      </>
                    )}
                  </ContextMenuItem>
                  
                  <ContextMenuSeparator />
                  
                  <ContextMenuItem>
                    <Copy className="h-4 w-4 mr-2" />
                    Copy Session ID
                  </ContextMenuItem>
                  
                  <ContextMenuItem>
                    <Download className="h-4 w-4 mr-2" />
                    Export Session
                  </ContextMenuItem>
                  
                  <ContextMenuSeparator />
                  
                  <ContextMenuItem 
                    onClick={() => onTabClose(tab.id)}
                    className="text-destructive"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Close Terminal
                  </ContextMenuItem>
                </ContextMenuContent>
              </ContextMenu>
            )
          })}
        </div>
      </ScrollArea>
      
      {/* New tab button */}
      <div className="border-l px-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={onTabCreate}
          className="h-8 w-8 p-0"
          aria-label="New terminal"
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      
      {/* Tab overflow indicator */}
      {tabs.length > 8 && (
        <div className="px-2 text-xs text-muted-foreground">
          +{tabs.length - 8}
        </div>
      )}
    </div>
  )
}
