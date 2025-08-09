'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { 
  Globe, 
  Search, 
  Eye, 
  Camera, 
  Bot,
  Monitor,
  Settings,
  Maximize2,
  Minimize2,
  ExternalLink
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { WebBrowsingWorkspace } from '@/components/web-browsing/web-browsing-workspace'

interface WebBrowsingPanelProps {
  className?: string
  isExpanded?: boolean
  onToggleExpand?: () => void
  initialQuery?: string
}

export function WebBrowsingPanel({
  className,
  isExpanded = false,
  onToggleExpand,
  initialQuery,
}: WebBrowsingPanelProps) {
  const [isMinimized, setIsMinimized] = useState(false)

  if (isMinimized) {
    return (
      <Card className={cn('w-full', className)}>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4" />
              <CardTitle className="text-sm">Web Browsing</CardTitle>
              <Badge variant="outline" className="text-xs">
                Minimized
              </Badge>
            </div>
            
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsMinimized(false)}
                className="h-6 w-6 p-0"
              >
                <Maximize2 className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>
    )
  }

  return (
    <Card className={cn('flex flex-col h-full', className)}>
      <CardHeader className="pb-2 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4" />
            <CardTitle className="text-sm">Web Browsing</CardTitle>
            <Badge variant="outline" className="text-xs">
              AI-Powered
            </Badge>
          </div>
          
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMinimized(true)}
              className="h-6 w-6 p-0"
              title="Minimize panel"
            >
              <Minimize2 className="h-3 w-3" />
            </Button>
            
            {onToggleExpand && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onToggleExpand}
                className="h-6 w-6 p-0"
                title={isExpanded ? 'Collapse' : 'Expand'}
              >
                <ExternalLink className="h-3 w-3" />
              </Button>
            )}
            
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              title="Settings"
            >
              <Settings className="h-3 w-3" />
            </Button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-1 pt-2">
          <Button variant="outline" size="sm" className="h-7 text-xs">
            <Search className="h-3 w-3 mr-1" />
            Search
          </Button>
          
          <Button variant="outline" size="sm" className="h-7 text-xs">
            <Eye className="h-3 w-3 mr-1" />
            Scrape
          </Button>
          
          <Button variant="outline" size="sm" className="h-7 text-xs">
            <Camera className="h-3 w-3 mr-1" />
            Screenshot
          </Button>
          
          <Button variant="outline" size="sm" className="h-7 text-xs">
            <Bot className="h-3 w-3 mr-1" />
            Analyze
          </Button>
          
          <Button variant="outline" size="sm" className="h-7 text-xs">
            <Monitor className="h-3 w-3 mr-1" />
            Monitor
          </Button>
        </div>
      </CardHeader>

      <Separator />

      <CardContent className="flex-1 p-0 overflow-hidden">
        <WebBrowsingWorkspace
          initialQuery={initialQuery}
          showSearchResults={true}
          showBrowser={true}
          showContentPreview={true}
          showAutomation={false}
          showMonitoring={false}
          layout="horizontal"
          className="h-full"
        />
      </CardContent>
    </Card>
  )
}
