'use client'

import { useState, useRef, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { 
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
} from '@/components/ui/context-menu'
import { ChevronRight, ChevronDown, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { FileIcon, getFileTypeColor } from './file-icon'
import { FileTreeNodeProps } from './types'

export function FileTreeNode({
  node,
  level,
  isSelected,
  isExpanded,
  isDraggedOver,
  multiSelect,
  dragAndDrop,
  contextMenu,
  onSelect,
  onExpand,
  onCollapse,
  onRename,
  onDelete,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDrop,
  onContextMenu,
}: FileTreeNodeProps) {
  const [isRenaming, setIsRenaming] = useState(false)
  const [renameValue, setRenameValue] = useState(node.name)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
    
    if (node.type === 'directory') {
      if (isExpanded) {
        onCollapse(node.id)
      } else {
        onExpand(node.id)
      }
    }
    
    onSelect(node.id, multiSelect && (e.ctrlKey || e.metaKey))
  }, [node, isExpanded, multiSelect, onSelect, onExpand, onCollapse])

  const handleDoubleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
    if (node.type === 'file') {
      // Open file for editing
      onContextMenu(node.id, 'open')
    }
  }, [node, onContextMenu])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'Enter':
        if (node.type === 'file') {
          onContextMenu(node.id, 'open')
        } else {
          if (isExpanded) {
            onCollapse(node.id)
          } else {
            onExpand(node.id)
          }
        }
        break
      case 'ArrowRight':
        if (node.type === 'directory' && !isExpanded) {
          onExpand(node.id)
        }
        break
      case 'ArrowLeft':
        if (node.type === 'directory' && isExpanded) {
          onCollapse(node.id)
        }
        break
      case 'Delete':
        onDelete(node.id)
        break
      case 'F2':
        startRename()
        break
    }
  }, [node, isExpanded, onExpand, onCollapse, onDelete])

  const startRename = useCallback(() => {
    setIsRenaming(true)
    setRenameValue(node.name)
    setTimeout(() => {
      inputRef.current?.focus()
      inputRef.current?.select()
    }, 0)
  }, [node.name])

  const handleRename = useCallback(() => {
    if (renameValue.trim() && renameValue !== node.name) {
      onRename(node.id, renameValue.trim())
    }
    setIsRenaming(false)
  }, [node.id, node.name, renameValue, onRename])

  const handleRenameKeyDown = useCallback((e: React.KeyboardEvent) => {
    e.stopPropagation()
    if (e.key === 'Enter') {
      handleRename()
    } else if (e.key === 'Escape') {
      setIsRenaming(false)
      setRenameValue(node.name)
    }
  }, [handleRename, node.name])

  // Drag and drop handlers
  const handleDragStart = useCallback((e: React.DragEvent) => {
    if (!dragAndDrop) return
    
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', node.id)
    onDragStart(node.id)
  }, [dragAndDrop, node.id, onDragStart])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    if (!dragAndDrop) return
    
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    onDragOver(node.id)
  }, [dragAndDrop, node.id, onDragOver])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    if (!dragAndDrop) return
    
    // Only trigger if leaving the actual element, not a child
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      onDragLeave(node.id)
    }
  }, [dragAndDrop, node.id, onDragLeave])

  const handleDrop = useCallback((e: React.DragEvent) => {
    if (!dragAndDrop) return
    
    e.preventDefault()
    onDrop(node.id)
  }, [dragAndDrop, node.id, onDrop])

  const indentStyle = { paddingLeft: `${level * 16 + 8}px` }

  return (
    <div>
      <ContextMenu>
        <ContextMenuTrigger asChild>
          <div
            className={cn(
              'group flex items-center gap-1 py-1 px-2 text-sm cursor-pointer select-none hover:bg-muted/50 transition-colors',
              isSelected && 'bg-muted',
              isDraggedOver && 'bg-primary/20',
              node.type === 'directory' && 'font-medium'
            )}
            style={indentStyle}
            onClick={handleClick}
            onDoubleClick={handleDoubleClick}
            onKeyDown={handleKeyDown}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            draggable={dragAndDrop}
            tabIndex={0}
            role="treeitem"
            aria-selected={isSelected}
            aria-expanded={node.type === 'directory' ? isExpanded : undefined}
            aria-label={`${node.type === 'directory' ? 'Folder' : 'File'}: ${node.name}`}
          >
            {/* Expand/Collapse Button */}
            {node.type === 'directory' && (
              <Button
                variant="ghost"
                size="sm"
                className="h-4 w-4 p-0 hover:bg-transparent"
                onClick={(e) => {
                  e.stopPropagation()
                  if (isExpanded) {
                    onCollapse(node.id)
                  } else {
                    onExpand(node.id)
                  }
                }}
                aria-label={isExpanded ? 'Collapse folder' : 'Expand folder'}
              >
                {node.isLoading ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : isExpanded ? (
                  <ChevronDown className="h-3 w-3" />
                ) : (
                  <ChevronRight className="h-3 w-3" />
                )}
              </Button>
            )}

            {/* File Icon */}
            <FileIcon
              fileName={node.name}
              fileType={node.type}
              isExpanded={isExpanded}
              className="h-4 w-4 flex-shrink-0"
            />

            {/* File Name */}
            {isRenaming ? (
              <Input
                ref={inputRef}
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                onBlur={handleRename}
                onKeyDown={handleRenameKeyDown}
                className="h-5 px-1 text-xs flex-1 min-w-0"
                autoFocus
              />
            ) : (
              <span 
                className={cn(
                  'flex-1 truncate min-w-0',
                  getFileTypeColor(node.name, node.type)
                )}
              >
                {node.name}
              </span>
            )}

            {/* File Size (for files) */}
            {node.type === 'file' && node.size && (
              <span className="text-xs text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                {formatFileSize(node.size)}
              </span>
            )}
          </div>
        </ContextMenuTrigger>

        <ContextMenuContent>
          {contextMenu.map((action, index) => {
            if (action.separator) {
              return <ContextMenuSeparator key={index} />
            }

            if (action.submenu) {
              return (
                <ContextMenuSub key={action.id}>
                  <ContextMenuSubTrigger disabled={action.disabled}>
                    {action.icon && <action.icon className="h-4 w-4 mr-2" />}
                    {action.label}
                  </ContextMenuSubTrigger>
                  <ContextMenuSubContent>
                    {action.submenu.map((subAction) => (
                      <ContextMenuItem
                        key={subAction.id}
                        onClick={() => subAction.handler(node.id, node)}
                        disabled={subAction.disabled}
                        className={subAction.danger ? 'text-destructive' : ''}
                      >
                        {subAction.icon && <subAction.icon className="h-4 w-4 mr-2" />}
                        {subAction.label}
                        {subAction.shortcut && (
                          <span className="ml-auto text-xs text-muted-foreground">
                            {subAction.shortcut}
                          </span>
                        )}
                      </ContextMenuItem>
                    ))}
                  </ContextMenuSubContent>
                </ContextMenuSub>
              )
            }

            return (
              <ContextMenuItem
                key={action.id}
                onClick={() => action.handler(node.id, node)}
                disabled={action.disabled}
                className={action.danger ? 'text-destructive' : ''}
              >
                {action.icon && <action.icon className="h-4 w-4 mr-2" />}
                {action.label}
                {action.shortcut && (
                  <span className="ml-auto text-xs text-muted-foreground">
                    {action.shortcut}
                  </span>
                )}
              </ContextMenuItem>
            )
          })}
        </ContextMenuContent>
      </ContextMenu>

      {/* Children */}
      {node.type === 'directory' && isExpanded && node.children && (
        <div role="group" aria-label={`Contents of ${node.name}`}>
          {node.children.map((child) => (
            <FileTreeNode
              key={child.id}
              node={child}
              level={level + 1}
              isSelected={isSelected}
              isExpanded={isExpanded}
              isDraggedOver={isDraggedOver}
              multiSelect={multiSelect}
              dragAndDrop={dragAndDrop}
              contextMenu={contextMenu}
              onSelect={onSelect}
              onExpand={onExpand}
              onCollapse={onCollapse}
              onRename={onRename}
              onDelete={onDelete}
              onDragStart={onDragStart}
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              onContextMenu={onContextMenu}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// Helper function to format file size
function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}
