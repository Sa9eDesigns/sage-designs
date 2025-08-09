'use client'

import { useState, useCallback, useEffect, useMemo } from 'react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { 
  Search, 
  X, 
  RefreshCw, 
  Plus, 
  FolderPlus, 
  Eye, 
  EyeOff,
  SortAsc,
  SortDesc,
  MoreHorizontal,
  Copy,
  Cut,
  Clipboard,
  Trash2,
  Edit,
  ExternalLink,
  Download
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { FileTreeNode } from './file-tree-node'
import { FileTreeProps, FileNode, FileTreeContextMenuAction, FileTreeState } from './types'
import { toast } from 'sonner'

const DEFAULT_CONTEXT_MENU: FileTreeContextMenuAction[] = [
  {
    id: 'open',
    label: 'Open',
    icon: ExternalLink,
    handler: (nodeId, node) => console.log('Open', nodeId),
  },
  {
    id: 'separator1',
    label: '',
    separator: true,
    handler: () => {},
  },
  {
    id: 'rename',
    label: 'Rename',
    icon: Edit,
    shortcut: 'F2',
    handler: (nodeId, node) => console.log('Rename', nodeId),
  },
  {
    id: 'copy',
    label: 'Copy',
    icon: Copy,
    shortcut: 'Ctrl+C',
    handler: (nodeId, node) => console.log('Copy', nodeId),
  },
  {
    id: 'cut',
    label: 'Cut',
    icon: Cut,
    shortcut: 'Ctrl+X',
    handler: (nodeId, node) => console.log('Cut', nodeId),
  },
  {
    id: 'paste',
    label: 'Paste',
    icon: Clipboard,
    shortcut: 'Ctrl+V',
    handler: (nodeId, node) => console.log('Paste', nodeId),
  },
  {
    id: 'separator2',
    label: '',
    separator: true,
    handler: () => {},
  },
  {
    id: 'download',
    label: 'Download',
    icon: Download,
    handler: (nodeId, node) => console.log('Download', nodeId),
  },
  {
    id: 'separator3',
    label: '',
    separator: true,
    handler: () => {},
  },
  {
    id: 'delete',
    label: 'Delete',
    icon: Trash2,
    shortcut: 'Del',
    danger: true,
    handler: (nodeId, node) => console.log('Delete', nodeId),
  },
]

