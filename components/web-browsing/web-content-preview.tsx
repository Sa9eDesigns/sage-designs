'use client'

import { useState } from 'react'
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogDescription 
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  X, 
  ExternalLink, 
  Download, 
  Share, 
  Copy,
  Eye,
  Code,
  Image,
  Link,
  FileText,
  Clock,
  User,
  Globe,
  Tag,
  Maximize2,
  Minimize2
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { WebContentPreviewProps } from './types'
import { formatDistanceToNow } from 'date-fns'

export function WebContentPreview({
  content,
  isOpen,
  onClose,
  showMetadata = true,
  showScreenshot = true,
  showLinks = true,
  showImages = true,
  allowEdit = false,
  onSave,
  className,
}: WebContentPreviewProps) {
  const [activeTab, setActiveTab] = useState('content')
  const [isFullscreen, setIsFullscreen] = useState(false)

  if (!content) return null

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(content.url)
  }

  const handleCopyContent = () => {
    navigator.clipboard.writeText(content.cleanText)
  }

  const handleDownload = () => {
    const blob = new Blob([content.cleanText], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${content.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: content.title,
          text: content.metadata.description || content.cleanText.substring(0, 200),
          url: content.url,
        })
      } catch (error) {
        console.error('Share failed:', error)
      }
    } else {
      handleCopyUrl()
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent 
        className={cn(
          'max-w-4xl max-h-[90vh] flex flex-col',
          isFullscreen && 'max-w-none max-h-none h-screen w-screen',
          className
        )}
      >
        <DialogHeader className="flex-shrink-0">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <DialogTitle className="text-lg line-clamp-2">
                {content.title}
              </DialogTitle>
              <DialogDescription className="flex items-center gap-2 mt-1">
                <Globe className="h-3 w-3" />
                <span className="truncate">{content.url}</span>
                <Badge variant="outline" className="text-xs">
                  {new URL(content.url).hostname}
                </Badge>
              </DialogDescription>
            </div>
            
            <div className="flex items-center gap-1">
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
                onClick={onClose}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Action Bar */}
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-3 w-3" />
              <span>
                Scraped {formatDistanceToNow(content.timestamp, { addSuffix: true })}
              </span>
              
              {content.metadata.author && (
                <>
                  <span>•</span>
                  <User className="h-3 w-3" />
                  <span>{content.metadata.author}</span>
                </>
              )}
              
              {content.metadata.publishedDate && (
                <>
                  <span>•</span>
                  <span>
                    Published {formatDistanceToNow(content.metadata.publishedDate, { addSuffix: true })}
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => window.open(content.url, '_blank')}
                title="Open original"
              >
                <ExternalLink className="h-3 w-3 mr-1" />
                Open
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopyUrl}
                title="Copy URL"
              >
                <Copy className="h-3 w-3 mr-1" />
                Copy
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={handleDownload}
                title="Download content"
              >
                <Download className="h-3 w-3 mr-1" />
                Download
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={handleShare}
                title="Share"
              >
                <Share className="h-3 w-3 mr-1" />
                Share
              </Button>
            </div>
          </div>
        </DialogHeader>

        <Separator />

        {/* Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="content" className="flex items-center gap-1">
              <FileText className="h-3 w-3" />
              Content
            </TabsTrigger>
            
            {showMetadata && (
              <TabsTrigger value="metadata" className="flex items-center gap-1">
                <Tag className="h-3 w-3" />
                Metadata
              </TabsTrigger>
            )}
            
            {showScreenshot && content.screenshot && (
              <TabsTrigger value="screenshot" className="flex items-center gap-1">
                <Eye className="h-3 w-3" />
                Screenshot
              </TabsTrigger>
            )}
            
            {showLinks && content.links.length > 0 && (
              <TabsTrigger value="links" className="flex items-center gap-1">
                <Link className="h-3 w-3" />
                Links ({content.links.length})
              </TabsTrigger>
            )}
            
            {showImages && content.images.length > 0 && (
              <TabsTrigger value="images" className="flex items-center gap-1">
                <Image className="h-3 w-3" />
                Images ({content.images.length})
              </TabsTrigger>
            )}
            
            <TabsTrigger value="raw" className="flex items-center gap-1">
              <Code className="h-3 w-3" />
              Raw HTML
            </TabsTrigger>
          </TabsList>

          {/* Content Tab */}
          <TabsContent value="content" className="flex-1">
            <ScrollArea className="h-full">
              <div className="p-4 space-y-4">
                {content.metadata.description && (
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <h4 className="font-medium text-sm mb-2">Description</h4>
                    <p className="text-sm text-muted-foreground">
                      {content.metadata.description}
                    </p>
                  </div>
                )}

                <div className="prose prose-sm max-w-none">
                  <div className="whitespace-pre-wrap text-sm leading-relaxed">
                    {content.cleanText}
                  </div>
                </div>
              </div>
            </ScrollArea>
          </TabsContent>

          {/* Metadata Tab */}
          {showMetadata && (
            <TabsContent value="metadata" className="flex-1">
              <ScrollArea className="h-full">
                <div className="p-4 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium text-sm mb-2">Basic Information</h4>
                      <div className="space-y-2 text-sm">
                        <div>
                          <span className="text-muted-foreground">Title:</span>
                          <span className="ml-2">{content.title}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">URL:</span>
                          <span className="ml-2 break-all">{content.url}</span>
                        </div>
                        {content.metadata.language && (
                          <div>
                            <span className="text-muted-foreground">Language:</span>
                            <span className="ml-2">{content.metadata.language}</span>
                          </div>
                        )}
                        {content.metadata.charset && (
                          <div>
                            <span className="text-muted-foreground">Charset:</span>
                            <span className="ml-2">{content.metadata.charset}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium text-sm mb-2">Content Details</h4>
                      <div className="space-y-2 text-sm">
                        <div>
                          <span className="text-muted-foreground">Word Count:</span>
                          <span className="ml-2">{content.cleanText.split(/\s+/).length}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Character Count:</span>
                          <span className="ml-2">{content.cleanText.length}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Links:</span>
                          <span className="ml-2">{content.links.length}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Images:</span>
                          <span className="ml-2">{content.images.length}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {content.metadata.keywords && content.metadata.keywords.length > 0 && (
                    <div>
                      <h4 className="font-medium text-sm mb-2">Keywords</h4>
                      <div className="flex flex-wrap gap-1">
                        {content.metadata.keywords.map((keyword, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {keyword}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {(content.metadata.ogTitle || content.metadata.ogDescription || content.metadata.ogImage) && (
                    <div>
                      <h4 className="font-medium text-sm mb-2">Open Graph</h4>
                      <div className="space-y-2 text-sm">
                        {content.metadata.ogTitle && (
                          <div>
                            <span className="text-muted-foreground">OG Title:</span>
                            <span className="ml-2">{content.metadata.ogTitle}</span>
                          </div>
                        )}
                        {content.metadata.ogDescription && (
                          <div>
                            <span className="text-muted-foreground">OG Description:</span>
                            <span className="ml-2">{content.metadata.ogDescription}</span>
                          </div>
                        )}
                        {content.metadata.ogImage && (
                          <div>
                            <span className="text-muted-foreground">OG Image:</span>
                            <span className="ml-2 break-all">{content.metadata.ogImage}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </TabsContent>
          )}

          {/* Screenshot Tab */}
          {showScreenshot && content.screenshot && (
            <TabsContent value="screenshot" className="flex-1">
              <ScrollArea className="h-full">
                <div className="p-4">
                  <img
                    src={content.screenshot}
                    alt="Page screenshot"
                    className="w-full border rounded-lg"
                  />
                </div>
              </ScrollArea>
            </TabsContent>
          )}

          {/* Links Tab */}
          {showLinks && content.links.length > 0 && (
            <TabsContent value="links" className="flex-1">
              <ScrollArea className="h-full">
                <div className="p-4 space-y-2">
                  {content.links.map((link, index) => (
                    <div key={index} className="flex items-center gap-2 p-2 border rounded">
                      <Link className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm truncate">{link.text}</div>
                        <div className="text-xs text-muted-foreground truncate">{link.url}</div>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {link.type}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => window.open(link.url, '_blank')}
                      >
                        <ExternalLink className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>
          )}

          {/* Images Tab */}
          {showImages && content.images.length > 0 && (
            <TabsContent value="images" className="flex-1">
              <ScrollArea className="h-full">
                <div className="p-4 grid grid-cols-2 md:grid-cols-3 gap-4">
                  {content.images.map((image, index) => (
                    <div key={index} className="border rounded-lg overflow-hidden">
                      <img
                        src={image.src}
                        alt={image.alt || 'Image'}
                        className="w-full h-32 object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjI0IiBoZWlnaHQ9IjI0IiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0xMiAxNkM5Ljc5IDEzLjc5IDkuNzkgMTAuMjEgMTIgOEMxNC4yMSAxMC4yMSAxNC4yMSAxMy43OSAxMiAxNloiIGZpbGw9IiM5Q0EzQUYiLz4KPC9zdmc+'
                        }}
                      />
                      <div className="p-2">
                        <div className="text-xs font-medium truncate">
                          {image.alt || 'Untitled'}
                        </div>
                        <div className="text-xs text-muted-foreground truncate">
                          {image.width && image.height && `${image.width}×${image.height}`}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>
          )}

          {/* Raw HTML Tab */}
          <TabsContent value="raw" className="flex-1">
            <ScrollArea className="h-full">
              <div className="p-4">
                <pre className="text-xs bg-muted/50 p-4 rounded-lg overflow-x-auto">
                  <code>{content.html}</code>
                </pre>
              </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
