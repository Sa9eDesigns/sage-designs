import { WebSearchResult, WebPageContent, BrowserSession } from '@/lib/web-browsing/types'

export interface WebBrowserViewerProps {
  sessionId?: string
  initialUrl?: string
  width?: number
  height?: number
  showControls?: boolean
  showAddressBar?: boolean
  allowNavigation?: boolean
  onNavigate?: (url: string) => void
  onPageLoad?: (content: WebPageContent) => void
  onError?: (error: Error) => void
  className?: string
}

export interface SearchResultsDisplayProps {
  results: WebSearchResult[]
  query: string
  isLoading?: boolean
  onResultClick?: (result: WebSearchResult) => void
  onResultScrape?: (result: WebSearchResult) => void
  onResultScreenshot?: (result: WebSearchResult) => void
  showPreviews?: boolean
  showActions?: boolean
  className?: string
}

export interface WebContentPreviewProps {
  content?: WebPageContent
  isOpen: boolean
  onClose: () => void
  showMetadata?: boolean
  showScreenshot?: boolean
  showLinks?: boolean
  showImages?: boolean
  allowEdit?: boolean
  onSave?: (content: WebPageContent) => void
  className?: string
}

export interface WebSearchInterfaceProps {
  onSearch?: (query: string, options: WebSearchOptions) => void
  onClear?: () => void
  isLoading?: boolean
  placeholder?: string
  showFilters?: boolean
  showEngineSelector?: boolean
  defaultEngine?: 'google' | 'bing' | 'duckduckgo'
  className?: string
}

export interface WebSearchOptions {
  engine?: 'google' | 'bing' | 'duckduckgo'
  maxResults?: number
  timeRange?: 'hour' | 'day' | 'week' | 'month' | 'year'
  type?: 'web' | 'images' | 'videos' | 'news'
  safeSearch?: boolean
  language?: string
  region?: string
}

export interface AutomationControlsProps {
  tasks: WebAutomationTask[]
  onTaskCreate?: () => void
  onTaskEdit?: (task: WebAutomationTask) => void
  onTaskDelete?: (taskId: string) => void
  onTaskRun?: (taskId: string) => void
  onTaskStop?: (taskId: string) => void
  className?: string
}

export interface WebAutomationTask {
  id: string
  name: string
  description: string
  url: string
  steps: AutomationStep[]
  schedule?: {
    type: 'once' | 'interval' | 'cron'
    value: string | number
  }
  isActive: boolean
  lastRun?: Date
  nextRun?: Date
  status: 'idle' | 'running' | 'completed' | 'failed'
}

export interface AutomationStep {
  id: string
  type: 'navigate' | 'click' | 'type' | 'select' | 'wait' | 'extract' | 'screenshot'
  selector?: string
  value?: string
  timeout?: number
  description: string
}

export interface ScreenInteractionProps {
  sessionId: string
  screenshot?: string
  width: number
  height: number
  onInteraction?: (interaction: ScreenInteraction) => void
  showCursor?: boolean
  allowInteraction?: boolean
  className?: string
}

export interface ScreenInteraction {
  type: 'click' | 'scroll' | 'hover' | 'drag'
  x: number
  y: number
  button?: 'left' | 'right' | 'middle'
  deltaX?: number
  deltaY?: number
  modifiers?: ('ctrl' | 'shift' | 'alt' | 'meta')[]
}

export interface WebMonitoringPanelProps {
  monitors: WebMonitor[]
  onMonitorCreate?: () => void
  onMonitorEdit?: (monitor: WebMonitor) => void
  onMonitorDelete?: (monitorId: string) => void
  onMonitorToggle?: (monitorId: string, active: boolean) => void
  className?: string
}

export interface WebMonitor {
  id: string
  name: string
  url: string
  selector?: string
  interval: number
  threshold: number
  isActive: boolean
  lastCheck?: Date
  lastChange?: Date
  changeCount: number
  status: 'active' | 'paused' | 'error'
  notifications: {
    webhook?: string
    email?: string
  }
}

export interface WebContentAnalysisProps {
  content: WebPageContent
  analysis?: WebContentAnalysisResult
  isLoading?: boolean
  onAnalyze?: (type: AnalysisType) => void
  showSummary?: boolean
  showSentiment?: boolean
  showTopics?: boolean
  showEntities?: boolean
  className?: string
}

export interface WebContentAnalysisResult {
  summary: string
  keyPoints: string[]
  sentiment: {
    score: number
    label: 'positive' | 'negative' | 'neutral'
  }
  topics: Array<{
    name: string
    confidence: number
  }>
  entities: Array<{
    name: string
    type: string
    confidence: number
  }>
  readability: {
    score: number
    level: string
  }
  wordCount: number
  readingTime: number
}

export type AnalysisType = 'summary' | 'sentiment' | 'topics' | 'entities' | 'readability' | 'all'

export interface WebBrowsingWorkspaceProps {
  initialQuery?: string
  showSearchResults?: boolean
  showBrowser?: boolean
  showContentPreview?: boolean
  showAutomation?: boolean
  showMonitoring?: boolean
  layout?: 'horizontal' | 'vertical' | 'grid'
  onLayoutChange?: (layout: string) => void
  className?: string
}

export interface BrowserNavigationProps {
  url: string
  canGoBack: boolean
  canGoForward: boolean
  isLoading: boolean
  onNavigate: (url: string) => void
  onBack: () => void
  onForward: () => void
  onRefresh: () => void
  onHome: () => void
  onBookmark?: () => void
  showBookmarks?: boolean
  className?: string
}

export interface WebBookmark {
  id: string
  title: string
  url: string
  favicon?: string
  tags: string[]
  createdAt: Date
  folder?: string
}

export interface WebBookmarksProps {
  bookmarks: WebBookmark[]
  onBookmarkClick: (bookmark: WebBookmark) => void
  onBookmarkEdit?: (bookmark: WebBookmark) => void
  onBookmarkDelete?: (bookmarkId: string) => void
  onFolderCreate?: (name: string) => void
  showFolders?: boolean
  className?: string
}

export interface WebHistoryProps {
  history: WebHistoryEntry[]
  onHistoryClick: (entry: WebHistoryEntry) => void
  onHistoryClear?: () => void
  onHistoryDelete?: (entryId: string) => void
  groupByDate?: boolean
  className?: string
}

export interface WebHistoryEntry {
  id: string
  title: string
  url: string
  visitedAt: Date
  favicon?: string
  visitCount: number
}

export interface WebSecurityPanelProps {
  url: string
  securityInfo: WebSecurityInfo
  onSecurityCheck?: () => void
  showCertificate?: boolean
  showPermissions?: boolean
  className?: string
}

export interface WebSecurityInfo {
  isSecure: boolean
  certificate?: {
    issuer: string
    validFrom: Date
    validTo: Date
    fingerprint: string
  }
  permissions: {
    camera: boolean
    microphone: boolean
    location: boolean
    notifications: boolean
    cookies: boolean
  }
  threats: Array<{
    type: string
    severity: 'low' | 'medium' | 'high'
    description: string
  }>
}
