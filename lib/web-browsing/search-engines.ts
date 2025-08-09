import { WebSearchRequest, WebSearchResult, WebBrowsingConfig } from './types'

export class SearchEngineClient {
  private config: WebBrowsingConfig['search']

  constructor(config: WebBrowsingConfig['search']) {
    this.config = config
  }

  async search(request: WebSearchRequest): Promise<WebSearchResult[]> {
    switch (request.engine || 'google') {
      case 'google':
        return this.searchGoogle(request)
      case 'bing':
        return this.searchBing(request)
      case 'duckduckgo':
        return this.searchDuckDuckGo(request)
      default:
        throw new Error(`Unsupported search engine: ${request.engine}`)
    }
  }

  private async searchGoogle(request: WebSearchRequest): Promise<WebSearchResult[]> {
    if (!this.config.google?.apiKey || !this.config.google?.searchEngineId) {
      throw new Error('Google Search API credentials not configured')
    }

    const params = new URLSearchParams({
      key: this.config.google.apiKey,
      cx: this.config.google.searchEngineId,
      q: request.query,
      num: String(request.maxResults || 10),
    })

    if (request.language) {
      params.append('lr', `lang_${request.language}`)
    }

    if (request.region) {
      params.append('gl', request.region)
    }

    if (request.safeSearch) {
      params.append('safe', 'active')
    }

    if (request.timeRange) {
      const dateRestrict = this.getGoogleDateRestrict(request.timeRange)
      if (dateRestrict) {
        params.append('dateRestrict', dateRestrict)
      }
    }

    if (request.type && request.type !== 'web') {
      params.append('searchType', request.type === 'images' ? 'image' : request.type)
    }

    try {
      const response = await fetch(`https://www.googleapis.com/customsearch/v1?${params}`)
      
      if (!response.ok) {
        throw new Error(`Google Search API error: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()
      
      if (data.error) {
        throw new Error(`Google Search API error: ${data.error.message}`)
      }

      return (data.items || []).map((item: any, index: number) => ({
        id: `google_${index}`,
        title: item.title,
        url: item.link,
        snippet: item.snippet,
        displayUrl: item.displayLink,
        datePublished: item.pagemap?.metatags?.[0]?.['article:published_time'] 
          ? new Date(item.pagemap.metatags[0]['article:published_time'])
          : undefined,
        thumbnailUrl: item.pagemap?.cse_thumbnail?.[0]?.src,
        source: 'google',
        metadata: {
          formattedUrl: item.formattedUrl,
          htmlFormattedUrl: item.htmlFormattedUrl,
          htmlSnippet: item.htmlSnippet,
          htmlTitle: item.htmlTitle,
          pagemap: item.pagemap,
        },
      }))
    } catch (error) {
      throw new Error(`Google search failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  private async searchBing(request: WebSearchRequest): Promise<WebSearchResult[]> {
    if (!this.config.bing?.apiKey) {
      throw new Error('Bing Search API credentials not configured')
    }

    const params = new URLSearchParams({
      q: request.query,
      count: String(request.maxResults || 10),
    })

    if (request.language) {
      params.append('mkt', request.language)
    }

    if (request.safeSearch) {
      params.append('safeSearch', 'Strict')
    }

    if (request.timeRange) {
      const freshness = this.getBingFreshness(request.timeRange)
      if (freshness) {
        params.append('freshness', freshness)
      }
    }

    const endpoint = request.type === 'images' ? 'images/search' :
                    request.type === 'videos' ? 'videos/search' :
                    request.type === 'news' ? 'news/search' :
                    'search'

    try {
      const response = await fetch(`https://api.bing.microsoft.com/v7.0/${endpoint}?${params}`, {
        headers: {
          'Ocp-Apim-Subscription-Key': this.config.bing.apiKey,
        },
      })

      if (!response.ok) {
        throw new Error(`Bing Search API error: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()
      const results = data.webPages?.value || data.value || []

      return results.map((item: any, index: number) => ({
        id: `bing_${index}`,
        title: item.name,
        url: item.url,
        snippet: item.snippet,
        displayUrl: item.displayUrl,
        datePublished: item.datePublished ? new Date(item.datePublished) : undefined,
        thumbnailUrl: item.thumbnailUrl,
        source: 'bing',
        metadata: {
          deepLinks: item.deepLinks,
          dateLastCrawled: item.dateLastCrawled,
        },
      }))
    } catch (error) {
      throw new Error(`Bing search failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  private async searchDuckDuckGo(request: WebSearchRequest): Promise<WebSearchResult[]> {
    if (!this.config.duckduckgo?.enabled) {
      throw new Error('DuckDuckGo search not enabled')
    }

    // DuckDuckGo Instant Answer API (limited functionality)
    const params = new URLSearchParams({
      q: request.query,
      format: 'json',
      no_html: '1',
      skip_disambig: '1',
    })

    try {
      const response = await fetch(`https://api.duckduckgo.com/?${params}`)
      
      if (!response.ok) {
        throw new Error(`DuckDuckGo API error: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()
      const results: WebSearchResult[] = []

      // Add instant answer if available
      if (data.AbstractText) {
        results.push({
          id: 'ddg_instant',
          title: data.Heading || 'Instant Answer',
          url: data.AbstractURL || '',
          snippet: data.AbstractText,
          displayUrl: data.AbstractSource || '',
          source: 'duckduckgo',
          metadata: {
            type: 'instant_answer',
            image: data.Image,
          },
        })
      }

      // Add related topics
      if (data.RelatedTopics) {
        data.RelatedTopics.forEach((topic: any, index: number) => {
          if (topic.Text && topic.FirstURL) {
            results.push({
              id: `ddg_related_${index}`,
              title: topic.Text.split(' - ')[0] || topic.Text,
              url: topic.FirstURL,
              snippet: topic.Text,
              displayUrl: new URL(topic.FirstURL).hostname,
              source: 'duckduckgo',
              metadata: {
                type: 'related_topic',
                icon: topic.Icon,
              },
            })
          }
        })
      }

      return results.slice(0, request.maxResults || 10)
    } catch (error) {
      throw new Error(`DuckDuckGo search failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  private getGoogleDateRestrict(timeRange: string): string | null {
    switch (timeRange) {
      case 'hour': return 'h1'
      case 'day': return 'd1'
      case 'week': return 'w1'
      case 'month': return 'm1'
      case 'year': return 'y1'
      default: return null
    }
  }

  private getBingFreshness(timeRange: string): string | null {
    switch (timeRange) {
      case 'day': return 'Day'
      case 'week': return 'Week'
      case 'month': return 'Month'
      default: return null
    }
  }

  async searchMultiple(request: WebSearchRequest, engines: string[] = ['google', 'bing']): Promise<{
    engine: string
    results: WebSearchResult[]
    error?: string
  }[]> {
    const promises = engines.map(async (engine) => {
      try {
        const results = await this.search({ ...request, engine: engine as any })
        return { engine, results }
      } catch (error) {
        return {
          engine,
          results: [],
          error: error instanceof Error ? error.message : 'Unknown error',
        }
      }
    })

    return Promise.all(promises)
  }

  async searchWithFallback(request: WebSearchRequest): Promise<WebSearchResult[]> {
    const engines = ['google', 'bing', 'duckduckgo']
    
    for (const engine of engines) {
      try {
        return await this.search({ ...request, engine: engine as any })
      } catch (error) {
        console.warn(`Search failed with ${engine}:`, error)
        continue
      }
    }

    throw new Error('All search engines failed')
  }
}
