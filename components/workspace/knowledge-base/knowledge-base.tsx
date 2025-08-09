'use client'

import { useState, useCallback, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from '@/components/ui/resizable'
import { 
  Search, 
  Filter, 
  Upload, 
  Plus, 
  Grid3X3, 
  List, 
  TreePine,
  SortAsc,
  SortDesc,
  Brain,
  Settings,
  FileText,
  Tag,
  Users,
  Calendar
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { DocumentList } from './document-list'
import { KnowledgeBaseProps, DocumentFilters, Document, DocumentType } from './types'
import { useWorkspaceStore } from '@/lib/stores/workspace-store'
import { toast } from 'sonner'

const DEFAULT_FILTERS: DocumentFilters = {
  search: '',
  type: [],
  tags: [],
  author: [],
  dateRange: {},
  size: {},
}

// Mock documents for demonstration
const MOCK_DOCUMENTS: Document[] = [
  {
    id: '1',
    title: 'Project Requirements Document',
    content: 'Detailed requirements for the new project...',
    type: 'TEXT',
    format: 'md',
    size: 15420,
    tags: [
      { id: 't1', name: 'requirements', color: '#3b82f6', description: 'Project requirements' },
      { id: 't2', name: 'planning', color: '#10b981', description: 'Project planning' }
    ],
    author: { id: 'u1', name: 'John Doe', email: 'john@example.com', avatar: '' },
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-12'),
    version: 1,
    isPublic: false,
    metadata: {
      wordCount: 2500,
      readingTime: 10,
      language: 'en',
      keywords: ['requirements', 'project', 'planning'],
      summary: 'Comprehensive project requirements document outlining scope and objectives.',
    },
  },
  {
    id: '2',
    title: 'API Documentation',
    content: '# API Documentation\n\nThis document describes the REST API...',
    type: 'MARKDOWN',
    format: 'md',
    size: 8750,
    tags: [
      { id: 't3', name: 'api', color: '#f59e0b', description: 'API documentation' },
      { id: 't4', name: 'technical', color: '#8b5cf6', description: 'Technical documentation' }
    ],
    author: { id: 'u2', name: 'Jane Smith', email: 'jane@example.com', avatar: '' },
    createdAt: new Date('2024-01-08'),
    updatedAt: new Date('2024-01-11'),
    version: 3,
    isPublic: true,
    metadata: {
      wordCount: 1800,
      readingTime: 7,
      language: 'en',
      keywords: ['api', 'rest', 'documentation', 'endpoints'],
      summary: 'Complete API documentation with examples and usage guidelines.',
    },
  },
  {
    id: '3',
    title: 'Database Schema Design',
    content: 'CREATE TABLE users (\n  id SERIAL PRIMARY KEY...',
    type: 'CODE',
    format: 'sql',
    size: 3200,
    tags: [
      { id: 't5', name: 'database', color: '#ef4444', description: 'Database related' },
      { id: 't4', name: 'technical', color: '#8b5cf6', description: 'Technical documentation' }
    ],
    author: { id: 'u1', name: 'John Doe', email: 'john@example.com', avatar: '' },
    createdAt: new Date('2024-01-09'),
    updatedAt: new Date('2024-01-09'),
    version: 1,
    isPublic: false,
    metadata: {
      language: 'sql',
      keywords: ['database', 'schema', 'tables', 'relationships'],
      summary: 'Database schema design with table definitions and relationships.',
    },
  },
]

export function KnowledgeBase({
  documents: propDocuments,
  tags = [],
  users = [],
  readOnly = false,
  showSearch = true,
  showFilters = true,
  showPreview = true,
  enableUpload = true,
  enableAIInsights = true,
  className,
  onDocumentSelect,
  onDocumentUpload,
  onDocumentUpdate,
  onDocumentDelete,
  onTagCreate,
  onTagUpdate,
  onTagDelete,
  onSearch,
  onError,
}: KnowledgeBaseProps) {
  const { documents: storeDocuments } = useWorkspaceStore()
  
  const [filters, setFilters] = useState<DocumentFilters>(DEFAULT_FILTERS)
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null)
  const [viewMode, setViewMode] = useState<'list' | 'grid' | 'tree'>('list')
  const [sortBy, setSortBy] = useState<'title' | 'createdAt' | 'updatedAt' | 'size' | 'relevance'>('updatedAt')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const [showFiltersPanel, setShowFiltersPanel] = useState(false)
  const [isSearching, setIsSearching] = useState(false)

  // Use prop documents or mock documents
  const allDocuments = propDocuments || MOCK_DOCUMENTS

  // Filter documents
  const filteredDocuments = useMemo(() => {
    return allDocuments.filter(document => {
      // Search filter
      if (filters.search) {
        const searchLower = filters.search.toLowerCase()
        if (!document.title.toLowerCase().includes(searchLower) &&
            !document.content.toLowerCase().includes(searchLower) &&
            !document.metadata.keywords?.some(k => k.toLowerCase().includes(searchLower))) {
          return false
        }
      }

      // Type filter
      if (filters.type.length > 0 && !filters.type.includes(document.type)) {
        return false
      }

      // Tags filter
      if (filters.tags.length > 0) {
        const documentTagIds = document.tags.map(t => t.id)
        if (!filters.tags.some(tagId => documentTagIds.includes(tagId))) {
          return false
        }
      }

      // Author filter
      if (filters.author.length > 0 && !filters.author.includes(document.author.id)) {
        return false
      }

      // Date range filter
      if (filters.dateRange.from || filters.dateRange.to) {
        if (filters.dateRange.from && document.createdAt < filters.dateRange.from) {
          return false
        }
        if (filters.dateRange.to && document.createdAt > filters.dateRange.to) {
          return false
        }
      }

      // Size filter
      if (filters.size.min && document.size < filters.size.min) {
        return false
      }
      if (filters.size.max && document.size > filters.size.max) {
        return false
      }

      // Public filter
      if (filters.isPublic !== undefined && document.isPublic !== filters.isPublic) {
        return false
      }

      return true
    })
  }, [allDocuments, filters])

  // Handle search
  const handleSearch = useCallback(async () => {
    if (!filters.search.trim()) return

    setIsSearching(true)
    try {
      if (onSearch) {
        const results = await onSearch(filters.search, filters)
        // Handle search results
      } else {
        // Use local filtering (already handled in filteredDocuments)
      }
    } catch (error) {
      toast.error('Search failed')
      onError?.(error instanceof Error ? error : new Error('Search failed'))
    } finally {
      setIsSearching(false)
    }
  }, [filters, onSearch, onError])

  // Handle document selection
  const handleDocumentSelect = useCallback((document: Document) => {
    setSelectedDocument(document)
    onDocumentSelect?.(document)
  }, [onDocumentSelect])

  // Handle document upload
  const handleDocumentUpload = useCallback(async (files: File[]) => {
    try {
      if (onDocumentUpload) {
        const uploadedDocs = await onDocumentUpload(files)
        toast.success(`Uploaded ${uploadedDocs.length} document(s)`)
      } else {
        // Mock upload
        toast.success(`Uploaded ${files.length} file(s)`)
      }
    } catch (error) {
      toast.error('Upload failed')
      onError?.(error instanceof Error ? error : new Error('Upload failed'))
    }
  }, [onDocumentUpload, onError])

  // Handle document update
  const handleDocumentUpdate = useCallback(async (documentId: string, updates: Partial<Document>) => {
    try {
      if (onDocumentUpdate) {
        await onDocumentUpdate(documentId, updates)
      }
      toast.success('Document updated')
    } catch (error) {
      toast.error('Update failed')
      onError?.(error instanceof Error ? error : new Error('Update failed'))
    }
  }, [onDocumentUpdate, onError])

  // Handle document delete
  const handleDocumentDelete = useCallback(async (documentId: string) => {
    try {
      if (onDocumentDelete) {
        await onDocumentDelete(documentId)
      }
      
      if (selectedDocument?.id === documentId) {
        setSelectedDocument(null)
      }
      
      toast.success('Document deleted')
    } catch (error) {
      toast.error('Delete failed')
      onError?.(error instanceof Error ? error : new Error('Delete failed'))
    }
  }, [onDocumentDelete, selectedDocument, onError])

  // Handle sort change
  const handleSortChange = useCallback((newSortBy: typeof sortBy) => {
    if (newSortBy === sortBy) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(newSortBy)
      setSortOrder('desc')
    }
  }, [sortBy, sortOrder])

  // Clear filters
  const handleClearFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS)
  }, [])

  const hasActiveFilters = Object.values(filters).some(value => {
    if (typeof value === 'string') return value !== ''
    if (Array.isArray(value)) return value.length > 0
    if (typeof value === 'object' && value !== null) {
      return Object.values(value).some(v => v !== undefined)
    }
    return false
  })

  return (
    <div className={cn('flex flex-col h-full', className)}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-4">
          <h2 className="text-lg font-semibold">Knowledge Base</h2>
          <span className="text-sm text-muted-foreground">
            {filteredDocuments.length} document{filteredDocuments.length !== 1 ? 's' : ''}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {enableAIInsights && (
            <Button variant="ghost" size="sm">
              <Brain className="h-4 w-4 mr-1" />
              AI Insights
            </Button>
          )}
          
          <Button variant="ghost" size="sm">
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      {(showSearch || showFilters) && (
        <div className="flex items-center gap-4 p-4 border-b bg-muted/20">
          {showSearch && (
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search documents..."
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleSearch()
                  }
                }}
                className="pl-9"
              />
            </div>
          )}

          {showFilters && (
            <div className="flex items-center gap-2">
              <Button
                variant={showFiltersPanel ? 'default' : 'outline'}
                size="sm"
                onClick={() => setShowFiltersPanel(!showFiltersPanel)}
              >
                <Filter className="h-4 w-4 mr-1" />
                Filters
                {hasActiveFilters && (
                  <span className="ml-1 bg-primary text-primary-foreground rounded-full w-2 h-2" />
                )}
              </Button>

              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClearFilters}
                >
                  Clear
                </Button>
              )}
            </div>
          )}

          <Separator orientation="vertical" className="h-6" />

          {/* View Mode */}
          <div className="flex items-center gap-1">
            <Button
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('list')}
              className="h-8 w-8 p-0"
            >
              <List className="h-4 w-4" />
            </Button>
            
            <Button
              variant={viewMode === 'grid' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('grid')}
              className="h-8 w-8 p-0"
            >
              <Grid3X3 className="h-4 w-4" />
            </Button>
            
            <Button
              variant={viewMode === 'tree' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('tree')}
              className="h-8 w-8 p-0"
            >
              <TreePine className="h-4 w-4" />
            </Button>
          </div>

          {/* Sort */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleSortChange('updatedAt')}
          >
            {sortOrder === 'asc' ? (
              <SortAsc className="h-4 w-4 mr-1" />
            ) : (
              <SortDesc className="h-4 w-4 mr-1" />
            )}
            Sort
          </Button>

          {enableUpload && !readOnly && (
            <Button
              size="sm"
              onClick={() => {
                // Trigger file upload
                const input = document.createElement('input')
                input.type = 'file'
                input.multiple = true
                input.onchange = (e) => {
                  const files = Array.from((e.target as HTMLInputElement).files || [])
                  if (files.length > 0) {
                    handleDocumentUpload(files)
                  }
                }
                input.click()
              }}
            >
              <Upload className="h-4 w-4 mr-1" />
              Upload
            </Button>
          )}
        </div>
      )}

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {showPreview && selectedDocument ? (
          <ResizablePanelGroup direction="horizontal">
            <ResizablePanel defaultSize={60} minSize={40}>
              <DocumentList
                documents={filteredDocuments}
                selectedDocument={selectedDocument}
                viewMode={viewMode}
                sortBy={sortBy}
                sortOrder={sortOrder}
                onDocumentSelect={handleDocumentSelect}
                onDocumentUpdate={handleDocumentUpdate}
                onDocumentDelete={handleDocumentDelete}
              />
            </ResizablePanel>
            
            <ResizableHandle />
            
            <ResizablePanel defaultSize={40} minSize={30}>
              <div className="h-full border-l bg-muted/20 p-4">
                <div className="text-center py-12 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <h3 className="text-lg font-medium mb-2">Document Preview</h3>
                  <p className="text-sm">Preview functionality coming soon</p>
                </div>
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        ) : (
          <DocumentList
            documents={filteredDocuments}
            selectedDocument={selectedDocument}
            viewMode={viewMode}
            sortBy={sortBy}
            sortOrder={sortOrder}
            onDocumentSelect={handleDocumentSelect}
            onDocumentUpdate={handleDocumentUpdate}
            onDocumentDelete={handleDocumentDelete}
          />
        )}
      </div>
    </div>
  )
}
