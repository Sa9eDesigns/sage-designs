import puppeteer, { Browser, Page } from 'puppeteer'
import { WebBrowsingConfig, BrowserSession, ScrapeOptions, ScreenshotOptions, WebPageContent, WebBrowsingError } from './types'
import { ContentExtractor } from './content-extractor'
import { RateLimiter } from './rate-limiter'

export class BrowserlessClient {
  private config: WebBrowsingConfig['browserless']
  private contentExtractor: ContentExtractor
  private rateLimiter: RateLimiter
  private activeSessions = new Map<string, { browser: Browser; page: Page }>()

  constructor(config: WebBrowsingConfig) {
    this.config = config.browserless
    this.contentExtractor = new ContentExtractor()
    this.rateLimiter = new RateLimiter(
      config.scraping.rateLimit.requests,
      config.scraping.rateLimit.window
    )
  }

  async createSession(options: {
    viewport?: { width: number; height: number }
    userAgent?: string
    timeout?: number
  } = {}): Promise<BrowserSession> {
    await this.rateLimiter.checkLimit()

    try {
      const browser = await puppeteer.connect({
        browserWSEndpoint: `${this.config.endpoint}?token=${this.config.token}`,
        timeout: this.config.timeout,
      })

      const page = await browser.newPage()

      // Configure page
      if (options.viewport) {
        await page.setViewport(options.viewport)
      }

      if (options.userAgent) {
        await page.setUserAgent(options.userAgent)
      }

      // Set timeout
      page.setDefaultTimeout(options.timeout || this.config.timeout)

      const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      
      this.activeSessions.set(sessionId, { browser, page })

      const session: BrowserSession = {
        id: sessionId,
        url: 'about:blank',
        title: 'New Session',
        isActive: true,
        createdAt: new Date(),
        lastActivity: new Date(),
        viewport: options.viewport || { width: 1920, height: 1080 },
        userAgent: options.userAgent || 'Mozilla/5.0 (compatible; SAGE Designs/1.0)',
        cookies: [],
        history: [],
      }

      return session
    } catch (error) {
      throw new WebBrowsingError(
        `Failed to create browser session: ${error instanceof Error ? error.message : 'Unknown error'}`,
        { cause: error }
      )
    }
  }

  async closeSession(sessionId: string): Promise<void> {
    const session = this.activeSessions.get(sessionId)
    if (!session) {
      throw new WebBrowsingError(`Session ${sessionId} not found`)
    }

    try {
      await session.page.close()
      await session.browser.close()
      this.activeSessions.delete(sessionId)
    } catch (error) {
      console.error(`Error closing session ${sessionId}:`, error)
      this.activeSessions.delete(sessionId)
    }
  }

