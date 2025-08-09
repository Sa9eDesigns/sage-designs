'use client'

import React, { forwardRef, useState } from 'react'
import { MoreHorizontal, Maximize2, Minimize2, X, Settings, Move } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { cn } from '../utils'
import { WidgetProps, WidgetConfig } from '../types'
import { DashboardGridItem } from './grid'

// ============================================================================
// DASHBOARD WIDGET
// ============================================================================

export const DashboardWidget = forwardRef<HTMLDivElement, WidgetProps>(
  ({ 
    config, 
    children, 
    className, 
    onResize, 
    onMove, 
    onRemove, 
    onConfigure 
  }, ref) => {
    const [isExpanded, setIsExpanded] = useState(false)
    const [showConfig, setShowConfig] = useState(false)

    const handleExpand = () => {
      setIsExpanded(!isExpanded)
      if (onResize) {
        onResize(isExpanded ? config.minWidth || 280 : 600, isExpanded ? config.minHeight || 200 : 400)
      }
    }

    return (
      <>
        <DashboardGridItem
          ref={ref}
          colSpan={isExpanded ? 12 : config.colSpan}
          rowSpan={isExpanded ? 6 : config.rowSpan}
          className={cn('group relative', className)}
        >
          <Card className="h-full flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="space-y-1 flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <CardTitle className="text-base truncate">{config.title}</CardTitle>
                  <Badge variant="outline" className="text-xs">
                    {config.type}
                  </Badge>
                </div>
                {config.id && (
                  <CardDescription className="text-xs">
                    ID: {config.id}
                  </CardDescription>
                )}
              </div>
              
              <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                {config.draggable && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 cursor-move"
                    onMouseDown={(e) => {
                      e.preventDefault()
                      // Drag logic would go here
                      if (onMove) {
                        onMove(0, 0) // Placeholder
                      }
                    }}
                  >
                    <Move className="h-3 w-3" />
                  </Button>
                )}
                
                {config.resizable && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={handleExpand}
                  >
                    {isExpanded ? (
                      <Minimize2 className="h-3 w-3" />
                    ) : (
                      <Maximize2 className="h-3 w-3" />
                    )}
                  </Button>
                )}
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-6 w-6">
                      <MoreHorizontal className="h-3 w-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {config.configurable && (
                      <>
                        <DropdownMenuItem onClick={() => setShowConfig(true)}>
                          <Settings className="mr-2 h-4 w-4" />
                          Configure
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                      </>
                    )}
                    {config.removable && (
                      <DropdownMenuItem 
                        onClick={onRemove}
                        className="text-destructive focus:text-destructive"
                      >
                        <X className="mr-2 h-4 w-4" />
                        Remove
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardHeader>
            
            <CardContent className="flex-1 pt-0 overflow-hidden">
              {children}
            </CardContent>
          </Card>
        </DashboardGridItem>

        {/* Configuration Dialog */}
        {config.configurable && (
          <Dialog open={showConfig} onOpenChange={setShowConfig}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Configure {config.title}</DialogTitle>
                <DialogDescription>
                  Customize the settings for this widget.
                </DialogDescription>
              </DialogHeader>
              <div className="py-4">
                <p className="text-sm text-muted-foreground">
                  Widget configuration interface would go here.
                </p>
                {onConfigure && (
                  <Button onClick={onConfigure} className="mt-4">
                    Apply Configuration
                  </Button>
                )}
              </div>
            </DialogContent>
          </Dialog>
        )}
      </>
    )
  }
)

DashboardWidget.displayName = 'DashboardWidget'

// ============================================================================
// WIDGET TYPES
// ============================================================================

interface MetricWidgetProps {
  title: string
  value: string | number
  change?: {
    value: string | number
    type: 'increase' | 'decrease' | 'neutral'
  }
  description?: string
  config?: Partial<WidgetConfig>
  className?: string
}

export function MetricWidget({ 
  title, 
  value, 
  change, 
  description, 
  config = {},
  className 
}: MetricWidgetProps) {
  const widgetConfig: WidgetConfig = {
    id: `metric-${title.toLowerCase().replace(/\s+/g, '-')}`,
    title,
    type: 'metric',
    colSpan: 3,
    rowSpan: 2,
    resizable: true,
    configurable: true,
    ...config,
  }

  return (
    <DashboardWidget config={widgetConfig} className={className}>
      <div className="space-y-2">
        <div className="text-2xl font-bold">{value}</div>
        {change && (
          <div className={cn(
            'text-sm flex items-center gap-1',
            change.type === 'increase' && 'text-green-600',
            change.type === 'decrease' && 'text-red-600',
            change.type === 'neutral' && 'text-muted-foreground'
          )}>
            <span>{change.value}</span>
          </div>
        )}
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>
    </DashboardWidget>
  )
}

interface ChartWidgetProps {
  title: string
  children: React.ReactNode
  config?: Partial<WidgetConfig>
  className?: string
}

export function ChartWidget({ title, children, config = {}, className }: ChartWidgetProps) {
  const widgetConfig: WidgetConfig = {
    id: `chart-${title.toLowerCase().replace(/\s+/g, '-')}`,
    title,
    type: 'chart',
    colSpan: 6,
    rowSpan: 4,
    resizable: true,
    configurable: true,
    removable: true,
    ...config,
  }

  return (
    <DashboardWidget config={widgetConfig} className={className}>
      <div className="h-full w-full">
        {children}
      </div>
    </DashboardWidget>
  )
}

interface TableWidgetProps {
  title: string
  children: React.ReactNode
  config?: Partial<WidgetConfig>
  className?: string
}

export function TableWidget({ title, children, config = {}, className }: TableWidgetProps) {
  const widgetConfig: WidgetConfig = {
    id: `table-${title.toLowerCase().replace(/\s+/g, '-')}`,
    title,
    type: 'table',
    colSpan: 8,
    rowSpan: 6,
    resizable: true,
    configurable: true,
    removable: true,
    ...config,
  }

  return (
    <DashboardWidget config={widgetConfig} className={className}>
      <div className="h-full w-full overflow-auto">
        {children}
      </div>
    </DashboardWidget>
  )
}

interface CustomWidgetProps {
  title: string
  type: string
  children: React.ReactNode
  config?: Partial<WidgetConfig>
  className?: string
  onResize?: (width: number, height: number) => void
  onMove?: (x: number, y: number) => void
  onRemove?: () => void
  onConfigure?: () => void
}

export function CustomWidget({ 
  title, 
  type, 
  children, 
  config = {}, 
  className,
  onResize,
  onMove,
  onRemove,
  onConfigure
}: CustomWidgetProps) {
  const widgetConfig: WidgetConfig = {
    id: `custom-${title.toLowerCase().replace(/\s+/g, '-')}`,
    title,
    type,
    colSpan: 4,
    rowSpan: 3,
    resizable: true,
    draggable: true,
    configurable: true,
    removable: true,
    ...config,
  }

  return (
    <DashboardWidget 
      config={widgetConfig} 
      className={className}
      onResize={onResize}
      onMove={onMove}
      onRemove={onRemove}
      onConfigure={onConfigure}
    >
      {children}
    </DashboardWidget>
  )
}

// ============================================================================
// WIDGET CONTAINER
// ============================================================================

interface WidgetContainerProps {
  children: React.ReactNode
  className?: string
}

export function WidgetContainer({ children, className }: WidgetContainerProps) {
  return (
    <div className={cn('space-y-4', className)}>
      {children}
    </div>
  )
}
