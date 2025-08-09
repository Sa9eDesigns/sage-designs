'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  ExternalLink, 
  Eye, 
  Camera, 
  Download, 
  Share, 
  Clock,
  Globe,
  Star,
  MoreHorizontal,
  Search,
  Filter
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { SearchResultsDisplayProps } from './types'
import { formatDistanceToNow } from 'date-fns'

export function SearchResultsDisplay({
  results,
  query,
  isLoading = false,
  onResultClick,
  onResultScrape,
  onResultScreenshot,
  showPreviews = true,
  showActions = true,
  className,
}: SearchResultsDisplayProps) {
  const [selectedResult, setSelectedResult] = useState<string | null>(null)
  const [previewMode, setPreviewMode] = useState<'snippet' | 'full'>('snippet')

  const handleResultClick = (result: any) => {
    setSelectedResult(result.id)
    onResultClick?.(result)
  }

  const getSourceIcon = (source: string) => {
    switch (source) {
      case 'google': return '🔍'
      case 'bing': return '🅱️'
      case 'duckduckgo': return '🦆'
      default: return '🌐'
    }
  }

  const getSourceColor = (source: string) => {
    switch (source) {
      case 'google': return 'text-blue-600'
      case 'bing': return 'text-green-600'
      case 'duckduckgo': return 'text-orange-600'
      default: return 'text-gray-600'
    }
  }

  if (isLoading) {
    return (
      <div className={cn('space-y-4', className)}>
        <div className="flex items-center gap-2 mb-4">
          <Search className="h-5 w-5 animate-pulse" />
          <span className="text-sm text-muted-foreground">Searching for "{query}"...</span>
        </div>
        
        {Array.from({ length: 5 }).map((_, index) => (
          <Card key={index} className="p-4">
            <div className="space-y-3">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-2/3" />
              <div className="flex gap-2">
                <Skeleton className="h-6 w-16" />
                <Skeleton className="h-6 w-20" />
              </div>
            </div>
          </Card>
        ))}
      </div>
    )
  }

  if (results.length === 0) {
    return (
      <div className={cn('text-center py-12', className)}>
        <Search className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
        <h3 className="text-lg font-medium mb-2">No results found</h3>
        <p className="text-sm text-muted-foreground">
          Try adjusting your search query or using different keywords
        </p>
      </div>
    )
  }

  return (
    <div className={cn('space-y-4', className)}>
      {/* Search Summary */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Search className="h-5 w-5" />
          <span className="text-sm text-muted-foreground">
            Found {results.length} results for "{query}"
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant={previewMode === 'snippet' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setPreviewMode('snippet')}
          >
            Snippets
          </Button>
          <Button
            variant={previewMode === 'full' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setPreviewMode('full')}
          >
            Full Preview
          </Button>
        </div>
      </div>

      {/* Results List */}
      <ScrollArea className="h-[600px]">
        <div className="space-y-4 pr-4">
          {results.map((result, index) => (
            <Card
              key={result.id}
              className={cn(
                'cursor-pointer transition-all hover:shadow-md',
                selectedResult === result.id && 'ring-2 ring-primary'
              )}
              onClick={() => handleResultClick(result)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-lg">{getSourceIcon(result.source)}</span>
                      <Badge 
                        variant="outline" 
                        className={cn('text-xs', getSourceColor(result.source))}
                      >
                        {result.source}
                      </Badge>
                      {result.relevanceScore && (
                        <Badge variant="secondary" className="text-xs">
                          {Math.round(result.relevanceScore * 100)}% match
                        </Badge>
                      )}
                      <span className="text-xs text-muted-foreground">#{index + 1}</span>
                    </div>
                    
                    <h3 className="font-medium text-lg line-clamp-2 mb-2 hover:text-primary">
                      {result.title}
                    </h3>
                    
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                      <Globe className="h-3 w-3" />
                      <span className="truncate">{result.displayUrl}</span>
                      {result.datePublished && (
                        <>
                          <span>•</span>
                          <Clock className="h-3 w-3" />
                          <span>{formatDistanceToNow(result.datePublished, { addSuffix: true })}</span>
                        </>
                      )}
                    </div>
                  </div>

                  {showActions && (
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          window.open(result.url, '_blank')
                        }}
                        title="Open in new tab"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          onResultScrape?.(result)
                        }}
                        title="Scrape content"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          onResultScreenshot?.(result)
                        }}
                        title="Take screenshot"
                      >
                        <Camera className="h-4 w-4" />
                      </Button>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        title="More actions"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>

              <CardContent className="pt-0">
                <div className="space-y-3">
                  {/* Snippet */}
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {result.snippet}
                  </p>

                  {/* Thumbnail */}
                  {result.thumbnailUrl && showPreviews && (
                    <div className="flex justify-center">
                      <img
                        src={result.thumbnailUrl}
                        alt={result.title}
                        className="max-w-xs max-h-32 object-cover rounded border"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none'
                        }}
                      />
                    </div>
                  )}

                  {/* Metadata */}
                  {result.metadata && (
                    <div className="flex flex-wrap gap-2">
                      {result.metadata.formattedUrl && (
                        <Badge variant="outline" className="text-xs">
                          {new URL(result.url).hostname}
                        </Badge>
                      )}
                      
                      {result.metadata.type && (
                        <Badge variant="outline" className="text-xs">
                          {result.metadata.type}
                        </Badge>
                      )}
                    </div>
                  )}

                  {/* Actions Bar */}
                  <div className="flex items-center justify-between pt-2 border-t">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          navigator.clipboard.writeText(result.url)
                        }}
                      >
                        <Share className="h-3 w-3 mr-1" />
                        Copy URL
                      </Button>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          // Add to bookmarks functionality
                        }}
                      >
                        <Star className="h-3 w-3 mr-1" />
                        Bookmark
                      </Button>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      {result.relevanceScore && (
                        <span>Relevance: {Math.round(result.relevanceScore * 100)}%</span>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </ScrollArea>

      {/* Load More */}
      {results.length >= 10 && (
        <div className="text-center pt-4">
          <Button variant="outline">
            Load More Results
          </Button>
        </div>
      )}
    </div>
  )
}
