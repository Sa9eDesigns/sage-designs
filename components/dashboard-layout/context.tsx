'use client'

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { useTheme } from 'next-themes'
import { 
  DashboardLayoutContextValue,
  DashboardLayoutConfig,
  GridConfig,
  ThemeConfig
} from './types'
import { 
  DEFAULT_LAYOUT_CONFIG, 
  DEFAULT_GRID_CONFIG, 
  DEFAULT_THEME_CONFIG,
  SIDEBAR_WIDTHS 
} from './constants'

// ============================================================================
// CONTEXT CREATION
// ============================================================================

const DashboardLayoutContext = createContext<DashboardLayoutContextValue | null>(null)

// ============================================================================
// CUSTOM HOOK
// ============================================================================

export function useDashboardLayout() {
  const context = useContext(DashboardLayoutContext)
  if (!context) {
    throw new Error('useDashboardLayout must be used within a DashboardLayoutProvider')
  }
  return context
}

// ============================================================================
// PROVIDER COMPONENT
// ============================================================================

interface DashboardLayoutProviderProps {
  children: React.ReactNode
  initialConfig?: Partial<DashboardLayoutConfig>
  initialGridConfig?: Partial<GridConfig>
  initialThemeConfig?: Partial<ThemeConfig>
  persistConfig?: boolean
  storageKey?: string
}

export function DashboardLayoutProvider({
  children,
  initialConfig = {},
  initialGridConfig = {},
  initialThemeConfig = {},
  persistConfig = true,
  storageKey = 'dashboard-layout-config',
}: DashboardLayoutProviderProps) {
  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================

  const { theme, setTheme } = useTheme()
  
  // Load persisted config or use defaults
  const [config, setConfig] = useState<DashboardLayoutConfig>(() => {
    if (persistConfig && typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(`${storageKey}-layout`)
        if (saved) {
          return { ...DEFAULT_LAYOUT_CONFIG, ...JSON.parse(saved), ...initialConfig }
        }
      } catch (error) {
        console.warn('Failed to load persisted layout config:', error)
      }
    }
    return { ...DEFAULT_LAYOUT_CONFIG, ...initialConfig }
  })
  
  const [gridConfig, setGridConfig] = useState<GridConfig>(() => {
    if (persistConfig && typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(`${storageKey}-grid`)
        if (saved) {
          return { ...DEFAULT_GRID_CONFIG, ...JSON.parse(saved), ...initialGridConfig }
        }
      } catch (error) {
        console.warn('Failed to load persisted grid config:', error)
      }
    }
    return { ...DEFAULT_GRID_CONFIG, ...initialGridConfig }
  })
  
  const [themeConfig, setThemeConfig] = useState<ThemeConfig>(() => {
    if (persistConfig && typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(`${storageKey}-theme`)
        if (saved) {
          return { ...DEFAULT_THEME_CONFIG, ...JSON.parse(saved), ...initialThemeConfig }
        }
      } catch (error) {
        console.warn('Failed to load persisted theme config:', error)
      }
    }
    return { ...DEFAULT_THEME_CONFIG, ...initialThemeConfig }
  })
  
  const [isMobile, setIsMobile] = useState(false)
  const [sidebarWidth, setSidebarWidth] = useState(SIDEBAR_WIDTHS.default)

  // ============================================================================
  // MOBILE DETECTION
  // ============================================================================

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }
    
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  // ============================================================================
  // PERSISTENCE EFFECTS
  // ============================================================================

  useEffect(() => {
    if (persistConfig && typeof window !== 'undefined') {
      try {
        localStorage.setItem(`${storageKey}-layout`, JSON.stringify(config))
      } catch (error) {
        console.warn('Failed to persist layout config:', error)
      }
    }
  }, [config, persistConfig, storageKey])

  useEffect(() => {
    if (persistConfig && typeof window !== 'undefined') {
      try {
        localStorage.setItem(`${storageKey}-grid`, JSON.stringify(gridConfig))
      } catch (error) {
        console.warn('Failed to persist grid config:', error)
      }
    }
  }, [gridConfig, persistConfig, storageKey])

  useEffect(() => {
    if (persistConfig && typeof window !== 'undefined') {
      try {
        localStorage.setItem(`${storageKey}-theme`, JSON.stringify(themeConfig))
      } catch (error) {
        console.warn('Failed to persist theme config:', error)
      }
    }
  }, [themeConfig, persistConfig, storageKey])

  // ============================================================================
  // UPDATE FUNCTIONS
  // ============================================================================

  const updateConfig = useCallback((updates: Partial<DashboardLayoutConfig>) => {
    setConfig(prev => ({ ...prev, ...updates }))
  }, [])

  const updateGridConfig = useCallback((updates: Partial<GridConfig>) => {
    setGridConfig(prev => ({ ...prev, ...updates }))
  }, [])

  const updateThemeConfig = useCallback((updates: Partial<ThemeConfig>) => {
    setThemeConfig(prev => {
      const newConfig = { ...prev, ...updates }
      
      // Sync with next-themes if mode changes
      if (updates.mode && updates.mode !== prev.mode) {
        setTheme(updates.mode)
      }
      
      return newConfig
    })
  }, [setTheme])

  // ============================================================================
  // CONTEXT VALUE
  // ============================================================================

  const value: DashboardLayoutContextValue = {
    config,
    updateConfig,
    gridConfig,
    updateGridConfig,
    themeConfig,
    updateThemeConfig,
    isMobile,
    sidebarWidth,
    setSidebarWidth,
  }

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <DashboardLayoutContext.Provider value={value}>
      {children}
    </DashboardLayoutContext.Provider>
  )
}

// ============================================================================
// ADDITIONAL HOOKS
// ============================================================================

export function useResponsive() {
  const [breakpoint, setBreakpoint] = useState<'sm' | 'md' | 'lg' | 'xl'>('lg')

  useEffect(() => {
    const updateBreakpoint = () => {
      const width = window.innerWidth
      if (width >= 1280) setBreakpoint('xl')
      else if (width >= 1024) setBreakpoint('lg')
      else if (width >= 768) setBreakpoint('md')
      else setBreakpoint('sm')
    }

    updateBreakpoint()
    window.addEventListener('resize', updateBreakpoint)
    return () => window.removeEventListener('resize', updateBreakpoint)
  }, [])

  return {
    breakpoint,
    isMobile: breakpoint === 'sm',
    isTablet: breakpoint === 'md',
    isDesktop: breakpoint === 'lg' || breakpoint === 'xl',
    isLargeDesktop: breakpoint === 'xl',
  }
}

export function useLayoutPresets() {
  const { updateConfig, updateGridConfig, updateThemeConfig } = useDashboardLayout()

  const applyPreset = useCallback((preset: {
    config: Partial<DashboardLayoutConfig>
    gridConfig?: Partial<GridConfig>
    themeConfig?: Partial<ThemeConfig>
  }) => {
    updateConfig(preset.config)
    if (preset.gridConfig) {
      updateGridConfig(preset.gridConfig)
    }
    if (preset.themeConfig) {
      updateThemeConfig(preset.themeConfig)
    }
  }, [updateConfig, updateGridConfig, updateThemeConfig])

  return { applyPreset }
}
