'use client'

import React, { forwardRef } from 'react'
import { useDashboardLayout } from '../context'
import { cn, getTransitionClasses } from '../utils'
import { DashboardContainerProps } from '../types'

// ============================================================================
// DASHBOARD CONTAINER
// ============================================================================

export const DashboardContainer = forwardRef<HTMLDivElement, DashboardContainerProps>(
  ({ children, className }, ref) => {
    const { config, themeConfig } = useDashboardLayout()
    
    const containerClasses = cn(
      'min-h-screen bg-background text-foreground',
      // Variant-specific styles
      config.variant === 'wide' && 'max-w-none',
      config.variant === 'compact' && 'max-w-6xl mx-auto',
      config.variant === 'minimal' && 'max-w-7xl mx-auto',
      // Custom max width
      config.containerMaxWidth && `max-w-[${config.containerMaxWidth}]`,
      // Transition classes
      getTransitionClasses(['colors']),
      // Custom classes
      config.customClasses?.container,
      className
    )

    const containerStyle = React.useMemo(() => {
      const style: React.CSSProperties = {}
      
      // Apply custom theme variables
      if (themeConfig.customCss) {
        Object.entries(themeConfig.customCss).forEach(([key, value]) => {
          style[`--${key}` as any] = value
        })
      }
      
      // Apply custom font family
      if (themeConfig.fontFamily) {
        style.fontFamily = themeConfig.fontFamily
      }
      
      return style
    }, [themeConfig])

    return (
      <div 
        ref={ref} 
        className={containerClasses}
        style={containerStyle}
      >
        {children}
      </div>
    )
  }
)

DashboardContainer.displayName = 'DashboardContainer'
