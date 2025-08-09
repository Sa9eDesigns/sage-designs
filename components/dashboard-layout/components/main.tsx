'use client'

import React, { forwardRef } from 'react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { SidebarInset } from '@/components/ui/sidebar'
import { useDashboardLayout } from '../context'
import { cn, getSidebarMarginClass, getSpacingClass, getTransitionClasses } from '../utils'
import { DashboardMainProps, DashboardContentProps } from '../types'

// ============================================================================
// DASHBOARD MAIN
// ============================================================================

export const DashboardMain = forwardRef<HTMLElement, DashboardMainProps>(
  ({ children, className }, ref) => {
    const { config, sidebarWidth, isMobile } = useDashboardLayout()

    const hasVisibleSidebar = config.sidebarPosition !== 'none' && config.sidebarState !== 'hidden'
    const isCollapsed = config.sidebarState === 'collapsed'

    // Use SidebarInset for proper integration with Shadcn sidebar
    if (hasVisibleSidebar && !isMobile) {
      return (
        <SidebarInset
          ref={ref}
          className={cn(
            'flex-1',
            getTransitionClasses(['margin']),
            config.customClasses?.main,
            className
          )}
        >
          {children}
        </SidebarInset>
      )
    }

    // Fallback for when no sidebar is used
    return (
      <main
        ref={ref}
        className={cn(
          'flex-1',
          getTransitionClasses(['margin']),
          config.customClasses?.main,
          className
        )}
      >
        {children}
      </main>
    )
  }
)

DashboardMain.displayName = 'DashboardMain'

// ============================================================================
// DASHBOARD CONTENT
// ============================================================================

export const DashboardContent = forwardRef<HTMLDivElement, DashboardContentProps>(
  ({ children, className }, ref) => {
    const { config } = useDashboardLayout()

    const contentClasses = cn(
      'flex-1',
      getSpacingClass(config.spacing),
      // Content layout variants
      config.contentLayout === 'single' && 'p-4',
      config.contentLayout === 'split' && 'grid grid-cols-1 lg:grid-cols-2 gap-4 p-4',
      config.contentLayout === 'multi-column' && 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4',
      className
    )

    return (
      <div ref={ref} className={contentClasses}>
        {children}
      </div>
    )
  }
)

DashboardContent.displayName = 'DashboardContent'

// ============================================================================
// SCROLLABLE CONTENT AREA
// ============================================================================

interface DashboardScrollAreaProps {
  children: React.ReactNode
  className?: string
  maxHeight?: string
}

export const DashboardScrollArea = forwardRef<HTMLDivElement, DashboardScrollAreaProps>(
  ({ children, className, maxHeight = 'calc(100vh - 3.5rem)' }, ref) => {
    return (
      <ScrollArea 
        ref={ref}
        className={cn('w-full', className)}
        style={{ maxHeight }}
      >
        {children}
      </ScrollArea>
    )
  }
)

DashboardScrollArea.displayName = 'DashboardScrollArea'

// ============================================================================
// CONTENT SECTIONS
// ============================================================================

interface DashboardSectionProps {
  children: React.ReactNode
  title?: string
  description?: string
  actions?: React.ReactNode
  className?: string
}

export const DashboardSection = forwardRef<HTMLElement, DashboardSectionProps>(
  ({ children, title, description, actions, className }, ref) => {
    const { config } = useDashboardLayout()

    return (
      <section 
        ref={ref}
        className={cn(
          'space-y-4',
          getSpacingClass(config.spacing),
          className
        )}
      >
        {(title || description || actions) && (
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              {title && (
                <h2 className="text-2xl font-semibold tracking-tight">
                  {title}
                </h2>
              )}
              {description && (
                <p className="text-sm text-muted-foreground">
                  {description}
                </p>
              )}
            </div>
            {actions && (
              <div className="flex items-center space-x-2">
                {actions}
              </div>
            )}
          </div>
        )}
        <div>
          {children}
        </div>
      </section>
    )
  }
)

DashboardSection.displayName = 'DashboardSection'

// ============================================================================
// CONTENT WRAPPER
// ============================================================================

interface DashboardWrapperProps {
  children: React.ReactNode
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full'
  centered?: boolean
  className?: string
}

export const DashboardWrapper = forwardRef<HTMLDivElement, DashboardWrapperProps>(
  ({ children, maxWidth = 'full', centered = false, className }, ref) => {
    const maxWidthClasses = {
      sm: 'max-w-sm',
      md: 'max-w-md',
      lg: 'max-w-4xl',
      xl: 'max-w-6xl',
      '2xl': 'max-w-7xl',
      full: 'max-w-none',
    }

    return (
      <div 
        ref={ref}
        className={cn(
          'w-full',
          maxWidthClasses[maxWidth],
          centered && 'mx-auto',
          className
        )}
      >
        {children}
      </div>
    )
  }
)

DashboardWrapper.displayName = 'DashboardWrapper'
