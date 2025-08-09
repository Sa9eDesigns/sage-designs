'use client'

import React, { forwardRef } from 'react'
import { ChevronLeft, ChevronRight, Menu, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { useDashboardLayout } from '../context'
import { cn, getSpacingClass, getTransitionClasses } from '../utils'
import { DashboardHeaderProps } from '../types'

// ============================================================================
// DASHBOARD HEADER
// ============================================================================

export const DashboardHeader = forwardRef<HTMLElement, DashboardHeaderProps>(
  ({
    children,
    title,
    subtitle,
    actions,
    showSidebarToggle = true,
    className
  }, ref) => {
    const { config, updateConfig, isMobile } = useDashboardLayout()

    const toggleSidebar = () => {
      if (isMobile) {
        updateConfig({
          sidebarState: config.sidebarState === 'hidden' ? 'expanded' : 'hidden'
        })
      } else {
        if (config.sidebarState === 'expanded') {
          updateConfig({ sidebarState: 'collapsed' })
        } else if (config.sidebarState === 'collapsed') {
          updateConfig({ sidebarState: 'expanded' })
        } else {
          updateConfig({ sidebarState: 'expanded' })
        }
      }
    }

    const getSidebarToggleIcon = () => {
      if (isMobile) {
        return config.sidebarState === 'hidden' ? <Menu className="h-4 w-4" /> : <X className="h-4 w-4" />
      }

      if (config.sidebarState === 'expanded') {
        return config.sidebarPosition === 'left' ?
          <ChevronLeft className="h-4 w-4" /> :
          <ChevronRight className="h-4 w-4" />
      } else {
        return <Menu className="h-4 w-4" />
      }
    }

    if (!config.showHeader) return null

    return (
      <header
        ref={ref}
        className={cn(
          'sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60',
          getTransitionClasses(['colors', 'transform']),
          config.customClasses?.header,
          className
        )}
      >
        <div className={cn(
          'flex h-14 items-center px-4',
          getSpacingClass(config.spacing)
        )}>
          {/* Sidebar Toggle using Shadcn Button */}
          {showSidebarToggle && config.sidebarPosition !== 'none' && (
            <>
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleSidebar}
                className="mr-2 h-8 w-8"
                aria-label={config.sidebarState === 'expanded' ? 'Collapse sidebar' : 'Expand sidebar'}
              >
                {getSidebarToggleIcon()}
              </Button>
              <Separator orientation="vertical" className="mr-4 h-4" />
            </>
          )}

          {/* Breadcrumbs using Shadcn Breadcrumb */}
          {config.showBreadcrumbs && (
            <Breadcrumb className="mr-4">
              <BreadcrumbList>
                <BreadcrumbItem className="hidden md:block">
                  <BreadcrumbLink href="/dashboard">Dashboard</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden md:block" />
                <BreadcrumbItem>
                  <BreadcrumbPage>{title || 'Current Page'}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          )}

          {/* Title and Content */}
          <div className="flex-1 min-w-0">
            {title && !config.showBreadcrumbs && (
              <div className="space-y-1">
                <h1 className="text-lg font-semibold leading-none tracking-tight">
                  {title}
                </h1>
                {subtitle && (
                  <p className="text-sm text-muted-foreground leading-none">
                    {subtitle}
                  </p>
                )}
              </div>
            )}
            {children && !title && children}
          </div>

          {/* Actions */}
          {actions && (
            <div className="flex items-center space-x-2 ml-4">
              {actions}
            </div>
          )}
        </div>
      </header>
    )
  }
)

DashboardHeader.displayName = 'DashboardHeader'