export function FileTree({
  nodes,
  selectedNodes = new Set(),
  expandedNodes = new Set(),
  searchQuery = '',
  showHidden = false,
  readOnly = false,
  multiSelect = true,
  dragAndDrop = true,
  contextMenu = DEFAULT_CONTEXT_MENU,
  className,
  onNodeSelect,
  onNodeExpand,
  onNodeCollapse,
  onNodeRename,
  onNodeDelete,
  onNodeCreate,
  onNodeMove,
  onNodeCopy,
  onNodeOpen,
  onError,
}: FileTreeProps) {
  const [state, setState] = useState<FileTreeState>({
    nodes,
    selectedNodes,
    expandedNodes,
    draggedNode: null,
    dragOverNode: null,
    cutNodes: new Set(),
    copiedNodes: new Set(),
    searchQuery,
    showHidden,
    sortBy: 'name',
    sortOrder: 'asc',
  })

  // Update state when props change
  useEffect(() => {
    setState(prev => ({
      ...prev,
      nodes,
      selectedNodes,
      expandedNodes,
      searchQuery,
      showHidden,
    }))
  }, [nodes, selectedNodes, expandedNodes, searchQuery, showHidden])

  // Filter and sort nodes
  const filteredAndSortedNodes = useMemo(() => {
    let filtered = state.nodes

    // Filter by search query
    if (state.searchQuery) {
      const query = state.searchQuery.toLowerCase()
      filtered = filterNodesByQuery(filtered, query)
    }

    // Filter hidden files
    if (!state.showHidden) {
      filtered = filterHiddenNodes(filtered)
    }

    // Sort nodes
    return sortNodes(filtered, state.sortBy, state.sortOrder)
  }, [state.nodes, state.searchQuery, state.showHidden, state.sortBy, state.sortOrder])

  // Node selection handler
  const handleNodeSelect = useCallback((nodeId: string, isMultiSelect: boolean) => {
    setState(prev => {
      const newSelectedNodes = new Set(prev.selectedNodes)
      
      if (isMultiSelect && multiSelect) {
        if (newSelectedNodes.has(nodeId)) {
          newSelectedNodes.delete(nodeId)
        } else {
          newSelectedNodes.add(nodeId)
        }
      } else {
        newSelectedNodes.clear()
        newSelectedNodes.add(nodeId)
      }
      
      return { ...prev, selectedNodes: newSelectedNodes }
    })
    
    const node = findNodeById(state.nodes, nodeId)
    if (node) {
      onNodeSelect?.(nodeId, node, isMultiSelect)
    }
  }, [multiSelect, onNodeSelect, state.nodes])

  // Node expansion handlers
  const handleNodeExpand = useCallback((nodeId: string) => {
    setState(prev => ({
      ...prev,
      expandedNodes: new Set([...prev.expandedNodes, nodeId])
    }))
    
    const node = findNodeById(state.nodes, nodeId)
    if (node) {
      onNodeExpand?.(nodeId, node)
    }
  }, [onNodeExpand, state.nodes])

  const handleNodeCollapse = useCallback((nodeId: string) => {
    setState(prev => {
      const newExpandedNodes = new Set(prev.expandedNodes)
      newExpandedNodes.delete(nodeId)
      return { ...prev, expandedNodes: newExpandedNodes }
    })
    
    const node = findNodeById(state.nodes, nodeId)
    if (node) {
      onNodeCollapse?.(nodeId, node)
    }
  }, [onNodeCollapse, state.nodes])

  // Rename handler
  const handleNodeRename = useCallback(async (nodeId: string, newName: string) => {
    try {
      const node = findNodeById(state.nodes, nodeId)
      if (!node) return
      
      const success = await onNodeRename?.(nodeId, node.name, newName)
      if (success) {
        toast.success(`Renamed to ${newName}`)
      }
    } catch (error) {
      toast.error('Failed to rename')
      onError?.(error instanceof Error ? error : new Error('Rename failed'))
    }
  }, [onNodeRename, onError, state.nodes])

  // Delete handler
  const handleNodeDelete = useCallback(async (nodeId: string) => {
    try {
      const selectedIds = state.selectedNodes.has(nodeId) 
        ? Array.from(state.selectedNodes)
        : [nodeId]
      
      const success = await onNodeDelete?.(selectedIds)
      if (success) {
        toast.success(`Deleted ${selectedIds.length} item(s)`)
        setState(prev => ({
          ...prev,
          selectedNodes: new Set(),
        }))
      }
    } catch (error) {
      toast.error('Failed to delete')
      onError?.(error instanceof Error ? error : new Error('Delete failed'))
    }
  }, [onNodeDelete, onError, state.selectedNodes])

  // Drag and drop handlers
  const handleDragStart = useCallback((nodeId: string) => {
    setState(prev => ({ ...prev, draggedNode: nodeId }))
  }, [])

  const handleDragOver = useCallback((nodeId: string) => {
    setState(prev => ({ ...prev, dragOverNode: nodeId }))
  }, [])

  const handleDragLeave = useCallback((nodeId: string) => {
    setState(prev => ({ ...prev, dragOverNode: null }))
  }, [])

  const handleDrop = useCallback(async (targetId: string) => {
    if (!state.draggedNode || state.draggedNode === targetId) {
      setState(prev => ({ ...prev, draggedNode: null, dragOverNode: null }))
      return
    }

    try {
      const success = await onNodeMove?.([state.draggedNode], targetId)
      if (success) {
        toast.success('Moved successfully')
      }
    } catch (error) {
      toast.error('Failed to move')
      onError?.(error instanceof Error ? error : new Error('Move failed'))
    } finally {
      setState(prev => ({ ...prev, draggedNode: null, dragOverNode: null }))
    }
  }, [state.draggedNode, onNodeMove, onError])

  // Context menu handler
  const handleContextMenu = useCallback((nodeId: string, action: string) => {
    const node = findNodeById(state.nodes, nodeId)
    if (!node) return

    const menuAction = contextMenu.find(item => item.id === action)
    if (menuAction) {
      menuAction.handler(nodeId, node)
    }
  }, [contextMenu, state.nodes])

  // Search handler
  const handleSearchChange = useCallback((query: string) => {
    setState(prev => ({ ...prev, searchQuery: query }))
  }, [])

  // Toolbar handlers
  const handleToggleHidden = useCallback(() => {
    setState(prev => ({ ...prev, showHidden: !prev.showHidden }))
  }, [])

  const handleSortChange = useCallback((sortBy: FileTreeState['sortBy']) => {
    setState(prev => ({
      ...prev,
      sortBy,
      sortOrder: prev.sortBy === sortBy && prev.sortOrder === 'asc' ? 'desc' : 'asc'
    }))
  }, [])

  const handleRefresh = useCallback(() => {
    // Trigger refresh
    window.location.reload()
  }, [])

  const handleCreateFile = useCallback(async () => {
    const selectedNode = state.selectedNodes.size > 0 
      ? findNodeById(state.nodes, Array.from(state.selectedNodes)[0])
      : null
    
    const parentId = selectedNode?.type === 'directory' 
      ? selectedNode.id 
      : selectedNode?.path.split('/').slice(0, -1).join('/') || ''

    try {
      const success = await onNodeCreate?.(parentId, 'new-file.txt', 'file')
      if (success) {
        toast.success('File created')
      }
    } catch (error) {
      toast.error('Failed to create file')
      onError?.(error instanceof Error ? error : new Error('Create file failed'))
    }
  }, [state.selectedNodes, state.nodes, onNodeCreate, onError])

  const handleCreateFolder = useCallback(async () => {
    const selectedNode = state.selectedNodes.size > 0 
      ? findNodeById(state.nodes, Array.from(state.selectedNodes)[0])
      : null
    
    const parentId = selectedNode?.type === 'directory' 
      ? selectedNode.id 
      : selectedNode?.path.split('/').slice(0, -1).join('/') || ''

    try {
      const success = await onNodeCreate?.(parentId, 'new-folder', 'directory')
      if (success) {
        toast.success('Folder created')
      }
    } catch (error) {
      toast.error('Failed to create folder')
      onError?.(error instanceof Error ? error : new Error('Create folder failed'))
    }
  }, [state.selectedNodes, state.nodes, onNodeCreate, onError])

  return (
    <div className={cn('flex flex-col h-full', className)}>
      {/* Search Bar */}
      <div className="p-2 border-b">
        <div className="relative">
          <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-3 w-3 text-muted-foreground" />
          <Input
            placeholder="Search files..."
            value={state.searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-7 pr-7 h-8 text-xs"
          />
          {state.searchQuery && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleSearchChange('')}
              className="absolute right-1 top-1/2 transform -translate-y-1/2 h-5 w-5 p-0"
            >
              <X className="h-3 w-3" />
            </Button>
          )}
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between p-2 border-b">
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCreateFile}
            disabled={readOnly}
            className="h-6 w-6 p-0"
            title="New File"
          >
            <Plus className="h-3 w-3" />
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCreateFolder}
            disabled={readOnly}
            className="h-6 w-6 p-0"
            title="New Folder"
          >
            <FolderPlus className="h-3 w-3" />
          </Button>
          
          <Separator orientation="vertical" className="h-4" />
          
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRefresh}
            className="h-6 w-6 p-0"
            title="Refresh"
          >
            <RefreshCw className="h-3 w-3" />
          </Button>
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleToggleHidden}
            className="h-6 w-6 p-0"
            title={state.showHidden ? 'Hide hidden files' : 'Show hidden files'}
          >
            {state.showHidden ? (
              <EyeOff className="h-3 w-3" />
            ) : (
              <Eye className="h-3 w-3" />
            )}
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleSortChange('name')}
            className="h-6 w-6 p-0"
            title="Sort by name"
          >
            {state.sortOrder === 'asc' ? (
              <SortAsc className="h-3 w-3" />
            ) : (
              <SortDesc className="h-3 w-3" />
            )}
          </Button>
        </div>
      </div>

      {/* File Tree */}
      <ScrollArea className="flex-1">
        <div className="p-1" role="tree" aria-label="File tree">
          {filteredAndSortedNodes.map((node) => (
            <FileTreeNode
              key={node.id}
              node={node}
              level={0}
              isSelected={state.selectedNodes.has(node.id)}
              isExpanded={state.expandedNodes.has(node.id)}
              isDraggedOver={state.dragOverNode === node.id}
              multiSelect={multiSelect}
              dragAndDrop={dragAndDrop && !readOnly}
              contextMenu={contextMenu}
              onSelect={handleNodeSelect}
              onExpand={handleNodeExpand}
              onCollapse={handleNodeCollapse}
              onRename={handleNodeRename}
              onDelete={handleNodeDelete}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onContextMenu={handleContextMenu}
            />
          ))}
          
          {filteredAndSortedNodes.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <p className="text-sm">No files found</p>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Status Bar */}
      <div className="flex items-center justify-between px-2 py-1 border-t bg-muted/20 text-xs text-muted-foreground">
        <span>
          {state.selectedNodes.size > 0 
            ? `${state.selectedNodes.size} selected`
            : `${filteredAndSortedNodes.length} items`
          }
        </span>
        
        {state.searchQuery && (
          <span>Filtered by: {state.searchQuery}</span>
        )}
      </div>
    </div>
  )
}

