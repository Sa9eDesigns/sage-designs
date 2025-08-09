export interface WebSearchRequest {
  query: string
  engine?: 'google' | 'bing' | 'duckduckgo'
  maxResults?: number
  language?: string
  region?: string
  safeSearch?: boolean
  timeRange?: 'hour' | 'day' | 'week' | 'month' | 'year'
  type?: 'web' | 'images' | 'videos' | 'news'
}

export interface WebSearchResult {
  id: string
  title: string
  url: string
  snippet: string
  displayUrl: string
  datePublished?: Date
  thumbnailUrl?: string
  source: string
  relevanceScore?: number
  metadata?: Record<string, any>
}

export interface WebPageContent {
  url: string
  title: string
  content: string
  cleanText: string
  html: string
  metadata: WebPageMetadata
  links: WebLink[]
  images: WebImage[]
  extractedData?: StructuredData
  screenshot?: string
  timestamp: Date
}

export interface WebPageMetadata {
  description?: string
  keywords?: string[]
  author?: string
  publishedDate?: Date
  modifiedDate?: Date
  language?: string
  charset?: string
  viewport?: string
  robots?: string
  canonical?: string
  ogTitle?: string
  ogDescription?: string
  ogImage?: string
  twitterCard?: string
  schema?: any[]
}

export interface WebLink {
  text: string
  url: string
  type: 'internal' | 'external'
  rel?: string
}

export interface WebImage {
  src: string
  alt?: string
  title?: string
  width?: number
  height?: number
}

export interface StructuredData {
  type: string
  data: Record<string, any>
}

export interface BrowserSession {
  id: string
  url: string
  title: string
  isActive: boolean
  createdAt: Date
  lastActivity: Date
  viewport: { width: number; height: number }
  userAgent: string
  cookies: BrowserCookie[]
  history: BrowserHistoryEntry[]
}

export interface BrowserCookie {
  name: string
  value: string
  domain: string
  path: string
  expires?: Date
  httpOnly: boolean
  secure: boolean
  sameSite?: 'Strict' | 'Lax' | 'None'
}

export interface BrowserHistoryEntry {
  url: string
  title: string
  timestamp: Date
  method: 'GET' | 'POST'
}

export interface WebAutomationTask {
  id: string
  name: string
  description: string
  steps: AutomationStep[]
  schedule?: AutomationSchedule
  isActive: boolean
  lastRun?: Date
  nextRun?: Date
  results: AutomationResult[]
}

export interface AutomationStep {
  id: string
  type: 'navigate' | 'click' | 'type' | 'select' | 'wait' | 'extract' | 'screenshot'
  selector?: string
  value?: string
  timeout?: number
  condition?: string
  description: string
}

export interface AutomationSchedule {
  type: 'once' | 'interval' | 'cron'
  interval?: number
  cron?: string
  timezone?: string
}

export interface AutomationResult {
  id: string
  taskId: string
  status: 'success' | 'error' | 'timeout'
  startTime: Date
  endTime: Date
  data?: any
  error?: string
  screenshots?: string[]
}

export interface WebBrowsingConfig {
  browserless: {
    endpoint: string
    token: string
    timeout: number
    maxConcurrent: number
  }
  search: {
    google?: {
      apiKey: string
      searchEngineId: string
    }
    bing?: {
      apiKey: string
    }
    duckduckgo?: {
      enabled: boolean
    }
  }
  scraping: {
    userAgent: string
    timeout: number
    maxRetries: number
    respectRobots: boolean
    rateLimit: {
      requests: number
      window: number
    }
  }
  security: {
    allowedDomains?: string[]
    blockedDomains?: string[]
    maxFileSize: number
    allowedFileTypes: string[]
    sanitizeContent: boolean
  }
  caching: {
    enabled: boolean
    ttl: number
    maxSize: number
  }
}

export interface WebBrowsingProvider {
  search: (request: WebSearchRequest) => Promise<WebSearchResult[]>
  scrape: (url: string, options?: ScrapeOptions) => Promise<WebPageContent>
  screenshot: (url: string, options?: ScreenshotOptions) => Promise<string>
  createSession: (options?: BrowserSessionOptions) => Promise<BrowserSession>
  closeSession: (sessionId: string) => Promise<void>
  navigate: (sessionId: string, url: string) => Promise<void>
  interact: (sessionId: string, action: BrowserAction) => Promise<any>
  extractData: (sessionId: string, selectors: Record<string, string>) => Promise<Record<string, any>>
  monitorPage: (url: string, options: MonitoringOptions) => Promise<string>
  stopMonitoring: (monitorId: string) => Promise<void>
}

export interface ScrapeOptions {
  waitFor?: string | number
  timeout?: number
  userAgent?: string
  headers?: Record<string, string>
  cookies?: BrowserCookie[]
  javascript?: boolean
  images?: boolean
  extractLinks?: boolean
  extractImages?: boolean
  extractStructuredData?: boolean
  screenshot?: boolean
  fullPage?: boolean
  selector?: string
}

export interface ScreenshotOptions {
  fullPage?: boolean
  selector?: string
  width?: number
  height?: number
  format?: 'png' | 'jpeg' | 'webp'
  quality?: number
  clip?: {
    x: number
    y: number
    width: number
    height: number
  }
}

export interface BrowserSessionOptions {
  viewport?: { width: number; height: number }
  userAgent?: string
  timeout?: number
  headless?: boolean
  devtools?: boolean
}

export interface BrowserAction {
  type: 'click' | 'type' | 'select' | 'hover' | 'scroll' | 'wait' | 'evaluate'
  selector?: string
  value?: string | number
  options?: Record<string, any>
}

export interface MonitoringOptions {
  interval: number
  selector?: string
  threshold?: number
  webhook?: string
  email?: string
  maxRuns?: number
}

export interface WebSearchFilters {
  dateRange?: {
    from?: Date
    to?: Date
  }
  domain?: string[]
  language?: string[]
  fileType?: string[]
  safeSearch?: boolean
  region?: string
}

export interface WebContentAnalysis {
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

export interface WebBrowsingError extends Error {
  code: 'TIMEOUT' | 'BLOCKED' | 'NOT_FOUND' | 'RATE_LIMITED' | 'INVALID_URL' | 'NETWORK_ERROR'
  url?: string
  statusCode?: number
  retryAfter?: number
}
