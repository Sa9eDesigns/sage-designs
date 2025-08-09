'use client'

import React, { forwardRef, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useDashboardLayout } from '../context'
import { 
  cn, 
  getSpacingClass, 
  getGridColumnsClass, 
  getResponsiveGridClasses,
  getColSpanClass,
  getRowSpanClass
} from '../utils'
import { 
  DashboardGridProps,
  DashboardGridItemProps,
  DashboardAutoGridProps,
  DashboardFlexGridProps,
  ResponsiveContainerProps,
  GridColumns,
  SpacingSize 
} from '../types'

// ============================================================================
// DASHBOARD GRID
// ============================================================================

export const DashboardGrid = forwardRef<HTMLDivElement, DashboardGridProps>(
  ({ children, columns, gap, responsive, autoRows, className }, ref) => {
    const { gridConfig } = useDashboardLayout()

    const finalColumns = columns ?? gridConfig.columns
    const finalGap = gap ?? gridConfig.gap
    const finalResponsive = responsive ?? gridConfig.responsive
    const finalAutoRows = autoRows ?? gridConfig.autoRows

    const gridClasses = cn(
      'grid w-full',
      getGridColumnsClass(finalColumns),
      getSpacingClass(finalGap),
      getResponsiveGridClasses(finalResponsive),
      className
    )

    const gridStyle = useMemo(() => ({
      gridAutoRows: finalAutoRows,
    }), [finalAutoRows])

    return (
      <div ref={ref} className={gridClasses} style={gridStyle}>
        {children}
      </div>
    )
  }
)

DashboardGrid.displayName = 'DashboardGrid'

// ============================================================================
// DASHBOARD GRID ITEM
// ============================================================================

export const DashboardGridItem = forwardRef<HTMLDivElement, DashboardGridItemProps>(
  ({ children, colSpan, rowSpan, colStart, rowStart, responsive, className }, ref) => {
    const gridItemClasses = cn(
      // Base spans
      colSpan && getColSpanClass(colSpan),
      rowSpan && getRowSpanClass(rowSpan),
      // Base positioning
      colStart && `col-start-${colStart}`,
      rowStart && `row-start-${rowStart}`,
      // Responsive spans
      responsive?.sm?.colSpan && getColSpanClass(responsive.sm.colSpan, 'sm'),
      responsive?.md?.colSpan && getColSpanClass(responsive.md.colSpan, 'md'),
      responsive?.lg?.colSpan && getColSpanClass(responsive.lg.colSpan, 'lg'),
      responsive?.xl?.colSpan && getColSpanClass(responsive.xl.colSpan, 'xl'),
      responsive?.sm?.rowSpan && getRowSpanClass(responsive.sm.rowSpan, 'sm'),
      responsive?.md?.rowSpan && getRowSpanClass(responsive.md.rowSpan, 'md'),
      responsive?.lg?.rowSpan && getRowSpanClass(responsive.lg.rowSpan, 'lg'),
      responsive?.xl?.rowSpan && getRowSpanClass(responsive.xl.rowSpan, 'xl'),
      className
    )

    return (
      <div ref={ref} className={gridItemClasses}>
        {children}
      </div>
    )
  }
)

DashboardGridItem.displayName = 'DashboardGridItem'

// ============================================================================
// AUTO GRID (Masonry-like layout)
// ============================================================================

export const DashboardAutoGrid = forwardRef<HTMLDivElement, DashboardAutoGridProps>(
  ({ children, minItemWidth, gap, className }, ref) => {
    const { gridConfig } = useDashboardLayout()

    const finalMinWidth = minItemWidth ?? gridConfig.minItemWidth ?? '280px'
    const finalGap = gap ?? gridConfig.gap

    const autoGridClasses = cn(
      'grid w-full',
      getSpacingClass(finalGap),
      className
    )

    const autoGridStyle = useMemo(() => ({
      gridTemplateColumns: `repeat(auto-fill, minmax(${finalMinWidth}, 1fr))`,
      gridAutoRows: 'min-content',
    }), [finalMinWidth])

    return (
      <div ref={ref} className={autoGridClasses} style={autoGridStyle}>
        {children}
      </div>
    )
  }
)

