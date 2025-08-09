'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Search, 
  Plus, 
  FileText, 
  File, 
  Image, 
  Code,
  ExternalLink,
  Download,
  MoreHorizontal
} from 'lucide-react'

// Mock documents data
const mockDocuments = [
  {
    id: '1',
    title: 'Project Requirements',
    type: 'TEXT',
    size: 15420,
    createdAt: '2024-01-10T09:00:00Z',
    updatedAt: '2024-01-12T14:30:00Z',
  },
  {
    id: '2',
    title: 'API Documentation',
    type: 'MARKDOWN',
    size: 8750,
    createdAt: '2024-01-08T11:15:00Z',
    updatedAt: '2024-01-11T16:45:00Z',
  },
  {
    id: '3',
    title: 'Database Schema',
    type: 'CODE',
    size: 3200,
    createdAt: '2024-01-09T10:30:00Z',
    updatedAt: '2024-01-09T10:30:00Z',
  },
  {
    id: '4',
    title: 'UI Mockups',
    type: 'IMAGE',
    size: 2100000,
    createdAt: '2024-01-07T15:20:00Z',
    updatedAt: '2024-01-07T15:20:00Z',
  },
  {
    id: '5',
    title: 'Meeting Notes - Jan 12',
    type: 'TEXT',
    size: 4800,
    createdAt: '2024-01-12T14:00:00Z',
    updatedAt: '2024-01-12T16:30:00Z',
  },
]

export function KnowledgeBase() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedDocument, setSelectedDocument] = useState<string | null>(null)

  const getDocumentIcon = (type: string) => {
    switch (type) {
      case 'CODE':
        return Code
      case 'IMAGE':
        return Image
      case 'MARKDOWN':
        return FileText
      default:
        return File
    }
  }

  const getDocumentTypeColor = (type: string) => {
    switch (type) {
      case 'CODE':
        return 'border-blue-500 text-blue-600'
      case 'IMAGE':
        return 'border-purple-500 text-purple-600'
      case 'MARKDOWN':
        return 'border-green-500 text-green-600'
      case 'PDF':
        return 'border-red-500 text-red-600'
      default:
        return 'border-gray-500 text-gray-600'
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
  }

  const filteredDocuments = mockDocuments.filter(doc =>
    doc.title.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-2">
      {/* Search and Add */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-3 w-3 text-muted-foreground" />
          <Input
            placeholder="Search documents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-7 h-8 text-xs"
          />
        </div>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {/* Document Type Filters */}
      <div className="flex gap-1 text-xs overflow-x-auto">
        {['All', 'TEXT', 'CODE', 'IMAGE', 'MARKDOWN', 'PDF'].map((type) => (
          <Button
            key={type}
            variant="ghost"
            size="sm"
            className="h-6 px-2 text-xs flex-shrink-0"
          >
            {type}
          </Button>
        ))}
      </div>

      {/* Documents List */}
      <ScrollArea className="h-[350px]">
        <div className="space-y-2">
          {filteredDocuments.map((doc) => {
            const Icon = getDocumentIcon(doc.type)
            const isSelected = selectedDocument === doc.id

            return (
              <Card
                key={doc.id}
                className={`p-3 cursor-pointer hover:bg-muted/50 transition-colors ${
                  isSelected ? 'ring-2 ring-primary' : ''
                }`}
                onClick={() => setSelectedDocument(doc.id)}
              >
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <Icon className="h-4 w-4 mt-0.5 flex-shrink-0 text-muted-foreground" />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm truncate">{doc.title}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge
                          variant="outline"
                          className={`text-xs ${getDocumentTypeColor(doc.type)}`}
                        >
                          {doc.type}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {formatFileSize(doc.size)}
                        </span>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-4 w-4 p-0 opacity-0 group-hover:opacity-100"
                      onClick={(e) => {
                        e.stopPropagation()
                        // Handle document actions
                      }}
                    >
                      <MoreHorizontal className="h-3 w-3" />
                    </Button>
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>
                      Updated {new Date(doc.updatedAt).toLocaleDateString()}
                    </span>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-5 w-5 p-0"
                        onClick={(e) => {
                          e.stopPropagation()
                          // Handle download
                        }}
                      >
                        <Download className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-5 w-5 p-0"
                        onClick={(e) => {
                          e.stopPropagation()
                          // Handle external link
                        }}
                      >
                        <ExternalLink className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            )
          })}

          {filteredDocuments.length === 0 && (
            <div className="text-center py-8">
              <FileText className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No documents found</p>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Quick Actions */}
      <div className="space-y-1">
        <Button variant="outline" size="sm" className="w-full h-7 text-xs justify-start">
          <Plus className="h-3 w-3 mr-2" />
          Upload Document
        </Button>
        <Button variant="outline" size="sm" className="w-full h-7 text-xs justify-start">
          <FileText className="h-3 w-3 mr-2" />
          Create Note
        </Button>
        <Button variant="outline" size="sm" className="w-full h-7 text-xs justify-start">
          <ExternalLink className="h-3 w-3 mr-2" />
          Add Web Link
        </Button>
      </div>
    </div>
  )
}
