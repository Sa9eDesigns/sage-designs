'use client'

import { useState, useMemo } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { 
  FileText, 
  File, 
  Image, 
  FileCode, 
  Archive,
  Video,
  Music,
  MoreHorizontal,
  Download,
  Share,
  Edit,
  Trash2,
  Eye,
  Clock,
  User,
  Tag,
  Grid3X3,
  List,
  TreePine
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { DocumentListProps, Document, DocumentType } from './types'
import { formatDistanceToNow } from 'date-fns'

const DOCUMENT_ICONS: Record<DocumentType, React.ComponentType<{ className?: string }>> = {
  TEXT: FileText,
  MARKDOWN: FileText,
  CODE: FileCode,
  IMAGE: Image,
  PDF: File,
  SPREADSHEET: File,
  PRESENTATION: File,
  AUDIO: Music,
  VIDEO: Video,
  ARCHIVE: Archive,
}

export function DocumentList({
  documents,
  selectedDocument,
  viewMode,
  sortBy,
  sortOrder,
  onDocumentSelect,
  onDocumentUpdate,
  onDocumentDelete,
  className,
}: DocumentListProps) {
  const [hoveredDocument, setHoveredDocument] = useState<string | null>(null)

  // Sort documents
  const sortedDocuments = useMemo(() => {
    return [...documents].sort((a, b) => {
      let comparison = 0
      
      switch (sortBy) {
        case 'title':
          comparison = a.title.localeCompare(b.title)
          break
        case 'createdAt':
          comparison = a.createdAt.getTime() - b.createdAt.getTime()
          break
        case 'updatedAt':
          comparison = a.updatedAt.getTime() - b.updatedAt.getTime()
          break
        case 'size':
          comparison = a.size - b.size
          break
        case 'relevance':
          comparison = (b.searchScore || 0) - (a.searchScore || 0)
          break
      }
      
      return sortOrder === 'asc' ? comparison : -comparison
    })
  }, [documents, sortBy, sortOrder])

  const getDocumentIcon = (type: DocumentType) => {
    const Icon = DOCUMENT_ICONS[type] || File
    return Icon
  }

  const getDocumentTypeColor = (type: DocumentType) => {
    switch (type) {
      case 'TEXT':
      case 'MARKDOWN':
        return 'text-blue-600'
      case 'CODE':
        return 'text-green-600'
      case 'IMAGE':
        return 'text-purple-600'
      case 'PDF':
        return 'text-red-600'
      case 'SPREADSHEET':
        return 'text-emerald-600'
      case 'PRESENTATION':
        return 'text-orange-600'
      case 'AUDIO':
        return 'text-pink-600'
      case 'VIDEO':
        return 'text-indigo-600'
      case 'ARCHIVE':
        return 'text-gray-600'
      default:
        return 'text-muted-foreground'
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
  }

  const renderListView = () => (
    <div className="space-y-2">
      {sortedDocuments.map((document) => {
        const Icon = getDocumentIcon(document.type)
        const isSelected = selectedDocument?.id === document.id
        
        return (
          <Card
            key={document.id}
            className={cn(
              'cursor-pointer transition-all hover:shadow-sm',
              isSelected && 'ring-2 ring-primary'
            )}
            onClick={() => onDocumentSelect(document)}
            onMouseEnter={() => setHoveredDocument(document.id)}
            onMouseLeave={() => setHoveredDocument(null)}
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Icon className={cn('h-8 w-8 flex-shrink-0', getDocumentTypeColor(document.type))} />
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-medium text-sm truncate">{document.title}</h4>
                    {document.searchScore && (
                      <Badge variant="secondary" className="text-xs">
                        {Math.round(document.searchScore * 100)}% match
                      </Badge>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <User className="h-3 w-3" />
                      <span>{document.author.name}</span>
                    </div>
                    
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      <span>{formatDistanceToNow(document.updatedAt, { addSuffix: true })}</span>
                    </div>
                    
                    <span>{formatFileSize(document.size)}</span>
                    
                    <Badge variant="outline" className="text-xs">
                      {document.type}
                    </Badge>
                  </div>
                  
                  {document.tags.length > 0 && (
                    <div className="flex items-center gap-1 mt-2">
                      <Tag className="h-3 w-3 text-muted-foreground" />
                      <div className="flex gap-1">
                        {document.tags.slice(0, 3).map((tag) => (
                          <Badge
                            key={tag.id}
                            variant="outline"
                            className="text-xs"
                            style={{ borderColor: tag.color, color: tag.color }}
                          >
                            {tag.name}
                          </Badge>
                        ))}
                        {document.tags.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{document.tags.length - 3}
                          </Badge>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  {hoveredDocument === document.id && (
                    <>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={(e) => {
                          e.stopPropagation()
                          // Handle view
                        }}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={(e) => {
                          e.stopPropagation()
                          // Handle download
                        }}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                    </>
                  )}
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>
                        <Eye className="h-4 w-4 mr-2" />
                        View
                      </DropdownMenuItem>
                      
                      <DropdownMenuItem>
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </DropdownMenuItem>
                      
                      <DropdownMenuItem>
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </DropdownMenuItem>
                      
                      <DropdownMenuItem>
                        <Share className="h-4 w-4 mr-2" />
                        Share
                      </DropdownMenuItem>
                      
                      <DropdownMenuSeparator />
                      
                      <DropdownMenuItem 
                        onClick={() => onDocumentDelete(document.id)}
                        className="text-destructive"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )

  const renderGridView = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {sortedDocuments.map((document) => {
        const Icon = getDocumentIcon(document.type)
        const isSelected = selectedDocument?.id === document.id
        
        return (
          <Card
            key={document.id}
            className={cn(
              'cursor-pointer transition-all hover:shadow-md',
              isSelected && 'ring-2 ring-primary'
            )}
            onClick={() => onDocumentSelect(document)}
          >
            <CardContent className="p-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Icon className={cn('h-8 w-8', getDocumentTypeColor(document.type))} />
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <MoreHorizontal className="h-3 w-3" />
                      </Button>
                    </DropdownMenuTrigger>
                    
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>
                        <Eye className="h-4 w-4 mr-2" />
                        View
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        onClick={() => onDocumentDelete(document.id)}
                        className="text-destructive"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                
                <div>
                  <h4 className="font-medium text-sm line-clamp-2 mb-1">
                    {document.title}
                  </h4>
                  
                  <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
                    <Avatar className="h-4 w-4">
                      <AvatarImage src={document.author.avatar} />
                      <AvatarFallback className="text-xs">
                        {document.author.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="truncate">{document.author.name}</span>
                  </div>
                  
                  <div className="text-xs text-muted-foreground">
                    {formatDistanceToNow(document.updatedAt, { addSuffix: true })}
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="text-xs">
                    {document.type}
                  </Badge>
                  
                  <span className="text-xs text-muted-foreground">
                    {formatFileSize(document.size)}
                  </span>
                </div>
                
                {document.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {document.tags.slice(0, 2).map((tag) => (
                      <Badge
                        key={tag.id}
                        variant="outline"
                        className="text-xs"
                        style={{ borderColor: tag.color, color: tag.color }}
                      >
                        {tag.name}
                      </Badge>
                    ))}
                    {document.tags.length > 2 && (
                      <Badge variant="outline" className="text-xs">
                        +{document.tags.length - 2}
                      </Badge>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )

  const renderTreeView = () => (
    <div className="space-y-1">
      {/* Tree view implementation would go here */}
      <div className="text-center py-8 text-muted-foreground">
        <TreePine className="h-8 w-8 mx-auto mb-2 opacity-50" />
        <p className="text-sm">Tree view coming soon</p>
      </div>
    </div>
  )

  return (
    <ScrollArea className={cn('h-full', className)}>
      <div className="p-4">
        {sortedDocuments.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">No documents found</h3>
            <p className="text-sm">Try adjusting your search or filters</p>
          </div>
        ) : (
          <>
            {viewMode === 'list' && renderListView()}
            {viewMode === 'grid' && renderGridView()}
            {viewMode === 'tree' && renderTreeView()}
          </>
        )}
      </div>
    </ScrollArea>
  )
}
