import { BrowserlessClient } from './browserless-client'
import { SearchEngineClient } from './search-engines'
import { ContentExtractor } from './content-extractor'
import { 
  WebBrowsingConfig, 
  WebSearchRequest, 
  WebSearchResult, 
  WebPageContent, 
  ScrapeOptions, 
  ScreenshotOptions,
  BrowserSession,
  BrowserAction,
  MonitoringOptions,
  WebContentAnalysis,
  WebBrowsingProvider as IWebBrowsingProvider
} from './types'

export class WebBrowsingProvider implements IWebBrowsingProvider {
  private static instance: WebBrowsingProvider
  private browserlessClient: BrowserlessClient
  private searchClient: SearchEngineClient
  private contentExtractor: ContentExtractor
  private config: WebBrowsingConfig
  private cache = new Map<string, { data: any; timestamp: number }>()
  private monitors = new Map<string, NodeJS.Timeout>()

  private constructor(config: WebBrowsingConfig) {
    this.config = config
    this.browserlessClient = new BrowserlessClient(config)
    this.searchClient = new SearchEngineClient(config.search)
    this.contentExtractor = new ContentExtractor()
  }

  static getInstance(config?: WebBrowsingConfig): WebBrowsingProvider {
    if (!WebBrowsingProvider.instance) {
      if (!config) {
        throw new Error('WebBrowsingProvider must be initialized with config')
      }
      WebBrowsingProvider.instance = new WebBrowsingProvider(config)
    }
    return WebBrowsingProvider.instance
  }

