'use client'

import React, { forwardRef } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { 
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { useDashboardLayout } from '../context'
import { cn, getSidebarMarginClass, getTransitionClasses } from '../utils'
import { DashboardSidebarProps } from '../types'

// ============================================================================
// DASHBOARD SIDEBAR
// ============================================================================

export const DashboardSidebar = forwardRef<HTMLElement, DashboardSidebarProps>(
  ({ children, className, collapsedContent }, ref) => {
    const { config, updateConfig, isMobile, sidebarWidth } = useDashboardLayout()

    if (config.sidebarPosition === 'none' || config.sidebarState === 'hidden') {
      return null
    }

    const isCollapsed = config.sidebarState === 'collapsed'
    const isLeft = config.sidebarPosition === 'left'
    const isOpen = config.sidebarState === 'expanded'

    const closeSidebar = () => {
      updateConfig({ sidebarState: 'hidden' })
    }

    // Mobile sidebar using Shadcn Sheet
    if (isMobile) {
      return (
        <Sheet open={isOpen} onOpenChange={(open) => {
          updateConfig({ sidebarState: open ? 'expanded' : 'hidden' })
        }}>
          <SheetContent 
            side={isLeft ? 'left' : 'right'}
            className={cn(
              'w-[280px] p-0',
              className
            )}
          >
            <SheetHeader className="sr-only">
              <SheetTitle>Navigation</SheetTitle>
            </SheetHeader>
            <div className="flex h-full flex-col">
              <ScrollArea className="flex-1">
                {children}
              </ScrollArea>
            </div>
          </SheetContent>
        </Sheet>
      )
    }

    // Desktop sidebar using Shadcn Sidebar components
    return (
      <aside
        ref={ref}
        className={cn(
          'fixed inset-y-0 z-40 flex flex-col border-r bg-background',
          isLeft ? 'left-0' : 'right-0',
          getTransitionClasses(['width', 'transform']),
          config.customClasses?.sidebar,
          className
        )}
        style={{
          width: isCollapsed ? '64px' : `${sidebarWidth}px`,
        }}
      >
        {/* Sidebar Header */}
        <div className={cn(
          'flex h-14 items-center border-b px-4',
          isCollapsed && 'justify-center px-2'
        )}>
          {!isCollapsed && (
            <div className="flex-1 text-sm font-medium">
              Navigation
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => updateConfig({ 
              sidebarState: isCollapsed ? 'expanded' : 'collapsed' 
            })}
            className="h-8 w-8"
          >
            <SidebarTrigger />
          </Button>
        </div>

        {/* Sidebar Content */}
        <ScrollArea className="flex-1">
          <div className="p-2">
            {isCollapsed && collapsedContent ? collapsedContent : children}
          </div>
        </ScrollArea>

        {/* Sidebar Footer */}
        <div className={cn(
          'border-t p-4',
          isCollapsed && 'p-2'
        )}>
          {!isCollapsed && (
            <div className="text-xs text-muted-foreground">
              Dashboard Layout System
            </div>
          )}
        </div>
      </aside>
    )
  }
)

DashboardSidebar.displayName = 'DashboardSidebar'

// ============================================================================
// SIDEBAR PROVIDER WRAPPER
// ============================================================================

interface DashboardSidebarProviderProps {
  children: React.ReactNode
  defaultOpen?: boolean
  className?: string
}

export function DashboardSidebarProvider({ 
  children, 
  defaultOpen = true,
  className 
}: DashboardSidebarProviderProps) {
  const { config, sidebarWidth } = useDashboardLayout()

  return (
    <SidebarProvider
      defaultOpen={defaultOpen}
      className={cn('min-h-screen', className)}
      style={{
        '--sidebar-width': `${sidebarWidth}px`,
      } as React.CSSProperties}
    >
      {children}
    </SidebarProvider>
  )
}

// ============================================================================
// SIDEBAR NAVIGATION COMPONENTS
// ============================================================================

interface SidebarNavProps {
  children: React.ReactNode
  className?: string
}

export function SidebarNav({ children, className }: SidebarNavProps) {
  return (
    <nav className={cn('space-y-1', className)}>
      {children}
    </nav>
  )
}

interface SidebarNavItemProps {
  children: React.ReactNode
  href?: string
  active?: boolean
  icon?: React.ReactNode
  onClick?: () => void
  className?: string
}

export function SidebarNavItem({ 
  children, 
  href, 
  active, 
  icon, 
  onClick,
  className 
}: SidebarNavItemProps) {
  const { config } = useDashboardLayout()
  const isCollapsed = config.sidebarState === 'collapsed'

  const Component = href ? 'a' : 'button'
  
  return (
    <Component
      href={href}
      onClick={onClick}
      className={cn(
        'flex w-full items-center rounded-md px-3 py-2 text-sm font-medium transition-colors',
        'hover:bg-accent hover:text-accent-foreground',
        active && 'bg-accent text-accent-foreground',
        isCollapsed && 'justify-center px-2',
        className
      )}
    >
      {icon && (
        <span className={cn(
          'flex h-4 w-4 shrink-0 items-center justify-center',
          !isCollapsed && 'mr-3'
        )}>
          {icon}
        </span>
      )}
      {!isCollapsed && (
        <span className="truncate">{children}</span>
      )}
    </Component>
  )
}

interface SidebarNavGroupProps {
  title?: string
  children: React.ReactNode
  className?: string
}

export function SidebarNavGroup({ title, children, className }: SidebarNavGroupProps) {
  const { config } = useDashboardLayout()
  const isCollapsed = config.sidebarState === 'collapsed'

  return (
    <div className={cn('space-y-2', className)}>
      {title && !isCollapsed && (
        <h4 className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          {title}
        </h4>
      )}
      <div className="space-y-1">
        {children}
      </div>
    </div>
  )
}
