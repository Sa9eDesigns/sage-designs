export interface Document {
  id: string
  title: string
  content: string
  type: DocumentType
  format: DocumentFormat
  size: number
  tags: DocumentTag[]
  author: User
  createdAt: Date
  updatedAt: Date
  lastAccessedAt?: Date
  version: number
  isPublic: boolean
  parentId?: string
  children?: Document[]
  metadata: DocumentMetadata
  embeddings?: number[]
  searchScore?: number
}

export type DocumentType = 'TEXT' | 'MARKDOWN' | 'CODE' | 'IMAGE' | 'PDF' | 'SPREADSHEET' | 'PRESENTATION' | 'AUDIO' | 'VIDEO' | 'ARCHIVE'

export type DocumentFormat = 'md' | 'txt' | 'pdf' | 'docx' | 'xlsx' | 'pptx' | 'jpg' | 'png' | 'mp4' | 'mp3' | 'zip' | 'json' | 'csv' | 'html'

export interface DocumentTag {
  id: string
  name: string
  color: string
  description?: string
  category?: string
}

export interface User {
  id: string
  name: string
  email: string
  avatar?: string
  role?: string
}

export interface DocumentMetadata {
  wordCount?: number
  readingTime?: number
  language?: string
  keywords?: string[]
  summary?: string
  extractedText?: string
  thumbnailUrl?: string
  originalFilename?: string
  mimeType?: string
  checksum?: string
  source?: string
  references?: string[]
  relatedDocuments?: string[]
}

export interface KnowledgeBaseProps {
  documents?: Document[]
  tags?: DocumentTag[]
  users?: User[]
  readOnly?: boolean
  showSearch?: boolean
  showFilters?: boolean
  showPreview?: boolean
  enableUpload?: boolean
  enableAIInsights?: boolean
  className?: string
  onDocumentSelect?: (document: Document) => void
  onDocumentUpload?: (files: File[]) => Promise<Document[]>
  onDocumentUpdate?: (documentId: string, updates: Partial<Document>) => Promise<Document>
  onDocumentDelete?: (documentId: string) => Promise<void>
  onTagCreate?: (tag: Omit<DocumentTag, 'id'>) => Promise<DocumentTag>
  onTagUpdate?: (tagId: string, updates: Partial<DocumentTag>) => Promise<DocumentTag>
  onTagDelete?: (tagId: string) => Promise<void>
  onSearch?: (query: string, filters: DocumentFilters) => Promise<Document[]>
  onError?: (error: Error) => void
}

export interface DocumentFilters {
  search: string
  type: DocumentType[]
  tags: string[]
  author: string[]
  dateRange: {
    from?: Date
    to?: Date
  }
  size: {
    min?: number
    max?: number
  }
  isPublic?: boolean
  hasContent?: boolean
  language?: string[]
}

export interface DocumentListProps {
  documents: Document[]
  selectedDocument?: Document
  viewMode: 'list' | 'grid' | 'tree'
  sortBy: 'title' | 'createdAt' | 'updatedAt' | 'size' | 'relevance'
  sortOrder: 'asc' | 'desc'
  onDocumentSelect: (document: Document) => void
  onDocumentUpdate: (documentId: string, updates: Partial<Document>) => void
  onDocumentDelete: (documentId: string) => void
  className?: string
}

export interface DocumentPreviewProps {
  document: Document
  showMetadata?: boolean
  showAIInsights?: boolean
  readOnly?: boolean
  onUpdate?: (updates: Partial<Document>) => void
  onClose?: () => void
  className?: string
}

export interface DocumentSearchProps {
  query: string
  filters: DocumentFilters
  suggestions: string[]
  isLoading: boolean
  onQueryChange: (query: string) => void
  onFiltersChange: (filters: DocumentFilters) => void
  onSearch: () => void
  onClear: () => void
  className?: string
}

export interface DocumentUploadProps {
  isOpen: boolean
  acceptedTypes: string[]
  maxFileSize: number
  maxFiles: number
  onUpload: (files: File[]) => Promise<void>
  onClose: () => void
  className?: string
}

export interface AIInsight {
  id: string
  type: 'summary' | 'keywords' | 'sentiment' | 'topics' | 'questions' | 'related'
  title: string
  content: string
  confidence: number
  createdAt: Date
}

export interface DocumentAIInsightsProps {
  document: Document
  insights: AIInsight[]
  isLoading: boolean
  onGenerateInsights: () => void
  onInsightAction: (insight: AIInsight, action: string) => void
  className?: string
}

export interface DocumentTagsProps {
  tags: DocumentTag[]
  selectedTags: string[]
  onTagSelect: (tagId: string) => void
  onTagCreate: (tag: Omit<DocumentTag, 'id'>) => void
  onTagUpdate: (tagId: string, updates: Partial<DocumentTag>) => void
  onTagDelete: (tagId: string) => void
  className?: string
}

export interface DocumentProvider {
  getDocuments: (filters?: Partial<DocumentFilters>) => Promise<Document[]>
  getDocument: (documentId: string) => Promise<Document>
  createDocument: (document: Omit<Document, 'id' | 'createdAt' | 'updatedAt' | 'version'>) => Promise<Document>
  updateDocument: (documentId: string, updates: Partial<Document>) => Promise<Document>
  deleteDocument: (documentId: string) => Promise<void>
  uploadFiles: (files: File[]) => Promise<Document[]>
  searchDocuments: (query: string, filters?: DocumentFilters) => Promise<Document[]>
  generateEmbeddings: (content: string) => Promise<number[]>
  findSimilarDocuments: (documentId: string, limit?: number) => Promise<Document[]>
  extractText: (file: File) => Promise<string>
  generateSummary: (content: string) => Promise<string>
  extractKeywords: (content: string) => Promise<string[]>
  analyzeSentiment: (content: string) => Promise<{ score: number; label: string }>
  getTags: () => Promise<DocumentTag[]>
  createTag: (tag: Omit<DocumentTag, 'id'>) => Promise<DocumentTag>
  updateTag: (tagId: string, updates: Partial<DocumentTag>) => Promise<DocumentTag>
  deleteTag: (tagId: string) => Promise<void>
}

export interface DocumentViewerProps {
  document: Document
  viewMode: 'read' | 'edit'
  showToolbar?: boolean
  showComments?: boolean
  onModeChange?: (mode: 'read' | 'edit') => void
  onContentChange?: (content: string) => void
  onSave?: () => void
  className?: string
}

export interface DocumentComment {
  id: string
  content: string
  author: User
  createdAt: Date
  updatedAt?: Date
  position?: {
    start: number
    end: number
    text: string
  }
  replies?: DocumentComment[]
  isResolved?: boolean
}

export interface DocumentVersion {
  id: string
  documentId: string
  version: number
  content: string
  author: User
  createdAt: Date
  changeLog?: string
  size: number
}

export interface DocumentAnalytics {
  documentId: string
  views: number
  downloads: number
  shares: number
  averageReadingTime: number
  popularSections: Array<{
    section: string
    views: number
  }>
  userEngagement: Array<{
    userId: string
    timeSpent: number
    lastAccessed: Date
  }>
}
