import axios from 'axios'
import * as cheerio from 'cheerio'
import { URL } from 'url'

export interface SearchResult {
  title: string
  url: string
  snippet: string
  displayUrl: string
  favicon?: string
}

export interface WebPageContent {
  title: string
  content: string
  url: string
  metadata: {
    description?: string
    keywords?: string[]
    author?: string
    publishedDate?: string
    language?: string
  }
  links: Array<{
    text: string
    url: string
    type: 'internal' | 'external'
  }>
  images: Array<{
    src: string
    alt: string
    title?: string
  }>
}

export interface SearchOptions {
  query: string
  count?: number
  offset?: number
  language?: string
  region?: string
  safeSearch?: 'off' | 'moderate' | 'strict'
}

export class WebService {
  private static readonly SEARCH_API_KEY = process.env.GOOGLE_SEARCH_API_KEY
  private static readonly SEARCH_ENGINE_ID = process.env.GOOGLE_SEARCH_ENGINE_ID
  private static readonly USER_AGENT = 'Mozilla/5.0 (compatible; SAGE Designs/1.0; +https://sagedesigns.ai)'

  /**
   * Search the web using Google Custom Search API
   */
  static async searchWeb(options: SearchOptions): Promise<SearchResult[]> {
    if (!this.SEARCH_API_KEY || !this.SEARCH_ENGINE_ID) {
      throw new Error('Google Search API credentials not configured')
    }

    try {
      const { query, count = 10, offset = 0, language = 'en', region = 'us', safeSearch = 'moderate' } = options

      const response = await axios.get('https://www.googleapis.com/customsearch/v1', {
        params: {
          key: this.SEARCH_API_KEY,
          cx: this.SEARCH_ENGINE_ID,
          q: query,
          num: Math.min(count, 10), // Google API limit
          start: offset + 1,
          lr: `lang_${language}`,
          gl: region,
          safe: safeSearch,
        },
        timeout: 10000,
      })

      const results: SearchResult[] = []
      
      if (response.data.items) {
        for (const item of response.data.items) {
          results.push({
            title: item.title,
            url: item.link,
            snippet: item.snippet,
            displayUrl: item.displayLink,
            favicon: item.pagemap?.cse_image?.[0]?.src,
          })
        }
      }

      return results
    } catch (error) {
      console.error('Web search error:', error)
      throw new Error('Failed to search the web')
    }
  }

