import { 
  DashboardLayoutConfig, 
  GridConfig, 
  ThemeConfig, 
  BreakpointConfig,
  LayoutPreset 
} from './types'

// ============================================================================
// DEFAULT CONFIGURATIONS
// ============================================================================

export const DEFAULT_LAYOUT_CONFIG: DashboardLayoutConfig = {
  variant: 'default',
  sidebarPosition: 'left',
  sidebarState: 'expanded',
  contentLayout: 'single',
  showHeader: true,
  showFooter: false,
  showBreadcrumbs: true,
  containerMaxWidth: null,
  spacing: 'md',
}

export const DEFAULT_GRID_CONFIG: GridConfig = {
  columns: 12,
  gap: 'md',
  responsive: {
    sm: 1,
    md: 2,
    lg: 3,
    xl: 4,
  },
  autoRows: 'min-content',
  minItemWidth: '280px',
}

export const DEFAULT_THEME_CONFIG: ThemeConfig = {
  mode: 'system',
  borderRadius: '0.5rem',
  fontFamily: 'var(--font-geist-sans)',
}

// ============================================================================
// BREAKPOINTS
// ============================================================================

export const BREAKPOINTS: BreakpointConfig = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
}

// ============================================================================
// SPACING MAPPINGS
// ============================================================================

export const SPACING_MAP = {
  none: '',
  sm: 'gap-2',
  md: 'gap-4',
  lg: 'gap-6',
  xl: 'gap-8',
} as const

export const PADDING_MAP = {
  none: '',
  sm: 'p-2',
  md: 'p-4',
  lg: 'p-6',
  xl: 'p-8',
} as const

// ============================================================================
// GRID COLUMN MAPPINGS
// ============================================================================

export const GRID_COLUMNS_MAP = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4',
  6: 'grid-cols-6',
  12: 'grid-cols-12',
} as const

// ============================================================================
// SIDEBAR CONFIGURATIONS
// ============================================================================

export const SIDEBAR_WIDTHS = {
  collapsed: 64,
  default: 280,
  wide: 320,
  narrow: 240,
} as const

// ============================================================================
// LAYOUT PRESETS
// ============================================================================

export const LAYOUT_PRESETS: LayoutPreset[] = [
  {
    id: 'default',
    name: 'Default Layout',
    description: 'Standard dashboard with left sidebar and header',
    config: {
      ...DEFAULT_LAYOUT_CONFIG,
      variant: 'default',
      sidebarPosition: 'left',
      sidebarState: 'expanded',
    },
    gridConfig: {
      ...DEFAULT_GRID_CONFIG,
      columns: 12,
      gap: 'md',
    },
  },
  {
    id: 'compact',
    name: 'Compact Layout',
    description: 'Space-efficient layout for smaller screens',
    config: {
      ...DEFAULT_LAYOUT_CONFIG,
      variant: 'compact',
      sidebarPosition: 'left',
      sidebarState: 'collapsed',
      spacing: 'sm',
    },
    gridConfig: {
      ...DEFAULT_GRID_CONFIG,
      columns: 6,
      gap: 'sm',
    },
  },
  {
    id: 'wide',
    name: 'Wide Layout',
    description: 'Full-width layout for large displays',
    config: {
      ...DEFAULT_LAYOUT_CONFIG,
      variant: 'wide',
      sidebarPosition: 'left',
      sidebarState: 'expanded',
      containerMaxWidth: null,
    },
    gridConfig: {
      ...DEFAULT_GRID_CONFIG,
      columns: 12,
      gap: 'lg',
    },
  },
  {
    id: 'minimal',
    name: 'Minimal Layout',
    description: 'Clean layout with minimal chrome',
    config: {
      ...DEFAULT_LAYOUT_CONFIG,
      variant: 'minimal',
      sidebarPosition: 'none',
      showHeader: true,
      showFooter: false,
      showBreadcrumbs: false,
    },
    gridConfig: {
      ...DEFAULT_GRID_CONFIG,
      columns: 4,
      gap: 'lg',
    },
  },
  {
    id: 'sidebar-right',
    name: 'Right Sidebar',
    description: 'Layout with sidebar on the right side',
    config: {
      ...DEFAULT_LAYOUT_CONFIG,
      variant: 'default',
      sidebarPosition: 'right',
      sidebarState: 'expanded',
    },
    gridConfig: {
      ...DEFAULT_GRID_CONFIG,
      columns: 12,
      gap: 'md',
    },
  },
  {
    id: 'multi-column',
    name: 'Multi-Column',
    description: 'Multi-column content layout',
    config: {
      ...DEFAULT_LAYOUT_CONFIG,
      variant: 'default',
      contentLayout: 'multi-column',
      sidebarPosition: 'left',
      sidebarState: 'collapsed',
    },
    gridConfig: {
      ...DEFAULT_GRID_CONFIG,
      columns: 6,
      gap: 'md',
    },
  },
]

// ============================================================================
// ANIMATION DURATIONS
// ============================================================================

export const ANIMATION_DURATIONS = {
  fast: 150,
  normal: 300,
  slow: 500,
} as const

// ============================================================================
// Z-INDEX LAYERS
// ============================================================================

export const Z_INDEX = {
  dropdown: 1000,
  sticky: 1020,
  fixed: 1030,
  modalBackdrop: 1040,
  modal: 1050,
  popover: 1060,
  tooltip: 1070,
} as const

// ============================================================================
// THEME COLORS
// ============================================================================

export const THEME_COLORS = {
  primary: {
    50: '#eff6ff',
    100: '#dbeafe',
    500: '#3b82f6',
    600: '#2563eb',
    900: '#1e3a8a',
  },
  gray: {
    50: '#f9fafb',
    100: '#f3f4f6',
    200: '#e5e7eb',
    300: '#d1d5db',
    400: '#9ca3af',
    500: '#6b7280',
    600: '#4b5563',
    700: '#374151',
    800: '#1f2937',
    900: '#111827',
  },
} as const

// ============================================================================
// WIDGET TYPES
// ============================================================================

export const WIDGET_TYPES = {
  CHART: 'chart',
  TABLE: 'table',
  METRIC: 'metric',
  TEXT: 'text',
  IMAGE: 'image',
  CUSTOM: 'custom',
} as const

// ============================================================================
// RESPONSIVE UTILITIES
// ============================================================================

export const RESPONSIVE_CLASSES = {
  hide: {
    sm: 'sm:hidden',
    md: 'md:hidden',
    lg: 'lg:hidden',
    xl: 'xl:hidden',
  },
  show: {
    sm: 'hidden sm:block',
    md: 'hidden md:block',
    lg: 'hidden lg:block',
    xl: 'hidden xl:block',
  },
} as const