// Helper functions
function findNodeById(nodes: FileNode[], id: string): FileNode | null {
  for (const node of nodes) {
    if (node.id === id) return node
    if (node.children) {
      const found = findNodeById(node.children, id)
      if (found) return found
    }
  }
  return null
}

function filterNodesByQuery(nodes: FileNode[], query: string): FileNode[] {
  return nodes.filter(node => {
    if (node.name.toLowerCase().includes(query)) return true
    if (node.children) {
      const filteredChildren = filterNodesByQuery(node.children, query)
      return filteredChildren.length > 0
    }
    return false
  }).map(node => ({
    ...node,
    children: node.children ? filterNodesByQuery(node.children, query) : undefined
  }))
}

function filterHiddenNodes(nodes: FileNode[]): FileNode[] {
  return nodes.filter(node => !node.name.startsWith('.')).map(node => ({
    ...node,
    children: node.children ? filterHiddenNodes(node.children) : undefined
  }))
}

function sortNodes(nodes: FileNode[], sortBy: FileTreeState['sortBy'], sortOrder: FileTreeState['sortOrder']): FileNode[] {
  const sorted = [...nodes].sort((a, b) => {
    // Directories first
    if (a.type !== b.type) {
      return a.type === 'directory' ? -1 : 1
    }
    
    let comparison = 0
    switch (sortBy) {
      case 'name':
        comparison = a.name.localeCompare(b.name)
        break
      case 'type':
        comparison = (a.name.split('.').pop() || '').localeCompare(b.name.split('.').pop() || '')
        break
      case 'size':
        comparison = (a.size || 0) - (b.size || 0)
        break
      case 'modified':
        comparison = (a.modified?.getTime() || 0) - (b.modified?.getTime() || 0)
        break
    }
    
    return sortOrder === 'asc' ? comparison : -comparison
  })
  
  return sorted.map(node => ({
    ...node,
    children: node.children ? sortNodes(node.children, sortBy, sortOrder) : undefined
  }))
}