  /**
   * Fetch and parse web page content
   */
  static async fetchWebPage(url: string): Promise<WebPageContent> {
    try {
      // Validate URL
      const parsedUrl = new URL(url)
      if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
        throw new Error('Invalid URL protocol')
      }

      const response = await axios.get(url, {
        headers: {
          'User-Agent': this.USER_AGENT,
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.5',
          'Accept-Encoding': 'gzip, deflate',
          'Connection': 'keep-alive',
        },
        timeout: 15000,
        maxContentLength: 10 * 1024 * 1024, // 10MB limit
        validateStatus: (status) => status < 400,
      })

      const $ = cheerio.load(response.data)
      
      // Remove script and style elements
      $('script, style, nav, footer, aside, .advertisement, .ads').remove()

      // Extract metadata
      const title = $('title').text().trim() || $('h1').first().text().trim() || 'Untitled'
      const description = $('meta[name="description"]').attr('content') || 
                         $('meta[property="og:description"]').attr('content') || ''
      const keywords = $('meta[name="keywords"]').attr('content')?.split(',').map(k => k.trim()) || []
      const author = $('meta[name="author"]').attr('content') || 
                    $('meta[property="article:author"]').attr('content') || ''
      const publishedDate = $('meta[property="article:published_time"]').attr('content') || 
                           $('meta[name="date"]').attr('content') || ''
      const language = $('html').attr('lang') || 'en'

      // Extract main content
      let content = ''
      const contentSelectors = [
        'main',
        'article',
        '.content',
        '.post-content',
        '.entry-content',
        '#content',
        '.main-content',
        'body'
      ]

      for (const selector of contentSelectors) {
        const element = $(selector).first()
        if (element.length && element.text().trim().length > content.length) {
          content = element.text().trim()
        }
      }

      // Clean up content
      content = content
        .replace(/\s+/g, ' ')
        .replace(/\n\s*\n/g, '\n')
        .trim()

      // Extract links
      const links: WebPageContent['links'] = []
      $('a[href]').each((_, element) => {
        const $link = $(element)
        const href = $link.attr('href')
        const text = $link.text().trim()
        
        if (href && text && href !== '#') {
          try {
            const linkUrl = new URL(href, url)
            const isInternal = linkUrl.hostname === parsedUrl.hostname
            
            links.push({
              text,
              url: linkUrl.href,
              type: isInternal ? 'internal' : 'external',
            })
          } catch {
            // Skip invalid URLs
          }
        }
      })

      // Extract images
      const images: WebPageContent['images'] = []
      $('img[src]').each((_, element) => {
        const $img = $(element)
        const src = $img.attr('src')
        const alt = $img.attr('alt') || ''
        const title = $img.attr('title')
        
        if (src) {
          try {
            const imgUrl = new URL(src, url)
            images.push({
              src: imgUrl.href,
              alt,
              title,
            })
          } catch {
            // Skip invalid image URLs
          }
        }
      })

      return {
        title,
        content,
        url,
        metadata: {
          description,
          keywords,
          author,
          publishedDate,
          language,
        },
        links: links.slice(0, 50), // Limit to first 50 links
        images: images.slice(0, 20), // Limit to first 20 images
      }
    } catch (error) {
      console.error('Web page fetch error:', error)
      throw new Error(`Failed to fetch web page: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  /**
   * Extract text content from HTML
   */
  static extractTextFromHtml(html: string): string {
    const $ = cheerio.load(html)
    $('script, style, nav, footer, aside').remove()
    return $.text().replace(/\s+/g, ' ').trim()
  }

  /**
   * Check if URL is accessible
   */
  static async checkUrlAccessibility(url: string): Promise<{
    accessible: boolean
    status?: number
    error?: string
  }> {
    try {
      const response = await axios.head(url, {
        headers: {
          'User-Agent': this.USER_AGENT,
        },
        timeout: 5000,
        validateStatus: () => true, // Don't throw on any status
      })

      return {
        accessible: response.status < 400,
        status: response.status,
      }
    } catch (error) {
      return {
        accessible: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  /**
   * Get page summary using AI
   */
  static async getPageSummary(url: string, maxLength: number = 500): Promise<string> {
    try {
      const pageContent = await this.fetchWebPage(url)
      
      // If content is short enough, return as is
      if (pageContent.content.length <= maxLength) {
        return pageContent.content
      }

      // Use AI to summarize (you would integrate with your AI service here)
      // For now, return a truncated version
      return pageContent.content.substring(0, maxLength) + '...'
    } catch (error) {
      throw new Error(`Failed to get page summary: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  /**
   * Search for specific content type
   */
  static async searchByType(query: string, type: 'images' | 'videos' | 'news' | 'shopping'): Promise<SearchResult[]> {
    const searchQuery = type === 'images' ? `${query} filetype:jpg OR filetype:png OR filetype:gif` :
                       type === 'videos' ? `${query} site:youtube.com OR site:vimeo.com` :
                       type === 'news' ? `${query} site:news.google.com OR site:bbc.com OR site:cnn.com` :
                       type === 'shopping' ? `${query} buy OR purchase OR price` :
                       query

    return this.searchWeb({ query: searchQuery })
  }

  /**
   * Get domain information
   */
  static getDomainInfo(url: string): {
    domain: string
    subdomain?: string
    path: string
    protocol: string
  } {
    try {
      const parsedUrl = new URL(url)
      const domainParts = parsedUrl.hostname.split('.')
      
      return {
        domain: domainParts.slice(-2).join('.'),
        subdomain: domainParts.length > 2 ? domainParts.slice(0, -2).join('.') : undefined,
        path: parsedUrl.pathname,
        protocol: parsedUrl.protocol,
      }
    } catch {
      throw new Error('Invalid URL')
    }
  }

  /**
   * Validate URL format
   */
  static isValidUrl(url: string): boolean {
    try {
      const parsedUrl = new URL(url)
      return ['http:', 'https:'].includes(parsedUrl.protocol)
    } catch {
      return false
    }
  }

  /**
   * Clean and normalize URL
   */
  static normalizeUrl(url: string): string {
    try {
      const parsedUrl = new URL(url)
      // Remove tracking parameters
      const trackingParams = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'fbclid', 'gclid']
      trackingParams.forEach(param => {
        parsedUrl.searchParams.delete(param)
      })
      return parsedUrl.href
    } catch {
      throw new Error('Invalid URL')
    }
  }
}
