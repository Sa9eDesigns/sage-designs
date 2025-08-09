export interface FileNode {
  id: string
  name: string
  path: string
  type: 'file' | 'directory'
  size?: number
  modified?: Date
  created?: Date
  permissions?: FilePermissions
  children?: FileNode[]
  isExpanded?: boolean
  isLoading?: boolean
  isSelected?: boolean
  isDragOver?: boolean
  metadata?: Record<string, any>
}

export interface FilePermissions {
  read: boolean
  write: boolean
  execute: boolean
  delete: boolean
}

export interface FileTreeState {
  nodes: FileNode[]
  selectedNodes: Set<string>
  expandedNodes: Set<string>
  draggedNode: string | null
  dragOverNode: string | null
  cutNodes: Set<string>
  copiedNodes: Set<string>
  searchQuery: string
  showHidden: boolean
  sortBy: 'name' | 'type' | 'size' | 'modified'
  sortOrder: 'asc' | 'desc'
}

export interface FileTreeAction {
  type: 'select' | 'expand' | 'collapse' | 'rename' | 'delete' | 'create' | 'copy' | 'cut' | 'paste'
  nodeId?: string
  nodes?: string[]
  newName?: string
  targetPath?: string
  fileType?: 'file' | 'directory'
}

export interface FileTreeContextMenuAction {
  id: string
  label: string
  icon?: React.ComponentType<{ className?: string }>
  shortcut?: string
  separator?: boolean
  disabled?: boolean
  danger?: boolean
  submenu?: FileTreeContextMenuAction[]
  handler: (nodeId: string, node: FileNode) => void | Promise<void>
}

export interface FileTreeProps {
  nodes: FileNode[]
  selectedNodes?: Set<string>
  expandedNodes?: Set<string>
  searchQuery?: string
  showHidden?: boolean
  readOnly?: boolean
  multiSelect?: boolean
  dragAndDrop?: boolean
  contextMenu?: FileTreeContextMenuAction[]
  className?: string
  onNodeSelect?: (nodeId: string, node: FileNode, multiSelect: boolean) => void
  onNodeExpand?: (nodeId: string, node: FileNode) => void
  onNodeCollapse?: (nodeId: string, node: FileNode) => void
  onNodeRename?: (nodeId: string, oldName: string, newName: string) => Promise<boolean>
  onNodeDelete?: (nodeIds: string[]) => Promise<boolean>
  onNodeCreate?: (parentId: string, name: string, type: 'file' | 'directory') => Promise<boolean>
  onNodeMove?: (sourceIds: string[], targetId: string) => Promise<boolean>
  onNodeCopy?: (sourceIds: string[], targetId: string) => Promise<boolean>
  onNodeOpen?: (nodeId: string, node: FileNode) => void
  onError?: (error: Error) => void
}

export interface FileTreeNodeProps {
  node: FileNode
  level: number
  isSelected: boolean
  isExpanded: boolean
  isDraggedOver: boolean
  multiSelect: boolean
  dragAndDrop: boolean
  contextMenu: FileTreeContextMenuAction[]
  onSelect: (nodeId: string, multiSelect: boolean) => void
  onExpand: (nodeId: string) => void
  onCollapse: (nodeId: string) => void
  onRename: (nodeId: string, newName: string) => void
  onDelete: (nodeId: string) => void
  onDragStart: (nodeId: string) => void
  onDragOver: (nodeId: string) => void
  onDragLeave: (nodeId: string) => void
  onDrop: (targetId: string) => void
  onContextMenu: (nodeId: string, action: string) => void
}

export interface FileIconProps {
  fileName: string
  fileType: 'file' | 'directory'
  isExpanded?: boolean
  className?: string
}

export interface FileTreeSearchProps {
  query: string
  onQueryChange: (query: string) => void
  onClear: () => void
  placeholder?: string
  className?: string
}

export interface FileTreeToolbarProps {
  selectedCount: number
  showHidden: boolean
  sortBy: FileTreeState['sortBy']
  sortOrder: FileTreeState['sortOrder']
  onToggleHidden: () => void
  onSortChange: (sortBy: FileTreeState['sortBy'], sortOrder: FileTreeState['sortOrder']) => void
  onRefresh: () => void
  onCreateFile: () => void
  onCreateFolder: () => void
  onDelete: () => void
  onCopy: () => void
  onCut: () => void
  onPaste: () => void
  className?: string
}

export interface FileWatcher {
  path: string
  recursive: boolean
  events: ('create' | 'modify' | 'delete' | 'rename')[]
  callback: (event: FileWatchEvent) => void
}

export interface FileWatchEvent {
  type: 'create' | 'modify' | 'delete' | 'rename'
  path: string
  oldPath?: string
  timestamp: Date
}

export interface FileTreeProvider {
  loadNodes: (path?: string) => Promise<FileNode[]>
  createNode: (parentPath: string, name: string, type: 'file' | 'directory') => Promise<FileNode>
  renameNode: (path: string, newName: string) => Promise<FileNode>
  deleteNode: (path: string) => Promise<void>
  moveNode: (sourcePath: string, targetPath: string) => Promise<FileNode>
  copyNode: (sourcePath: string, targetPath: string) => Promise<FileNode>
  watchChanges: (watcher: FileWatcher) => () => void
  getPermissions: (path: string) => Promise<FilePermissions>
}