  async search(request: WebSearchRequest): Promise<WebSearchResult[]> {
    const cacheKey = `search:${JSON.stringify(request)}`
    
    if (this.config.caching.enabled) {
      const cached = this.getFromCache(cacheKey)
      if (cached) {
        return cached
      }
    }

    try {
      this.validateSearchRequest(request)
      const results = await this.searchClient.search(request)
      
      if (this.config.caching.enabled) {
        this.setCache(cacheKey, results)
      }
      
      return results
    } catch (error) {
      throw new Error(`Search failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  async scrape(url: string, options: ScrapeOptions = {}): Promise<WebPageContent> {
    const cacheKey = `scrape:${url}:${JSON.stringify(options)}`
    
    if (this.config.caching.enabled && !options.screenshot) {
      const cached = this.getFromCache(cacheKey)
      if (cached) {
        return cached
      }
    }

    try {
      this.validateUrl(url)
      const content = await this.browserlessClient.scrapeUrl(url, options)
      
      if (this.config.caching.enabled && !options.screenshot) {
        this.setCache(cacheKey, content)
      }
      
      return content
    } catch (error) {
      throw new Error(`Scraping failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  async screenshot(url: string, options: ScreenshotOptions = {}): Promise<string> {
    try {
      this.validateUrl(url)
      return await this.browserlessClient.takeScreenshot(url, options)
    } catch (error) {
      throw new Error(`Screenshot failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  async createSession(options: { viewport?: { width: number; height: number }; userAgent?: string; timeout?: number } = {}): Promise<BrowserSession> {
    try {
      return await this.browserlessClient.createSession(options)
    } catch (error) {
      throw new Error(`Session creation failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  async closeSession(sessionId: string): Promise<void> {
    try {
      await this.browserlessClient.closeSession(sessionId)
    } catch (error) {
      throw new Error(`Session closure failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  async navigate(sessionId: string, url: string): Promise<void> {
    try {
      this.validateUrl(url)
      await this.browserlessClient.navigate(sessionId, url)
    } catch (error) {
      throw new Error(`Navigation failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  async interact(sessionId: string, action: BrowserAction): Promise<any> {
    try {
      return await this.browserlessClient.interact(sessionId, action)
    } catch (error) {
      throw new Error(`Interaction failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  async extractData(sessionId: string, selectors: Record<string, string>): Promise<Record<string, any>> {
    // Implementation would use the browser session to extract data using selectors
    throw new Error('Not implemented')
  }

  async monitorPage(url: string, options: MonitoringOptions): Promise<string> {
    const monitorId = `monitor_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    
    try {
      this.validateUrl(url)
      
      // Get initial content
      let previousContent = await this.scrape(url, { 
        selector: options.selector,
        screenshot: false 
      })
      
      let runCount = 0
      
      const monitor = setInterval(async () => {
        try {
          runCount++
          
          if (options.maxRuns && runCount > options.maxRuns) {
            this.stopMonitoring(monitorId)
            return
          }
          
          const currentContent = await this.scrape(url, { 
            selector: options.selector,
            screenshot: false 
          })
          
          const similarity = this.calculateSimilarity(
            previousContent.cleanText, 
            currentContent.cleanText
          )
          
          if (similarity < (1 - options.threshold)) {
            // Content has changed significantly
            await this.notifyChange(monitorId, url, {
              previousContent: previousContent.cleanText.substring(0, 500),
              currentContent: currentContent.cleanText.substring(0, 500),
              similarity,
              timestamp: new Date().toISOString(),
            }, options)
            
            previousContent = currentContent
          }
        } catch (error) {
          console.error(`Monitor ${monitorId} error:`, error)
        }
      }, options.interval * 1000)
      
      this.monitors.set(monitorId, monitor)
      
      return monitorId
    } catch (error) {
      throw new Error(`Monitoring setup failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  async stopMonitoring(monitorId: string): Promise<void> {
    const monitor = this.monitors.get(monitorId)
    if (monitor) {
      clearInterval(monitor)
      this.monitors.delete(monitorId)
    }
  }

  async analyzeContent(content: string, options: { type?: string; includeAll?: boolean } = {}): Promise<WebContentAnalysis> {
    // This would integrate with AI services for content analysis
    // For now, return a mock analysis
    const wordCount = content.split(/\s+/).length
    const readingTime = Math.ceil(wordCount / 200) // Average reading speed
    
    return {
      summary: content.substring(0, 200) + '...',
      keyPoints: this.extractKeyPoints(content),
      sentiment: {
        score: 0.5,
        label: 'neutral',
      },
      topics: [
        { name: 'Technology', confidence: 0.8 },
        { name: 'Business', confidence: 0.6 },
      ],
      entities: [
        { name: 'Example Corp', type: 'Organization', confidence: 0.9 },
      ],
      readability: {
        score: 65,
        level: 'College',
      },
      wordCount,
      readingTime,
    }
  }

  private validateSearchRequest(request: WebSearchRequest): void {
    if (!request.query || request.query.trim().length === 0) {
      throw new Error('Search query cannot be empty')
    }
    
    if (request.maxResults && (request.maxResults < 1 || request.maxResults > 100)) {
      throw new Error('Max results must be between 1 and 100')
    }
  }

  private validateUrl(url: string): void {
    try {
      const urlObj = new URL(url)
      
      // Check allowed/blocked domains
      if (this.config.security.allowedDomains?.length) {
        const isAllowed = this.config.security.allowedDomains.some(domain => 
          urlObj.hostname.endsWith(domain)
        )
        if (!isAllowed) {
          throw new Error(`Domain ${urlObj.hostname} is not in allowed domains list`)
        }
      }
      
      if (this.config.security.blockedDomains?.length) {
        const isBlocked = this.config.security.blockedDomains.some(domain => 
          urlObj.hostname.endsWith(domain)
        )
        if (isBlocked) {
          throw new Error(`Domain ${urlObj.hostname} is blocked`)
        }
      }
      
      // Check protocol
      if (!['http:', 'https:'].includes(urlObj.protocol)) {
        throw new Error(`Unsupported protocol: ${urlObj.protocol}`)
      }
    } catch (error) {
      if (error instanceof Error && error.message.includes('Invalid URL')) {
        throw new Error(`Invalid URL: ${url}`)
      }
      throw error
    }
  }

  private getFromCache(key: string): any | null {
    if (!this.config.caching.enabled) return null
    
    const cached = this.cache.get(key)
    if (!cached) return null
    
    const isExpired = Date.now() - cached.timestamp > this.config.caching.ttl
    if (isExpired) {
      this.cache.delete(key)
      return null
    }
    
    return cached.data
  }

  private setCache(key: string, data: any): void {
    if (!this.config.caching.enabled) return
    
    // Check cache size limit
    if (this.cache.size >= this.config.caching.maxSize) {
      // Remove oldest entries
      const entries = Array.from(this.cache.entries())
      entries.sort((a, b) => a[1].timestamp - b[1].timestamp)
      const toRemove = entries.slice(0, Math.floor(this.config.caching.maxSize * 0.2))
      toRemove.forEach(([key]) => this.cache.delete(key))
    }
    
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
    })
  }

  private calculateSimilarity(text1: string, text2: string): number {
    // Simple similarity calculation using Jaccard index
    const words1 = new Set(text1.toLowerCase().split(/\s+/))
    const words2 = new Set(text2.toLowerCase().split(/\s+/))
    
    const intersection = new Set([...words1].filter(x => words2.has(x)))
    const union = new Set([...words1, ...words2])
    
    return intersection.size / union.size
  }

  private async notifyChange(
    monitorId: string, 
    url: string, 
    change: any, 
    options: MonitoringOptions
  ): Promise<void> {
    const notification = {
      monitorId,
      url,
      change,
      timestamp: new Date().toISOString(),
    }
    
    // Send webhook notification
    if (options.webhook) {
      try {
        await fetch(options.webhook, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(notification),
        })
      } catch (error) {
        console.error('Webhook notification failed:', error)
      }
    }
    
    // Send email notification (would integrate with email service)
    if (options.email) {
      console.log('Email notification would be sent to:', options.email)
    }
  }

  private extractKeyPoints(content: string): string[] {
    // Simple key point extraction - in production, this would use NLP
    const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 20)
    return sentences.slice(0, 5).map(s => s.trim())
  }

  async cleanup(): Promise<void> {
    // Stop all monitors
    for (const [monitorId] of this.monitors) {
      await this.stopMonitoring(monitorId)
    }
    
    // Clear cache
    this.cache.clear()
    
    // Cleanup browserless client
    await this.browserlessClient.cleanup()
  }
}
