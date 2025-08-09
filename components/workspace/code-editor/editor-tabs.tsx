'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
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
  Pin, 
  PinOff, 
  Copy, 
  FileText, 
  Save,
  RotateCcw,
  ExternalLink
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { CodeFile } from './types'

interface EditorTab {
  id: string
  file: CodeFile
  isActive: boolean
  isPinned: boolean
  hasUnsavedChanges: boolean
}

interface EditorTabsProps {
  tabs: EditorTab[]
  onTabSelect: (tabId: string) => void
  onTabClose: (tabId: string) => void
  onTabPin: (tabId: string, pinned: boolean) => void
  onTabSave: (tabId: string) => void
  onTabRevert: (tabId: string) => void
  onTabCloseOthers: (tabId: string) => void
  onTabCloseAll: () => void
  onTabCopyPath: (tabId: string) => void
  className?: string
}

export function EditorTabs({
  tabs,
  onTabSelect,
  onTabClose,
  onTabPin,
  onTabSave,
  onTabRevert,
  onTabCloseOthers,
  onTabCloseAll,
  onTabCopyPath,
  className,
}: EditorTabsProps) {
  const [draggedTab, setDraggedTab] = useState<string | null>(null)
  const [dragOverTab, setDragOverTab] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to active tab
  useEffect(() => {
    const activeTab = tabs.find(tab => tab.isActive)
    if (activeTab && scrollRef.current) {
      const tabElement = scrollRef.current.querySelector(`[data-tab-id="${activeTab.id}"]`)
      if (tabElement) {
        tabElement.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' })
      }
    }
  }, [tabs])

  const handleDragStart = (e: React.DragEvent, tabId: string) => {
    setDraggedTab(tabId)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', tabId)
  }

  const handleDragOver = (e: React.DragEvent, tabId: string) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setDragOverTab(tabId)
  }

  const handleDragLeave = () => {
    setDragOverTab(null)
  }

  const handleDrop = (e: React.DragEvent, targetTabId: string) => {
    e.preventDefault()
    const sourceTabId = e.dataTransfer.getData('text/plain')
    
    if (sourceTabId !== targetTabId) {
      // Implement tab reordering logic here
      console.log('Reorder tab:', sourceTabId, 'to position of:', targetTabId)
    }
    
    setDraggedTab(null)
    setDragOverTab(null)
  }

  const handleDragEnd = () => {
    setDraggedTab(null)
    setDragOverTab(null)
  }

  const getFileIcon = (fileName: string) => {
    const ext = fileName.split('.').pop()?.toLowerCase()
    // Return appropriate icon based on file extension
    return <FileText className="h-3 w-3" />
  }

  const handleMiddleClick = (e: React.MouseEvent, tabId: string) => {
    if (e.button === 1) { // Middle mouse button
      e.preventDefault()
      onTabClose(tabId)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent, tabId: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onTabSelect(tabId)
    }
  }

  return (
    <div className={cn('flex items-center border-b bg-background', className)}>
      <ScrollArea className="flex-1" ref={scrollRef}>
        <div className="flex items-center">
          {tabs.map((tab) => (
            <ContextMenu key={tab.id}>
              <ContextMenuTrigger asChild>
                <div
                  data-tab-id={tab.id}
                  className={cn(
                    'group relative flex items-center gap-2 px-3 py-2 text-sm border-r cursor-pointer select-none min-w-0 max-w-[200px]',
                    'hover:bg-muted/50 transition-colors',
                    tab.isActive && 'bg-background border-b-2 border-b-primary',
                    !tab.isActive && 'bg-muted/20',
                    draggedTab === tab.id && 'opacity-50',
                    dragOverTab === tab.id && 'bg-muted'
                  )}
                  draggable
                  onDragStart={(e) => handleDragStart(e, tab.id)}
                  onDragOver={(e) => handleDragOver(e, tab.id)}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, tab.id)}
                  onDragEnd={handleDragEnd}
                  onClick={() => onTabSelect(tab.id)}
                  onMouseDown={(e) => handleMiddleClick(e, tab.id)}
                  onKeyDown={(e) => handleKeyDown(e, tab.id)}
                  tabIndex={0}
                  role="tab"
                  aria-selected={tab.isActive}
                  aria-label={`${tab.file.name}${tab.hasUnsavedChanges ? ' (modified)' : ''}`}
                >
                  {/* Pin indicator */}
                  {tab.isPinned && (
                    <Pin className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                  )}
                  
                  {/* File icon */}
                  <div className="flex-shrink-0">
                    {getFileIcon(tab.file.name)}
                  </div>
                  
                  {/* File name */}
                  <span className="truncate flex-1 min-w-0">
                    {tab.file.name}
                  </span>
                  
                  {/* Unsaved changes indicator */}
                  {tab.hasUnsavedChanges && (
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
                    aria-label={`Close ${tab.file.name}`}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              </ContextMenuTrigger>
              
              <ContextMenuContent>
                <ContextMenuItem onClick={() => onTabSave(tab.id)} disabled={!tab.hasUnsavedChanges}>
                  <Save className="h-4 w-4 mr-2" />
                  Save
                </ContextMenuItem>
                
                <ContextMenuItem onClick={() => onTabRevert(tab.id)} disabled={!tab.hasUnsavedChanges}>
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Revert Changes
                </ContextMenuItem>
                
                <ContextMenuSeparator />
                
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
                
                <ContextMenuItem onClick={() => onTabClose(tab.id)}>
                  <X className="h-4 w-4 mr-2" />
                  Close
                </ContextMenuItem>
                
                <ContextMenuItem onClick={() => onTabCloseOthers(tab.id)}>
                  Close Others
                </ContextMenuItem>
                
                <ContextMenuItem onClick={onTabCloseAll}>
                  Close All
                </ContextMenuItem>
                
                <ContextMenuSeparator />
                
                <ContextMenuItem onClick={() => onTabCopyPath(tab.id)}>
                  <Copy className="h-4 w-4 mr-2" />
                  Copy Path
                </ContextMenuItem>
                
                <ContextMenuItem>
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Reveal in Explorer
                </ContextMenuItem>
              </ContextMenuContent>
            </ContextMenu>
          ))}
        </div>
      </ScrollArea>
      
      {/* Tab overflow indicator */}
      {tabs.length > 10 && (
        <div className="px-2 text-xs text-muted-foreground border-l">
          +{tabs.length - 10}
        </div>
      )}
    </div>
  )
}
