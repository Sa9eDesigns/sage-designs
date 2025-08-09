'use client'

import { useState, useRef } from 'react'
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
  Star,
  StarOff,
  Search
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { BrowserNavigationProps } from './types'

export function BrowserNavigation({
  url,
  canGoBack,
  canGoForward,
  isLoading,
  onNavigate,
  onBack,
  onForward,
  onRefresh,
  onHome,
  onBookmark,
  showBookmarks = true,
  className,
}: BrowserNavigationProps) {
  const [addressValue, setAddressValue] = useState(url)
  const [isBookmarked, setIsBookmarked] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const isSecure = url.startsWith('https://')
  const domain = url ? new URL(url).hostname : ''

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (addressValue.trim()) {
      let navigateUrl = addressValue.trim()
      
      // Add protocol if missing
      if (!navigateUrl.startsWith('http://') && !navigateUrl.startsWith('https://')) {
        // Check if it looks like a URL or a search query
        if (navigateUrl.includes('.') && !navigateUrl.includes(' ')) {
          navigateUrl = `https://${navigateUrl}`
        } else {
          // Treat as search query
          navigateUrl = `https://www.google.com/search?q=${encodeURIComponent(navigateUrl)}`
        }
      }
      
      onNavigate(navigateUrl)
    }
  }

  const handleBookmarkToggle = () => {
    setIsBookmarked(!isBookmarked)
    onBookmark?.()
  }

  const handleInputFocus = () => {
    inputRef.current?.select()
  }

  return (
    <div className={cn('flex items-center gap-2 p-2 border-b bg-background', className)}>
      {/* Navigation Controls */}
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          disabled={!canGoBack || isLoading}
          title="Go back (Alt+Left)"
          className="h-8 w-8 p-0"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={onForward}
          disabled={!canGoForward || isLoading}
          title="Go forward (Alt+Right)"
          className="h-8 w-8 p-0"
        >
          <ArrowRight className="h-4 w-4" />
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={onRefresh}
          disabled={isLoading}
          title="Refresh (Ctrl+R)"
          className="h-8 w-8 p-0"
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
          onClick={onHome}
          disabled={isLoading}
          title="Home"
          className="h-8 w-8 p-0"
        >
          <Home className="h-4 w-4" />
        </Button>
      </div>

      {/* Address Bar */}
      <form onSubmit={handleSubmit} className="flex-1 flex items-center">
        <div className="relative flex-1 max-w-2xl">
          {/* Security Indicator */}
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 flex items-center gap-1 z-10">
            {url && (
              <>
                {isSecure ? (
                  <Lock className="h-3 w-3 text-green-600" title="Secure connection" />
                ) : (
                  <Unlock className="h-3 w-3 text-orange-600" title="Not secure" />
                )}
                <Globe className="h-3 w-3 text-muted-foreground" />
              </>
            )}
          </div>
          
          <Input
            ref={inputRef}
            value={addressValue}
            onChange={(e) => setAddressValue(e.target.value)}
            onFocus={handleInputFocus}
            placeholder="Search or enter web address"
            className={cn(
              'pl-12 pr-12 h-9',
              isSecure ? 'border-green-200' : url ? 'border-orange-200' : ''
            )}
            disabled={isLoading}
          />
          
          {/* Search Icon */}
          {!url && (
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-3 w-3 text-muted-foreground" />
          )}
        </div>
      </form>

      {/* Domain Badge */}
      {domain && (
        <Badge variant="outline" className="text-xs max-w-32 truncate">
          {domain}
        </Badge>
      )}

      {/* Bookmark Button */}
      {showBookmarks && url && (
        <Button
          variant="ghost"
          size="sm"
          onClick={handleBookmarkToggle}
          title={isBookmarked ? 'Remove bookmark' : 'Add bookmark'}
          className="h-8 w-8 p-0"
        >
          {isBookmarked ? (
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
          ) : (
            <StarOff className="h-4 w-4" />
          )}
        </Button>
      )}

      {/* Security Badge */}
      {url && (
        <Badge 
          variant={isSecure ? "default" : "destructive"} 
          className="text-xs"
        >
          {isSecure ? 'Secure' : 'Not Secure'}
        </Badge>
      )}

      {/* Loading Indicator */}
      {isLoading && (
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Loader2 className="h-3 w-3 animate-spin" />
          <span>Loading...</span>
        </div>
      )}
    </div>
  )
}
