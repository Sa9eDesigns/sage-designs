// ============================================================================
// DASHBOARD LAYOUT SYSTEM - MAIN EXPORTS
// ============================================================================

// Types and interfaces
export * from './types'

// Constants and configuration
export * from './constants'

// Context and hooks
export * from './context'

// Utilities
export * from './utils'

// Core layout components
export * from './components/container'
export * from './components/header'
export * from './components/sidebar'
export * from './components/main'
export * from './components/footer'

// Grid system components
export * from './components/grid'

// Widget system components
export * from './components/widgets'

// Configuration components
export * from './components/configurator'

// ============================================================================
// CONVENIENCE EXPORTS
// ============================================================================

// Main layout components
export {
  DashboardContainer,
} from './components/container'

export {
  DashboardHeader,
} from './components/header'

export {
  DashboardSidebar,
  DashboardSidebarProvider,
  SidebarNav,
  SidebarNavItem,
  SidebarNavGroup,
} from './components/sidebar'

export {
  DashboardMain,
  DashboardContent,
  DashboardScrollArea,
  DashboardSection,
  DashboardWrapper,
} from './components/main'

export {
  DashboardFooter,
  FooterSection,
  FooterLink,
  StickyFooter,
} from './components/footer'

// Grid components
export {
  DashboardGrid,
  DashboardGridItem,
  DashboardAutoGrid,
  DashboardFlexGrid,
  ResponsiveContainer,
  DashboardCardGridItem,
} from './components/grid'

// Widget components
export {
  DashboardWidget,
  MetricWidget,
  ChartWidget,
  TableWidget,
  CustomWidget,
  WidgetContainer,
} from './components/widgets'

// Configuration
export {
  DashboardConfigurator,
} from './components/configurator'

// Context and hooks
export {
  DashboardLayoutProvider,
  useDashboardLayout,
  useResponsive,
  useLayoutPresets,
} from './context'

// ============================================================================
// PRESET LAYOUTS
// ============================================================================

import React from 'react'
import { DashboardLayoutProvider } from './context'
import { DashboardContainer } from './components/container'
import { DashboardHeader } from './components/header'
import { DashboardSidebar } from './components/sidebar'
import { DashboardMain } from './components/main'
import { DashboardFooter } from './components/footer'
import { DashboardLayoutConfig, GridConfig, ThemeConfig } from './types'

interface DashboardLayoutProps {
  children: React.ReactNode
  config?: Partial<DashboardLayoutConfig>
  gridConfig?: Partial<GridConfig>
  themeConfig?: Partial<ThemeConfig>
  header?: {
    title?: string
    subtitle?: string
    actions?: React.ReactNode
    showSidebarToggle?: boolean
  }
  sidebar?: {
    children: React.ReactNode
    collapsedContent?: React.ReactNode
  }
  footer?: {
    children?: React.ReactNode
  }
  className?: string
}

/**
 * Complete dashboard layout with all components pre-configured
 * This is the main component you'll use in most cases
 */
export function DashboardLayout({
  children,
  config,
  gridConfig,
  themeConfig,
  header,
  sidebar,
  footer,
  className,
}: DashboardLayoutProps) {
  return (
    <DashboardLayoutProvider
      initialConfig={config}
      initialGridConfig={gridConfig}
      initialThemeConfig={themeConfig}
    >
      <DashboardContainer className={className}>
        {header && (
          <DashboardHeader
            title={header.title}
            subtitle={header.subtitle}
            actions={header.actions}
            showSidebarToggle={header.showSidebarToggle}
          />
        )}
        
        {sidebar && (
          <DashboardSidebar collapsedContent={sidebar.collapsedContent}>
            {sidebar.children}
          </DashboardSidebar>
        )}
        
        <DashboardMain>
          {children}
        </DashboardMain>
        
        {footer && (
          <DashboardFooter>
            {footer.children}
          </DashboardFooter>
        )}
      </DashboardContainer>
    </DashboardLayoutProvider>
  )
}

// ============================================================================
// LAYOUT VARIANTS
// ============================================================================

/**
 * Minimal dashboard layout - no sidebar, minimal header
 */
export function MinimalDashboardLayout({
  children,
  title,
  actions,
  className,
}: {
  children: React.ReactNode
  title?: string
  actions?: React.ReactNode
  className?: string
}) {
  return (
    <DashboardLayout
      config={{
        variant: 'minimal',
        sidebarPosition: 'none',
        showFooter: false,
        showBreadcrumbs: false,
      }}
      header={{
        title,
        actions,
        showSidebarToggle: false,
      }}
      className={className}
    >
      {children}
    </DashboardLayout>
  )
}

/**
 * Compact dashboard layout - collapsed sidebar by default
 */
export function CompactDashboardLayout({
  children,
  sidebar,
  header,
  className,
}: {
  children: React.ReactNode
  sidebar: React.ReactNode
  header?: {
    title?: string
    subtitle?: string
    actions?: React.ReactNode
  }
  className?: string
}) {
  return (
    <DashboardLayout
      config={{
        variant: 'compact',
        sidebarState: 'collapsed',
        spacing: 'sm',
      }}
      header={header}
      sidebar={{
        children: sidebar,
      }}
      className={className}
    >
      {children}
    </DashboardLayout>
  )
}

/**
 * Wide dashboard layout - full width, expanded sidebar
 */
export function WideDashboardLayout({
  children,
  sidebar,
  header,
  footer,
  className,
}: {
  children: React.ReactNode
  sidebar: React.ReactNode
  header?: {
    title?: string
    subtitle?: string
    actions?: React.ReactNode
  }
  footer?: React.ReactNode
  className?: string
}) {
  return (
    <DashboardLayout
      config={{
        variant: 'wide',
        containerMaxWidth: null,
        spacing: 'lg',
      }}
      gridConfig={{
        columns: 12,
        gap: 'lg',
      }}
      header={header}
      sidebar={{
        children: sidebar,
      }}
      footer={{
        children: footer,
      }}
      className={className}
    >
      {children}
    </DashboardLayout>
  )
}
