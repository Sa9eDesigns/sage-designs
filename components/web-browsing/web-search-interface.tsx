'use client'

import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { 
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { 
  Search, 
  Filter, 
  X, 
  Loader2,
  Settings,
  Clock,
  Globe,
  Image,
  Video,
  Newspaper,
  Sparkles
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { WebSearchInterfaceProps, WebSearchOptions } from './types'

export function WebSearchInterface({
  onSearch,
  onClear,
  isLoading = false,
  placeholder = "Search the web...",
  showFilters = true,
  showEngineSelector = true,
  defaultEngine = 'google',
  className,
}: WebSearchInterfaceProps) {
  const [query, setQuery] = useState('')
  const [options, setOptions] = useState<WebSearchOptions>({
    engine: defaultEngine,
    maxResults: 10,
    type: 'web',
    safeSearch: true,
  })
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false)
  const [recentSearches] = useState([
    'AI development tools',
    'React best practices',
    'TypeScript tutorials',
    'Web scraping techniques',
  ])

  const inputRef = useRef<HTMLInputElement>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim() && !isLoading) {
      onSearch?.(query.trim(), options)
    }
  }

  const handleClear = () => {
    setQuery('')
    onClear?.()
    inputRef.current?.focus()
  }

  const handleQuickSearch = (searchQuery: string) => {
    setQuery(searchQuery)
    onSearch?.(searchQuery, options)
  }

  const updateOptions = (updates: Partial<WebSearchOptions>) => {
    setOptions(prev => ({ ...prev, ...updates }))
  }

  const getEngineIcon = (engine: string) => {
    switch (engine) {
      case 'google': return '🔍'
      case 'bing': return '🅱️'
      case 'duckduckgo': return '🦆'
      default: return '🌐'
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'web': return <Globe className="h-4 w-4" />
      case 'images': return <Image className="h-4 w-4" />
      case 'videos': return <Video className="h-4 w-4" />
      case 'news': return <Newspaper className="h-4 w-4" />
      default: return <Globe className="h-4 w-4" />
    }
  }

  return (
    <div className={cn('space-y-4', className)}>
      {/* Main Search Bar */}
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative flex items-center">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          
          <Input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            className="pl-10 pr-32 h-12 text-base"
            disabled={isLoading}
          />

          <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center gap-1">
            {query && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClear}
                className="h-8 w-8 p-0"
              >
                <X className="h-3 w-3" />
              </Button>
            )}
            
            <Button
              type="submit"
              disabled={!query.trim() || isLoading}
              className="h-8"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      </form>

      {/* Search Options */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {/* Engine Selector */}
          {showEngineSelector && (
            <Select
              value={options.engine}
              onValueChange={(value) => updateOptions({ engine: value as any })}
            >
              <SelectTrigger className="w-32">
                <div className="flex items-center gap-2">
                  <span>{getEngineIcon(options.engine || 'google')}</span>
                  <SelectValue />
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="google">
                  <div className="flex items-center gap-2">
                    <span>🔍</span>
                    <span>Google</span>
                  </div>
                </SelectItem>
                <SelectItem value="bing">
                  <div className="flex items-center gap-2">
                    <span>🅱️</span>
                    <span>Bing</span>
                  </div>
                </SelectItem>
                <SelectItem value="duckduckgo">
                  <div className="flex items-center gap-2">
                    <span>🦆</span>
                    <span>DuckDuckGo</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          )}

          {/* Search Type */}
          <Select
            value={options.type}
            onValueChange={(value) => updateOptions({ type: value as any })}
          >
            <SelectTrigger className="w-32">
              <div className="flex items-center gap-2">
                {getTypeIcon(options.type || 'web')}
                <SelectValue />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="web">
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4" />
                  <span>Web</span>
                </div>
              </SelectItem>
              <SelectItem value="images">
                <div className="flex items-center gap-2">
                  <Image className="h-4 w-4" />
                  <span>Images</span>
                </div>
              </SelectItem>
              <SelectItem value="videos">
                <div className="flex items-center gap-2">
                  <Video className="h-4 w-4" />
                  <span>Videos</span>
                </div>
              </SelectItem>
              <SelectItem value="news">
                <div className="flex items-center gap-2">
                  <Newspaper className="h-4 w-4" />
                  <span>News</span>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>

          {/* Results Count */}
          <Select
            value={String(options.maxResults)}
            onValueChange={(value) => updateOptions({ maxResults: parseInt(value) })}
          >
            <SelectTrigger className="w-20">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="5">5</SelectItem>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="20">20</SelectItem>
              <SelectItem value="50">50</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <Popover open={showAdvancedFilters} onOpenChange={setShowAdvancedFilters}>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-1" />
                Filters
                {(options.timeRange || options.language || options.region) && (
                  <Badge variant="secondary" className="ml-1 h-4 w-4 p-0 text-xs">
                    !
                  </Badge>
                )}
              </Button>
            </PopoverTrigger>
            
            <PopoverContent className="w-80" align="end">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">Search Filters</h4>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowAdvancedFilters(false)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>

                <Separator />

                {/* Time Range */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Time Range</Label>
                  <Select
                    value={options.timeRange || 'any'}
                    onValueChange={(value) => updateOptions({ 
                      timeRange: value === 'any' ? undefined : value as any 
                    })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="any">Any time</SelectItem>
                      <SelectItem value="hour">Past hour</SelectItem>
                      <SelectItem value="day">Past 24 hours</SelectItem>
                      <SelectItem value="week">Past week</SelectItem>
                      <SelectItem value="month">Past month</SelectItem>
                      <SelectItem value="year">Past year</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Language */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Language</Label>
                  <Select
                    value={options.language || 'any'}
                    onValueChange={(value) => updateOptions({ 
                      language: value === 'any' ? undefined : value 
                    })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="any">Any language</SelectItem>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="es">Spanish</SelectItem>
                      <SelectItem value="fr">French</SelectItem>
                      <SelectItem value="de">German</SelectItem>
                      <SelectItem value="zh">Chinese</SelectItem>
                      <SelectItem value="ja">Japanese</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Region */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Region</Label>
                  <Select
                    value={options.region || 'any'}
                    onValueChange={(value) => updateOptions({ 
                      region: value === 'any' ? undefined : value 
                    })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="any">Any region</SelectItem>
                      <SelectItem value="US">United States</SelectItem>
                      <SelectItem value="UK">United Kingdom</SelectItem>
                      <SelectItem value="CA">Canada</SelectItem>
                      <SelectItem value="AU">Australia</SelectItem>
                      <SelectItem value="DE">Germany</SelectItem>
                      <SelectItem value="FR">France</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Safe Search */}
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="safeSearch"
                    checked={options.safeSearch}
                    onCheckedChange={(checked) => updateOptions({ safeSearch: !!checked })}
                  />
                  <Label htmlFor="safeSearch" className="text-sm">
                    Enable safe search
                  </Label>
                </div>

                <Separator />

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    updateOptions({
                      timeRange: undefined,
                      language: undefined,
                      region: undefined,
                      safeSearch: true,
                    })
                  }}
                  className="w-full"
                >
                  Reset Filters
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        )}
      </div>

      {/* Recent Searches */}
      {recentSearches.length > 0 && !query && (
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="h-3 w-3" />
            <span>Recent searches</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {recentSearches.map((search, index) => (
              <Button
                key={index}
                variant="outline"
                size="sm"
                onClick={() => handleQuickSearch(search)}
                className="h-7 text-xs"
              >
                {search}
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* AI Suggestions */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Sparkles className="h-3 w-3" />
          <span>AI-powered suggestions</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleQuickSearch('latest web development trends 2024')}
            className="h-7 text-xs"
          >
            Latest web dev trends
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleQuickSearch('best practices for React performance')}
            className="h-7 text-xs"
          >
            React performance tips
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleQuickSearch('TypeScript advanced patterns')}
            className="h-7 text-xs"
          >
            TypeScript patterns
          </Button>
        </div>
      </div>
    </div>
  )
}
