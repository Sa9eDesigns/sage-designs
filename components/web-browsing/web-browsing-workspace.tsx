'use client'

import { useState, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from '@/components/ui/resizable'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Search, 
  Globe, 
  Eye, 
  Bot, 
  Monitor,
  Layout,
  LayoutGrid,
  Maximize2,
  Settings,
  History,
  Bookmark,
  Download
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { WebSearchInterface } from './web-search-interface'
import { SearchResultsDisplay } from './search-results-display'
import { WebBrowserViewer } from './web-browser-viewer'
import { WebContentPreview } from './web-content-preview'
import { WebBrowsingWorkspaceProps, WebSearchOptions } from './types'
import { WebSearchResult, WebPageContent } from '@/lib/web-browsing/types'
import { WebBrowsingProvider } from '@/lib/web-browsing/web-browsing-provider'
import { toast } from 'sonner'

export function WebBrowsingWorkspace({
  initialQuery,
  showSearchResults = true,
  showBrowser = true,
  showContentPreview = true,
  showAutomation = false,
  showMonitoring = false,
  layout = 'horizontal',
  onLayoutChange,
  className,
}: WebBrowsingWorkspaceProps) {
  const [activeTab, setActiveTab] = useState('search')
  const [searchResults, setSearchResults] = useState<WebSearchResult[]>([])
  const [selectedResult, setSelectedResult] = useState<WebSearchResult | null>(null)
  const [previewContent, setPreviewContent] = useState<WebPageContent | null>(null)
  const [isSearching, setIsSearching] = useState(false)
  const [isScraping, setIsScraping] = useState(false)
  const [browserUrl, setBrowserUrl] = useState('')
  const [searchQuery, setSearchQuery] = useState(initialQuery || '')
  const [showPreview, setShowPreview] = useState(false)

  // Real web browsing provider
  const webProvider = {
    search: async (query: string, options: WebSearchOptions) => {
      try {
        const response = await fetch('/api/web/search', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            query,
            count: options.count || 10,
            language: options.language || 'en',
            region: options.region || 'us',
            safeSearch: options.safeSearch || 'moderate',
          }),
        })

        if (!response.ok) {
          throw new Error('Search request failed')
        }

        const data = await response.json()
        return data.success ? data.data : []
      } catch (error) {
        console.error('Search error:', error)
        toast.error('Failed to search the web')
        return []
      }
    },

    fetchPage: async (url: string) => {
      try {
        const response = await fetch('/api/web/fetch', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ url }),
        })

        if (!response.ok) {
          throw new Error('Failed to fetch page')
        }

        const data = await response.json()
        return data.success ? data.data : null
      } catch (error) {
        console.error('Fetch error:', error)
        toast.error('Failed to fetch web page')
        return null
      }
    },

    checkUrl: async (url: string) => {
      try {
        const response = await fetch(`/api/web/fetch?url=${encodeURIComponent(url)}`)

        if (!response.ok) {
          throw new Error('Failed to check URL')
        }

        const data = await response.json()
        return data.success ? data.data : null
      } catch (error) {
        console.error('URL check error:', error)
        return null
      }
    },
    scrape: async (url: string) => {
      // Mock scraped content
      return {
        url,
        title: 'Example Page Title',
        content: 'This is the main content of the page...',
        cleanText: 'This is the clean text content extracted from the page.',
        html: '<html><head><title>Example</title></head><body>Content</body></html>',
        metadata: {
          description: 'Example page description',
          keywords: ['example', 'demo', 'test'],
          author: 'Example Author',
        },
        links: [],
        images: [],
        timestamp: new Date(),
      } as WebPageContent
    }
  }

  const handleSearch = useCallback(async (query: string, options: WebSearchOptions) => {
    setIsSearching(true)
    setSearchQuery(query)
    
    try {
      const results = await webProvider.search(query, options)
      setSearchResults(results)
      setActiveTab('results')
      toast.success(`Found ${results.length} results`)
    } catch (error) {
      toast.error('Search failed')
      console.error('Search error:', error)
    } finally {
      setIsSearching(false)
    }
  }, [])

  const handleResultClick = useCallback((result: WebSearchResult) => {
    setSelectedResult(result)
    setBrowserUrl(result.url)
    if (showBrowser) {
      setActiveTab('browser')
    }
  }, [showBrowser])

  const handleResultScrape = useCallback(async (result: WebSearchResult) => {
    setIsScraping(true)
    
    try {
      const content = await webProvider.scrape(result.url)
      setPreviewContent(content)
      setShowPreview(true)
      toast.success('Content scraped successfully')
    } catch (error) {
      toast.error('Failed to scrape content')
      console.error('Scraping error:', error)
    } finally {
      setIsScraping(false)
    }
  }, [])

  const handleResultScreenshot = useCallback(async (result: WebSearchResult) => {
    try {
      // Mock screenshot functionality
      toast.success('Screenshot captured')
    } catch (error) {
      toast.error('Failed to capture screenshot')
      console.error('Screenshot error:', error)
    }
  }, [])

  const handleBrowserNavigate = useCallback((url: string) => {
    setBrowserUrl(url)
  }, [])

  const handleBrowserPageLoad = useCallback((content: WebPageContent) => {
    setPreviewContent(content)
  }, [])

  const renderSearchPanel = () => (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Search className="h-5 w-5" />
          Web Search
        </CardTitle>
      </CardHeader>
      <CardContent>
        <WebSearchInterface
          onSearch={handleSearch}
          onClear={() => {
            setSearchResults([])
            setSearchQuery('')
          }}
          isLoading={isSearching}
          showFilters={true}
          showEngineSelector={true}
        />
      </CardContent>
    </Card>
  )

  const renderResultsPanel = () => (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Search className="h-5 w-5" />
          Search Results
          {searchQuery && (
            <span className="text-sm font-normal text-muted-foreground">
              for "{searchQuery}"
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <SearchResultsDisplay
          results={searchResults}
          query={searchQuery}
          isLoading={isSearching}
          onResultClick={handleResultClick}
          onResultScrape={handleResultScrape}
          onResultScreenshot={handleResultScreenshot}
          showPreviews={true}
          showActions={true}
        />
      </CardContent>
    </Card>
  )

  const renderBrowserPanel = () => (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Globe className="h-5 w-5" />
          Web Browser
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <WebBrowserViewer
          initialUrl={browserUrl}
          showControls={true}
          showAddressBar={true}
          allowNavigation={true}
          onNavigate={handleBrowserNavigate}
          onPageLoad={handleBrowserPageLoad}
          className="h-full"
        />
      </CardContent>
    </Card>
  )

  const renderAnalysisPanel = () => (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bot className="h-5 w-5" />
          AI Analysis
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-center py-12 text-muted-foreground">
          <Bot className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-medium mb-2">AI Content Analysis</h3>
          <p className="text-sm">
            Select content to analyze with AI-powered insights
          </p>
        </div>
      </CardContent>
    </Card>
  )

  const renderMonitoringPanel = () => (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Monitor className="h-5 w-5" />
          Page Monitoring
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-center py-12 text-muted-foreground">
          <Monitor className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-medium mb-2">Web Monitoring</h3>
          <p className="text-sm">
            Monitor web pages for changes and updates
          </p>
        </div>
      </CardContent>
    </Card>
  )

  return (
    <div className={cn('flex flex-col h-full', className)}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-4">
          <h2 className="text-lg font-semibold">Web Browsing</h2>
          {searchQuery && (
            <span className="text-sm text-muted-foreground">
              Results for "{searchQuery}"
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant={layout === 'horizontal' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => onLayoutChange?.('horizontal')}
          >
            <Layout className="h-4 w-4" />
          </Button>
          
          <Button
            variant={layout === 'grid' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => onLayoutChange?.('grid')}
          >
            <LayoutGrid className="h-4 w-4" />
          </Button>
          
          <Separator orientation="vertical" className="h-6" />
          
          <Button variant="ghost" size="sm">
            <History className="h-4 w-4 mr-1" />
            History
          </Button>
          
          <Button variant="ghost" size="sm">
            <Bookmark className="h-4 w-4 mr-1" />
            Bookmarks
          </Button>
          
          <Button variant="ghost" size="sm">
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
          <div className="px-4 pt-2">
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="search" className="flex items-center gap-1">
                <Search className="h-3 w-3" />
                Search
              </TabsTrigger>
              
              <TabsTrigger value="results" className="flex items-center gap-1">
                <Search className="h-3 w-3" />
                Results ({searchResults.length})
              </TabsTrigger>
              
              {showBrowser && (
                <TabsTrigger value="browser" className="flex items-center gap-1">
                  <Globe className="h-3 w-3" />
                  Browser
                </TabsTrigger>
              )}
              
              <TabsTrigger value="analysis" className="flex items-center gap-1">
                <Bot className="h-3 w-3" />
                AI Analysis
              </TabsTrigger>
              
              {showMonitoring && (
                <TabsTrigger value="monitoring" className="flex items-center gap-1">
                  <Monitor className="h-3 w-3" />
                  Monitoring
                </TabsTrigger>
              )}
              
              <TabsTrigger value="tools" className="flex items-center gap-1">
                <Settings className="h-3 w-3" />
                Tools
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="flex-1 p-4">
            <TabsContent value="search" className="h-full m-0">
              {layout === 'horizontal' ? (
                <ResizablePanelGroup direction="horizontal" className="h-full">
                  <ResizablePanel defaultSize={60}>
                    {renderSearchPanel()}
                  </ResizablePanel>
                  <ResizableHandle />
                  <ResizablePanel defaultSize={40}>
                    {renderResultsPanel()}
                  </ResizablePanel>
                </ResizablePanelGroup>
              ) : (
                renderSearchPanel()
              )}
            </TabsContent>

            <TabsContent value="results" className="h-full m-0">
              {renderResultsPanel()}
            </TabsContent>

            {showBrowser && (
              <TabsContent value="browser" className="h-full m-0">
                {renderBrowserPanel()}
              </TabsContent>
            )}

            <TabsContent value="analysis" className="h-full m-0">
              {renderAnalysisPanel()}
            </TabsContent>

            {showMonitoring && (
              <TabsContent value="monitoring" className="h-full m-0">
                {renderMonitoringPanel()}
              </TabsContent>
            )}

            <TabsContent value="tools" className="h-full m-0">
              <Card className="h-full">
                <CardHeader>
                  <CardTitle>Web Browsing Tools</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-12 text-muted-foreground">
                    <Settings className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <h3 className="text-lg font-medium mb-2">Advanced Tools</h3>
                    <p className="text-sm">
                      Additional web browsing and automation tools
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </div>
        </Tabs>
      </div>

      {/* Content Preview Modal */}
      <WebContentPreview
        content={previewContent}
        isOpen={showPreview}
        onClose={() => setShowPreview(false)}
        showMetadata={true}
        showScreenshot={true}
        showLinks={true}
        showImages={true}
      />
    </div>
  )
}