DashboardAutoGrid.displayName = 'DashboardAutoGrid'

// ============================================================================
// FLEX GRID
// ============================================================================

export const DashboardFlexGrid = forwardRef<HTMLDivElement, DashboardFlexGridProps>(
  ({ 
    children, 
    gap, 
    wrap = true, 
    direction = 'row', 
    justify = 'start', 
    align = 'stretch',
    className 
  }, ref) => {
    const { gridConfig } = useDashboardLayout()
    const finalGap = gap ?? gridConfig.gap

    const flexClasses = cn(
      'flex w-full',
      direction === 'column' ? 'flex-col' : 'flex-row',
      wrap && 'flex-wrap',
      // Justify content
      justify === 'start' && 'justify-start',
      justify === 'center' && 'justify-center',
      justify === 'end' && 'justify-end',
      justify === 'between' && 'justify-between',
      justify === 'around' && 'justify-around',
      justify === 'evenly' && 'justify-evenly',
      // Align items
      align === 'start' && 'items-start',
      align === 'center' && 'items-center',
      align === 'end' && 'items-end',
      align === 'stretch' && 'items-stretch',
      getSpacingClass(finalGap),
      className
    )

    return (
      <div ref={ref} className={flexClasses}>
        {children}
      </div>
    )
  }
)

DashboardFlexGrid.displayName = 'DashboardFlexGrid'

// ============================================================================
// RESPONSIVE CONTAINER
// ============================================================================

export const ResponsiveContainer = forwardRef<HTMLDivElement, ResponsiveContainerProps>(
  ({ children, breakpoint = 'lg', className }, ref) => {
    const containerClasses = cn(
      'w-full mx-auto px-4',
      breakpoint === 'sm' && 'max-w-sm',
      breakpoint === 'md' && 'max-w-md',
      breakpoint === 'lg' && 'max-w-4xl',
      breakpoint === 'xl' && 'max-w-6xl',
      className
    )

    return (
      <div ref={ref} className={containerClasses}>
        {children}
      </div>
    )
  }
)

ResponsiveContainer.displayName = 'ResponsiveContainer'

// ============================================================================
// DASHBOARD CARD GRID ITEM (Combines Card with Grid Item)
// ============================================================================

interface DashboardCardGridItemProps extends DashboardGridItemProps {
  title?: string
  description?: string
  headerActions?: React.ReactNode
  variant?: 'default' | 'outline' | 'ghost'
}

export const DashboardCardGridItem = forwardRef<HTMLDivElement, DashboardCardGridItemProps>(
  ({ 
    children, 
    title, 
    description, 
    headerActions,
    variant = 'default',
    colSpan, 
    rowSpan, 
    colStart, 
    rowStart, 
    responsive, 
    className,
    ...props 
  }, ref) => {
    return (
      <DashboardGridItem
        colSpan={colSpan}
        rowSpan={rowSpan}
        colStart={colStart}
        rowStart={rowStart}
        responsive={responsive}
        className={className}
        {...props}
      >
        <Card 
          ref={ref}
          className={cn(
            'h-full',
            variant === 'outline' && 'border-2',
            variant === 'ghost' && 'border-0 shadow-none'
          )}
        >
          {(title || description || headerActions) && (
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="space-y-1">
                {title && <CardTitle className="text-base">{title}</CardTitle>}
                {description && (
                  <CardDescription className="text-sm">
                    {description}
                  </CardDescription>
                )}
              </div>
              {headerActions && (
                <div className="flex items-center space-x-2">
                  {headerActions}
                </div>
              )}
            </CardHeader>
          )}
          <CardContent className="pt-0">
            {children}
          </CardContent>
        </Card>
      </DashboardGridItem>
    )
  }
)

DashboardCardGridItem.displayName = 'DashboardCardGridItem'
