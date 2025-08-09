'use client'

import { useState, useEffect, useRef } from 'react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  ArrowLeft, 
  ArrowRight, 
  RotateCcw, 
  Home, 
  Lock, 
  Unlock,
  Globe,
  Loader2,
  AlertTriangle,
  Bookmark,
  Share,
  Download,
  Settings,
  Maximize2,
  Minimize2
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { WebBrowserViewerProps } from './types'
import { BrowserNavigation } from './browser-navigation'

export function WebBrowserViewer({
  sessionId,
  initialUrl = 'about:blank',
  width = 1200,
  height = 800,
  showControls = true,
  showAddressBar = true,
  allowNavigation = true,
  onNavigate,
  onPageLoad,
  onError,
  className,
}: WebBrowserViewerProps) {
  const [currentUrl, setCurrentUrl] = useState(initialUrl)
  const [isLoading, setIsLoading] = useState(false)
  const [isSecure, setIsSecure] = useState(false)
  const [pageTitle, setPageTitle] = useState('New Tab')
  const [canGoBack, setCanGoBack] = useState(false)
  const [canGoForward, setCanGoForward] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [screenshot, setScreenshot] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const addressBarRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (initialUrl && initialUrl !== 'about:blank') {
      handleNavigate(initialUrl)
    }
  }, [initialUrl])

  const handleNavigate = async (url: string) => {
    if (!allowNavigation) return

    try {
      setIsLoading(true)
      setError(null)
      
      // Validate URL
      const urlObj = new URL(url.startsWith('http') ? url : `https://${url}`)
      const validatedUrl = urlObj.href
      
      setCurrentUrl(validatedUrl)
      setIsSecure(urlObj.protocol === 'https:')
      
      // In a real implementation, this would communicate with the browser session
      // For now, we'll simulate the browser behavior
      
      // Simulate loading delay
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Update page info
      setPageTitle(urlObj.hostname)
      setCanGoBack(true) // Simplified - would track actual history
      
      onNavigate?.(validatedUrl)
      
      // Simulate page load event
      if (onPageLoad) {
        const mockContent = {
          url: validatedUrl,
          title: urlObj.hostname,
          content: `Content from ${urlObj.hostname}`,
          cleanText: `Clean text content from ${urlObj.hostname}`,
          html: `<html><head><title>${urlObj.hostname}</title></head><body>Mock content</body></html>`,
          metadata: {
            description: `Page from ${urlObj.hostname}`,
            keywords: ['web', 'page'],
          },
          links: [],
          images: [],
          timestamp: new Date(),
        }
        onPageLoad(mockContent)
      }
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Navigation failed'
      setError(errorMessage)
      onError?.(new Error(errorMessage))
    } finally {
      setIsLoading(false)
    }
  }

  const handleBack = () => {
    if (canGoBack) {
      // In real implementation, would navigate back in browser history
      setCanGoBack(false)
      setCanGoForward(true)
    }
  }

  const handleForward = () => {
    if (canGoForward) {
      // In real implementation, would navigate forward in browser history
      setCanGoForward(false)
    }
  }

  const handleRefresh = () => {
    handleNavigate(currentUrl)
  }

  const handleHome = () => {
    handleNavigate('https://www.google.com')
  }

  const handleAddressBarSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const url = addressBarRef.current?.value
    if (url) {
      handleNavigate(url)
    }
  }

  const takeScreenshot = async () => {
    try {
      // In real implementation, would capture browser session screenshot
      setScreenshot('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==')
    } catch (error) {
      console.error('Screenshot failed:', error)
    }
  }

  return (
    <Card className={cn(
      'flex flex-col overflow-hidden',
      isFullscreen && 'fixed inset-0 z-50',
      className
    )}>
      {/* Browser Controls */}
      {showControls && (
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            {/* Navigation Controls */}
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleBack}
                disabled={!canGoBack || isLoading}
                title="Go back"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={handleForward}
                disabled={!canGoForward || isLoading}
                title="Go forward"
              >
                <ArrowRight className="h-4 w-4" />
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRefresh}
                disabled={isLoading}
                title="Refresh"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RotateCcw className="h-4 w-4" />
                )}
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={handleHome}
                disabled={isLoading}
                title="Home"
              >
                <Home className="h-4 w-4" />
              </Button>
            </div>

            {/* Address Bar */}
            {showAddressBar && (
              <form onSubmit={handleAddressBarSubmit} className="flex-1 flex items-center gap-2">
                <div className="relative flex-1">
                  <div className="absolute left-3 top-1/2 transform -translate-y-1/2 flex items-center gap-1">
                    {isSecure ? (
                      <Lock className="h-3 w-3 text-green-600" />
                    ) : (
                      <Unlock className="h-3 w-3 text-orange-600" />
                    )}
                    <Globe className="h-3 w-3 text-muted-foreground" />
                  </div>
                  
                  <Input
                    ref={addressBarRef}
                    defaultValue={currentUrl}
                    placeholder="Enter URL or search..."
                    className="pl-12 pr-4"
                    disabled={!allowNavigation || isLoading}
                  />
                </div>
              </form>
            )}

            {/* Action Controls */}
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={takeScreenshot}
                title="Take screenshot"
              >
                <Download className="h-4 w-4" />
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                title="Bookmark page"
              >
                <Bookmark className="h-4 w-4" />
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                title="Share page"
              >
                <Share className="h-4 w-4" />
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsFullscreen(!isFullscreen)}
                title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              >
                {isFullscreen ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Maximize2 className="h-4 w-4" />
                )}
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                title="Settings"
              >
                <Settings className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Page Info */}
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <span className="font-medium truncate max-w-md">{pageTitle}</span>
              {isSecure && (
                <Badge variant="outline" className="text-xs text-green-600">
                  Secure
                </Badge>
              )}
            </div>
            
            <div className="flex items-center gap-2 text-muted-foreground">
              {isLoading && (
                <div className="flex items-center gap-1">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  <span className="text-xs">Loading...</span>
                </div>
              )}
            </div>
          </div>
        </CardHeader>
      )}

      {/* Browser Content */}
      <CardContent className="flex-1 p-0 overflow-hidden">
        {error ? (
          <div className="flex items-center justify-center h-full bg-muted/20">
            <div className="text-center">
              <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-destructive" />
              <h3 className="text-lg font-medium mb-2">Page Load Error</h3>
              <p className="text-sm text-muted-foreground mb-4">{error}</p>
              <Button onClick={() => handleRefresh()}>
                Try Again
              </Button>
            </div>
          </div>
        ) : (
          <div className="relative h-full">
            {/* Browser Frame */}
            <div 
              className="w-full h-full bg-white border-0"
              style={{ width, height }}
            >
              {currentUrl === 'about:blank' ? (
                <div className="flex items-center justify-center h-full bg-muted/10">
                  <div className="text-center">
                    <Globe className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                    <h3 className="text-lg font-medium mb-2">Welcome to Web Browser</h3>
                    <p className="text-sm text-muted-foreground">
                      Enter a URL in the address bar to start browsing
                    </p>
                  </div>
                </div>
              ) : (
                <div className="h-full bg-white flex items-center justify-center">
                  <div className="text-center">
                    <Globe className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      Browser content would be displayed here
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">
                      Current URL: {currentUrl}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Loading Overlay */}
            {isLoading && (
              <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                <div className="text-center">
                  <Loader2 className="h-8 w-8 mx-auto mb-2 animate-spin" />
                  <p className="text-sm text-muted-foreground">Loading page...</p>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>

      {/* Status Bar */}
      <div className="px-4 py-2 border-t bg-muted/20 text-xs text-muted-foreground">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span>Ready</span>
            {sessionId && (
              <span>Session: {sessionId.substring(0, 8)}...</span>
            )}
          </div>
          
          <div className="flex items-center gap-4">
            <span>{width} × {height}</span>
            {isSecure && <span>🔒 Secure</span>}
          </div>
        </div>
      </div>
    </Card>
  )
}