  async navigate(sessionId: string, url: string): Promise<void> {
    const session = this.activeSessions.get(sessionId)
    if (!session) {
      throw new WebBrowsingError(`Session ${sessionId} not found`)
    }

    await this.rateLimiter.checkLimit()

    try {
      const response = await session.page.goto(url, {
        waitUntil: 'networkidle2',
        timeout: this.config.timeout,
      })

      if (!response) {
        throw new WebBrowsingError(`Failed to navigate to ${url}`)
      }

      if (!response.ok()) {
        throw new WebBrowsingError(
          `HTTP ${response.status()}: ${response.statusText()}`,
          { cause: { statusCode: response.status(), url } }
        )
      }
    } catch (error) {
      if (error instanceof WebBrowsingError) {
        throw error
      }
      throw new WebBrowsingError(
        `Navigation failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        { cause: error }
      )
    }
  }

  async scrapeUrl(url: string, options: ScrapeOptions = {}): Promise<WebPageContent> {
    await this.rateLimiter.checkLimit()

    let sessionId: string | null = null
    
    try {
      // Create temporary session for scraping
      const session = await this.createSession({
        viewport: { width: 1920, height: 1080 },
        userAgent: options.userAgent,
        timeout: options.timeout,
      })
      
      sessionId = session.id
      const { page } = this.activeSessions.get(sessionId)!

      // Set headers if provided
      if (options.headers) {
        await page.setExtraHTTPHeaders(options.headers)
      }

      // Set cookies if provided
      if (options.cookies) {
        await page.setCookie(...options.cookies.map(cookie => ({
          name: cookie.name,
          value: cookie.value,
          domain: cookie.domain,
          path: cookie.path,
          expires: cookie.expires ? Math.floor(cookie.expires.getTime() / 1000) : undefined,
          httpOnly: cookie.httpOnly,
          secure: cookie.secure,
          sameSite: cookie.sameSite,
        })))
      }

      // Navigate to URL
      await this.navigate(sessionId, url)

      // Wait for additional content if specified
      if (options.waitFor) {
        if (typeof options.waitFor === 'string') {
          await page.waitForSelector(options.waitFor, { timeout: options.timeout })
        } else {
          await page.waitForTimeout(options.waitFor)
        }
      }

      // Extract content
      const content = await this.extractPageContent(page, options)
      
      return content
    } catch (error) {
      if (error instanceof WebBrowsingError) {
        throw error
      }
      throw new WebBrowsingError(
        `Scraping failed for ${url}: ${error instanceof Error ? error.message : 'Unknown error'}`,
        { cause: error }
      )
    } finally {
      // Clean up session
      if (sessionId) {
        try {
          await this.closeSession(sessionId)
        } catch (error) {
          console.error('Error cleaning up scraping session:', error)
        }
      }
    }
  }

  async takeScreenshot(url: string, options: ScreenshotOptions = {}): Promise<string> {
    await this.rateLimiter.checkLimit()

    let sessionId: string | null = null
    
    try {
      const session = await this.createSession({
        viewport: { width: options.width || 1920, height: options.height || 1080 },
      })
      
      sessionId = session.id
      const { page } = this.activeSessions.get(sessionId)!

      await this.navigate(sessionId, url)

      let screenshotOptions: any = {
        type: options.format || 'png',
        fullPage: options.fullPage || false,
        encoding: 'base64',
      }

      if (options.quality && (options.format === 'jpeg' || options.format === 'webp')) {
        screenshotOptions.quality = options.quality
      }

      if (options.clip) {
        screenshotOptions.clip = options.clip
      }

      let screenshot: string

      if (options.selector) {
        const element = await page.$(options.selector)
        if (!element) {
          throw new WebBrowsingError(`Element not found: ${options.selector}`)
        }
        screenshot = await element.screenshot(screenshotOptions) as string
      } else {
        screenshot = await page.screenshot(screenshotOptions) as string
      }

      return `data:image/${options.format || 'png'};base64,${screenshot}`
    } catch (error) {
      if (error instanceof WebBrowsingError) {
        throw error
      }
      throw new WebBrowsingError(
        `Screenshot failed for ${url}: ${error instanceof Error ? error.message : 'Unknown error'}`,
        { cause: error }
      )
    } finally {
      if (sessionId) {
        try {
          await this.closeSession(sessionId)
        } catch (error) {
          console.error('Error cleaning up screenshot session:', error)
        }
      }
    }
  }

  async interact(sessionId: string, action: {
    type: 'click' | 'type' | 'select' | 'hover' | 'scroll' | 'wait'
    selector?: string
    value?: string | number
    options?: Record<string, any>
  }): Promise<any> {
    const session = this.activeSessions.get(sessionId)
    if (!session) {
      throw new WebBrowsingError(`Session ${sessionId} not found`)
    }

    const { page } = session

    try {
      switch (action.type) {
        case 'click':
          if (!action.selector) throw new WebBrowsingError('Selector required for click action')
          await page.click(action.selector, action.options)
          break

        case 'type':
          if (!action.selector || action.value === undefined) {
            throw new WebBrowsingError('Selector and value required for type action')
          }
          await page.type(action.selector, String(action.value), action.options)
          break

        case 'select':
          if (!action.selector || action.value === undefined) {
            throw new WebBrowsingError('Selector and value required for select action')
          }
          await page.select(action.selector, String(action.value))
          break

        case 'hover':
          if (!action.selector) throw new WebBrowsingError('Selector required for hover action')
          await page.hover(action.selector)
          break

        case 'scroll':
          if (action.selector) {
            await page.evaluate((selector) => {
              const element = document.querySelector(selector)
              if (element) element.scrollIntoView()
            }, action.selector)
          } else {
            await page.evaluate((options) => {
              window.scrollBy(options.x || 0, options.y || 0)
            }, action.options || {})
          }
          break

        case 'wait':
          if (action.selector) {
            await page.waitForSelector(action.selector, action.options)
          } else if (typeof action.value === 'number') {
            await page.waitForTimeout(action.value)
          }
          break

        default:
          throw new WebBrowsingError(`Unknown action type: ${action.type}`)
      }
    } catch (error) {
      if (error instanceof WebBrowsingError) {
        throw error
      }
      throw new WebBrowsingError(
        `Interaction failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        { cause: error }
      )
    }
  }

  private async extractPageContent(page: Page, options: ScrapeOptions): Promise<WebPageContent> {
    const url = page.url()
    
    // Get basic page info
    const title = await page.title()
    const html = await page.content()

    // Extract metadata and content
    const extractedData = await page.evaluate(() => {
      return {
        metadata: this.extractMetadata(),
        links: this.extractLinks(),
        images: this.extractImages(),
        structuredData: this.extractStructuredData(),
      }
    })

    // Clean and process content
    const cleanText = this.contentExtractor.extractCleanText(html)
    const content = this.contentExtractor.extractMainContent(html)

    // Take screenshot if requested
    let screenshot: string | undefined
    if (options.screenshot) {
      screenshot = await page.screenshot({
        type: 'png',
        fullPage: options.fullPage || false,
        encoding: 'base64',
      }) as string
      screenshot = `data:image/png;base64,${screenshot}`
    }

    return {
      url,
      title,
      content,
      cleanText,
      html,
      metadata: extractedData.metadata,
      links: extractedData.links,
      images: extractedData.images,
      extractedData: extractedData.structuredData,
      screenshot,
      timestamp: new Date(),
    }
  }

  async cleanup(): Promise<void> {
    const sessionIds = Array.from(this.activeSessions.keys())
    await Promise.all(sessionIds.map(id => this.closeSession(id)))
  }
}
