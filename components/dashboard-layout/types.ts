// ============================================================================
// DASHBOARD LAYOUT TYPES
// ============================================================================

export type LayoutVariant = 'default' | 'compact' | 'wide' | 'minimal'
export type SidebarPosition = 'left' | 'right' | 'none'
export type SidebarState = 'expanded' | 'collapsed' | 'hidden'
export type ContentLayout = 'single' | 'split' | 'multi-column'
export type GridColumns = 1 | 2 | 3 | 4 | 6 | 12
export type SpacingSize = 'none' | 'sm' | 'md' | 'lg' | 'xl'
export type ThemeMode = 'light' | 'dark' | 'system'

// ============================================================================
// CONFIGURATION INTERFACES
// ============================================================================

export interface DashboardLayoutConfig {
  variant: LayoutVariant
  sidebarPosition: SidebarPosition
  sidebarState: SidebarState
  contentLayout: ContentLayout
  showHeader: boolean
  showFooter: boolean
  showBreadcrumbs: boolean
  containerMaxWidth: string | null
  spacing: SpacingSize
  customClasses?: {
    container?: string
    header?: string
    sidebar?: string
    main?: string
    footer?: string
  }
}

export interface GridConfig {
  columns: GridColumns
  gap: SpacingSize
  responsive: {
    sm?: GridColumns
    md?: GridColumns
    lg?: GridColumns
    xl?: GridColumns
  }
  autoRows?: string
  minItemWidth?: string
}

export interface ThemeConfig {
  mode: ThemeMode
  primaryColor?: string
  accentColor?: string
  borderRadius?: string
  fontFamily?: string
  customCss?: Record<string, string>
}

// ============================================================================
// CONTEXT INTERFACES
// ============================================================================

export interface DashboardLayoutContextValue {
  config: DashboardLayoutConfig
  updateConfig: (updates: Partial<DashboardLayoutConfig>) => void
  gridConfig: GridConfig
  updateGridConfig: (updates: Partial<GridConfig>) => void
  themeConfig: ThemeConfig
  updateThemeConfig: (updates: Partial<ThemeConfig>) => void
  isMobile: boolean
  sidebarWidth: number
  setSidebarWidth: (width: number) => void
}

// ============================================================================
// COMPONENT PROPS INTERFACES
// ============================================================================

export interface DashboardContainerProps {
  children: React.ReactNode
  className?: string
}

export interface DashboardHeaderProps {
  children?: React.ReactNode
  title?: string
  subtitle?: string
  actions?: React.ReactNode
  showSidebarToggle?: boolean
  className?: string
}

export interface DashboardSidebarProps {
  children: React.ReactNode
  className?: string
  collapsedContent?: React.ReactNode
}

export interface DashboardMainProps {
  children: React.ReactNode
  className?: string
}

export interface DashboardFooterProps {
  children?: React.ReactNode
  className?: string
}

export interface DashboardContentProps {
  children: React.ReactNode
  className?: string
}

// ============================================================================
// GRID COMPONENT PROPS
// ============================================================================

export interface DashboardGridProps {
  children: React.ReactNode
  columns?: GridColumns
  gap?: SpacingSize
  responsive?: {
    sm?: GridColumns
    md?: GridColumns
    lg?: GridColumns
    xl?: GridColumns
  }
  autoRows?: string
  className?: string
}

export interface DashboardGridItemProps {
  children: React.ReactNode
  colSpan?: number
  rowSpan?: number
  colStart?: number
  rowStart?: number
  responsive?: {
    sm?: { colSpan?: number; rowSpan?: number }
    md?: { colSpan?: number; rowSpan?: number }
    lg?: { colSpan?: number; rowSpan?: number }
    xl?: { colSpan?: number; rowSpan?: number }
  }
  className?: string
}

export interface DashboardAutoGridProps {
  children: React.ReactNode
  minItemWidth?: string
  gap?: SpacingSize
  className?: string
}

export interface DashboardFlexGridProps {
  children: React.ReactNode
  gap?: SpacingSize
  wrap?: boolean
  direction?: 'row' | 'column'
  justify?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly'
  align?: 'start' | 'center' | 'end' | 'stretch'
  className?: string
}

export interface ResponsiveContainerProps {
  children: React.ReactNode
  breakpoint?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

// ============================================================================
// WIDGET SYSTEM TYPES
// ============================================================================

export interface WidgetConfig {
  id: string
  title: string
  type: string
  colSpan?: number
  rowSpan?: number
  minWidth?: number
  minHeight?: number
  resizable?: boolean
  draggable?: boolean
  removable?: boolean
  configurable?: boolean
}

export interface WidgetProps {
  config: WidgetConfig
  children: React.ReactNode
  className?: string
  onResize?: (width: number, height: number) => void
  onMove?: (x: number, y: number) => void
  onRemove?: () => void
  onConfigure?: () => void
}

// ============================================================================
// LAYOUT PRESET TYPES
// ============================================================================

export interface LayoutPreset {
  id: string
  name: string
  description: string
  config: DashboardLayoutConfig
  gridConfig: GridConfig
  themeConfig?: Partial<ThemeConfig>
  preview?: string
}

// ============================================================================
// UTILITY TYPES
// ============================================================================

export type Breakpoint = 'sm' | 'md' | 'lg' | 'xl'

export interface BreakpointConfig {
  sm: number
  md: number
  lg: number
  xl: number
}

export interface ResponsiveValue<T> {
  base?: T
  sm?: T
  md?: T
  lg?: T
  xl?: T
}
