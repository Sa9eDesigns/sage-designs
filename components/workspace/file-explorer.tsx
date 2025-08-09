'use client'

import { useState } from 'react'
import { useWorkspaceStore } from '@/lib/stores/workspace-store'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Input } from '@/components/ui/input'
import { 
  Folder, 
  File, 
  FolderOpen, 
  Plus, 
  Search,
  MoreHorizontal,
  FileText,
  FileCode,
  FileImage
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface FileNode {
  id: string
  name: string
  path: string
  type: 'file' | 'directory'
  children?: FileNode[]
  isExpanded?: boolean
}

// Mock file tree data
const mockFileTree: FileNode[] = [
  {
    id: '1',
    name: 'src',
    path: '/src',
    type: 'directory',
    isExpanded: true,
    children: [
      {
        id: '2',
        name: 'components',
        path: '/src/components',
        type: 'directory',
        isExpanded: false,
        children: [
          {
            id: '3',
            name: 'ui',
            path: '/src/components/ui',
            type: 'directory',
            children: [
              { id: '4', name: 'button.tsx', path: '/src/components/ui/button.tsx', type: 'file' },
              { id: '5', name: 'input.tsx', path: '/src/components/ui/input.tsx', type: 'file' },
            ]
          },
          { id: '6', name: 'chat-interface.tsx', path: '/src/components/chat-interface.tsx', type: 'file' },
        ]
      },
      {
        id: '7',
        name: 'lib',
        path: '/src/lib',
        type: 'directory',
        children: [
          { id: '8', name: 'utils.ts', path: '/src/lib/utils.ts', type: 'file' },
          { id: '9', name: 'db.ts', path: '/src/lib/db.ts', type: 'file' },
        ]
      },
      { id: '10', name: 'app.tsx', path: '/src/app.tsx', type: 'file' },
    ]
  },
  {
    id: '11',
    name: 'public',
    path: '/public',
    type: 'directory',
    children: [
      { id: '12', name: 'logo.svg', path: '/public/logo.svg', type: 'file' },
      { id: '13', name: 'favicon.ico', path: '/public/favicon.ico', type: 'file' },
    ]
  },
  { id: '14', name: 'package.json', path: '/package.json', type: 'file' },
  { id: '15', name: 'README.md', path: '/README.md', type: 'file' },
]

export function FileExplorer() {
  const [searchQuery, setSearchQuery] = useState('')
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set(['1']))
  const { selectedFile, selectFile, openFile } = useWorkspaceStore()

  const toggleNode = (nodeId: string) => {
    setExpandedNodes(prev => {
      const newSet = new Set(prev)
      if (newSet.has(nodeId)) {
        newSet.delete(nodeId)
      } else {
        newSet.add(nodeId)
      }
      return newSet
    })
  }

  const handleFileSelect = (node: FileNode) => {
    if (node.type === 'file') {
      selectFile(node.path)
      // Mock opening file with content
      openFile({
        path: node.path,
        name: node.name,
        content: `// Content of ${node.name}\n// This is mock content`,
        language: getLanguageFromExtension(node.name),
      })
    } else {
      toggleNode(node.id)
    }
  }

  const getFileIcon = (fileName: string, isDirectory: boolean) => {
    if (isDirectory) {
      return expandedNodes.has(fileName) ? FolderOpen : Folder
    }
    
    const ext = fileName.split('.').pop()?.toLowerCase()
    switch (ext) {
      case 'tsx':
      case 'ts':
      case 'js':
      case 'jsx':
        return FileCode
      case 'md':
      case 'txt':
        return FileText
      case 'png':
      case 'jpg':
      case 'svg':
        return FileImage
      default:
        return File
    }
  }

  const getLanguageFromExtension = (fileName: string): string => {
    const ext = fileName.split('.').pop()?.toLowerCase()
    switch (ext) {
      case 'tsx': return 'typescript'
      case 'ts': return 'typescript'
      case 'js': return 'javascript'
      case 'jsx': return 'javascript'
      case 'md': return 'markdown'
      case 'json': return 'json'
      case 'css': return 'css'
      case 'html': return 'html'
      default: return 'text'
    }
  }

  const renderFileNode = (node: FileNode, depth: number = 0) => {
    const Icon = getFileIcon(node.name, node.type === 'directory')
    const isExpanded = expandedNodes.has(node.id)
    const isSelected = selectedFile === node.path

    return (
      <div key={node.id}>
        <div
          className={cn(
            'flex items-center gap-1 px-2 py-1 text-sm cursor-pointer hover:bg-muted rounded-sm',
            isSelected && 'bg-muted',
            'group'
          )}
          style={{ paddingLeft: `${depth * 12 + 8}px` }}
          onClick={() => handleFileSelect(node)}
        >
          <Icon className="h-4 w-4 flex-shrink-0" />
          <span className="flex-1 truncate">{node.name}</span>
          <Button
            variant="ghost"
            size="sm"
            className="h-4 w-4 p-0 opacity-0 group-hover:opacity-100"
            onClick={(e) => {
              e.stopPropagation()
              // Handle file actions
            }}
          >
            <MoreHorizontal className="h-3 w-3" />
          </Button>
        </div>
        
        {node.type === 'directory' && isExpanded && node.children && (
          <div>
            {node.children.map(child => renderFileNode(child, depth + 1))}
          </div>
        )}
      </div>
    )
  }

  const filteredTree = searchQuery
    ? mockFileTree.filter(node => 
        node.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : mockFileTree

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-3 w-3 text-muted-foreground" />
          <Input
            placeholder="Search files..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-7 h-8 text-xs"
          />
        </div>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      <ScrollArea className="h-[400px]">
        <div className="space-y-0.5">
          {filteredTree.map(node => renderFileNode(node))}
        </div>
      </ScrollArea>
    </div>
  )
}
