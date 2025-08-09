'use client'

import React, { forwardRef } from 'react'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { useDashboardLayout } from '../context'
import { cn, getSpacingClass, getTransitionClasses } from '../utils'
import { DashboardFooterProps } from '../types'

// ============================================================================
// DASHBOARD FOOTER
// ============================================================================

export const DashboardFooter = forwardRef<HTMLElement, DashboardFooterProps>(
  ({ children, className }, ref) => {
    const { config } = useDashboardLayout()

    if (!config.showFooter) return null

    return (
      <footer
        ref={ref}
        className={cn(
          'border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60',
          getTransitionClasses(['colors']),
          config.customClasses?.footer,
          className
        )}
      >
        <div className={cn(
          'container py-4',
          getSpacingClass(config.spacing)
        )}>
          {children || <DefaultFooterContent />}
        </div>
      </footer>
    )
  }
)

DashboardFooter.displayName = 'DashboardFooter'

// ============================================================================
// DEFAULT FOOTER CONTENT
// ============================================================================

function DefaultFooterContent() {
  const { config } = useDashboardLayout()

  return (
    <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
      <div className="flex items-center space-x-4">
        <p className="text-sm text-muted-foreground">
          © 2025 SAGE Designs. All rights reserved.
        </p>
        <Separator orientation="vertical" className="h-4" />
        <Badge variant="outline" className="text-xs">
          Layout: {config.variant}
        </Badge>
      </div>
      
      <div className="flex items-center space-x-4 text-sm text-muted-foreground">
        <a 
          href="/privacy" 
          className="hover:text-foreground transition-colors"
        >
          Privacy
        </a>
        <Separator orientation="vertical" className="h-4" />
        <a 
          href="/terms" 
          className="hover:text-foreground transition-colors"
        >
          Terms
        </a>
        <Separator orientation="vertical" className="h-4" />
        <a 
          href="/support" 
          className="hover:text-foreground transition-colors"
        >
          Support
        </a>
      </div>
    </div>
  )
}

// ============================================================================
// FOOTER COMPONENTS
// ============================================================================

interface FooterSectionProps {
  title?: string
  children: React.ReactNode
  className?: string
}

export function FooterSection({ title, children, className }: FooterSectionProps) {
  return (
    <div className={cn('space-y-2', className)}>
      {title && (
        <h4 className="text-sm font-semibold text-foreground">
          {title}
        </h4>
      )}
      <div className="space-y-1">
        {children}
      </div>
    </div>
  )
}

interface FooterLinkProps {
  href: string
  children: React.ReactNode
  external?: boolean
  className?: string
}

export function FooterLink({ href, children, external, className }: FooterLinkProps) {
  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      className={cn(
        'text-sm text-muted-foreground hover:text-foreground transition-colors',
        className
      )}
    >
      {children}
    </a>
  )
}

// ============================================================================
// STICKY FOOTER
// ============================================================================

interface StickyFooterProps {
  children: React.ReactNode
  className?: string
}

export const StickyFooter = forwardRef<HTMLElement, StickyFooterProps>(
  ({ children, className }, ref) => {
    const { config } = useDashboardLayout()

    if (!config.showFooter) return null

    return (
      <footer
        ref={ref}
        className={cn(
          'sticky bottom-0 z-40 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60',
          getTransitionClasses(['colors']),
          config.customClasses?.footer,
          className
        )}
      >
        <div className={cn(
          'container py-2',
          getSpacingClass(config.spacing)
        )}>
          {children}
        </div>
      </footer>
    )
  }
)

StickyFooter.displayName = 'StickyFooter'
