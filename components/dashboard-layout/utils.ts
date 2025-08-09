import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { 
  SpacingSize, 
  GridColumns, 
  GridConfig, 
  Breakpoint,
  ResponsiveValue 
} from './types'
import { 
  SPACING_MAP, 
  PADDING_MAP, 
  GRID_COLUMNS_MAP, 
  BREAKPOINTS 
} from './constants'

// ============================================================================
// CLASS NAME UTILITIES
// ============================================================================

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// ============================================================================
// SPACING UTILITIES
// ============================================================================

export function getSpacingClass(size: SpacingSize): string {
  return SPACING_MAP[size]
}

export function getPaddingClass(size: SpacingSize): string {
  return PADDING_MAP[size]
}

// ============================================================================
// GRID UTILITIES
// ============================================================================

export function getGridColumnsClass(columns: GridColumns): string {
  return GRID_COLUMNS_MAP[columns]
}

export function getResponsiveGridClasses(responsive: GridConfig['responsive']): string {
  const classes: string[] = []
  
  if (responsive.sm) classes.push(`sm:grid-cols-${responsive.sm}`)
  if (responsive.md) classes.push(`md:grid-cols-${responsive.md}`)
  if (responsive.lg) classes.push(`lg:grid-cols-${responsive.lg}`)
  if (responsive.xl) classes.push(`xl:grid-cols-${responsive.xl}`)
  
  return classes.join(' ')
}

export function getColSpanClass(span: number, breakpoint?: Breakpoint): string {
  const prefix = breakpoint ? `${breakpoint}:` : ''
  return `${prefix}col-span-${span}`
}

export function getRowSpanClass(span: number, breakpoint?: Breakpoint): string {
  const prefix = breakpoint ? `${breakpoint}:` : ''
  return `${prefix}row-span-${span}`
}

// ============================================================================
// RESPONSIVE UTILITIES
// ============================================================================

export function getCurrentBreakpoint(): Breakpoint {
  if (typeof window === 'undefined') return 'lg'
  
  const width = window.innerWidth
  if (width >= BREAKPOINTS.xl) return 'xl'
  if (width >= BREAKPOINTS.lg) return 'lg'
  if (width >= BREAKPOINTS.md) return 'md'
  return 'sm'
}

export function getResponsiveValue<T>(
  value: ResponsiveValue<T>,
  currentBreakpoint: Breakpoint
): T | undefined {
  // Return the most specific value available for the current breakpoint
  switch (currentBreakpoint) {
    case 'xl':
      return value.xl ?? value.lg ?? value.md ?? value.sm ?? value.base
    case 'lg':
      return value.lg ?? value.md ?? value.sm ?? value.base
    case 'md':
      return value.md ?? value.sm ?? value.base
    case 'sm':
      return value.sm ?? value.base
    default:
      return value.base
  }
}

export function createResponsiveClasses<T>(
  value: ResponsiveValue<T>,
  classGenerator: (val: T) => string
): string {
  const classes: string[] = []
  
  if (value.base) classes.push(classGenerator(value.base))
  if (value.sm) classes.push(`sm:${classGenerator(value.sm).replace(/^sm:/, '')}`)
  if (value.md) classes.push(`md:${classGenerator(value.md).replace(/^md:/, '')}`)
  if (value.lg) classes.push(`lg:${classGenerator(value.lg).replace(/^lg:/, '')}`)
  if (value.xl) classes.push(`xl:${classGenerator(value.xl).replace(/^xl:/, '')}`)
  
  return classes.join(' ')
}

// ============================================================================
// LAYOUT UTILITIES
// ============================================================================

export function getSidebarMarginClass(
  position: 'left' | 'right' | 'none',
  width: number,
  isCollapsed: boolean,
  isMobile: boolean
): string {
  if (position === 'none' || isMobile) return ''
  
  const actualWidth = isCollapsed ? 64 : width
  return position === 'left' ? `ml-[${actualWidth}px]` : `mr-[${actualWidth}px]`
}

export function getSidebarTransformClass(
  position: 'left' | 'right',
  isOpen: boolean
): string {
  if (isOpen) return 'translate-x-0'
  
  return position === 'left' ? '-translate-x-full' : 'translate-x-full'
}

// ============================================================================
// ANIMATION UTILITIES
// ============================================================================

export function getTransitionClasses(
  properties: string[] = ['all'],
  duration: 'fast' | 'normal' | 'slow' = 'normal'
): string {
  const durationMap = {
    fast: 'duration-150',
    normal: 'duration-300',
    slow: 'duration-500',
  }
  
  const propertyClasses = properties.map(prop => {
    switch (prop) {
      case 'transform':
        return 'transition-transform'
      case 'opacity':
        return 'transition-opacity'
      case 'colors':
        return 'transition-colors'
      case 'width':
        return 'transition-[width]'
      case 'height':
        return 'transition-[height]'
      default:
        return 'transition-all'
    }
  }).join(' ')
  
  return `${propertyClasses} ${durationMap[duration]} ease-in-out`
}

// ============================================================================
// THEME UTILITIES
// ============================================================================

export function generateCustomCSSVariables(customCss: Record<string, string>): string {
  return Object.entries(customCss)
    .map(([key, value]) => `--${key}: ${value};`)
    .join(' ')
}

export function applyThemeToElement(
  element: HTMLElement,
  customCss: Record<string, string>
): void {
  Object.entries(customCss).forEach(([key, value]) => {
    element.style.setProperty(`--${key}`, value)
  })
}

// ============================================================================
// VALIDATION UTILITIES
// ============================================================================

export function isValidGridColumns(value: any): value is GridColumns {
  return [1, 2, 3, 4, 6, 12].includes(value)
}

export function isValidSpacingSize(value: any): value is SpacingSize {
  return ['none', 'sm', 'md', 'lg', 'xl'].includes(value)
}

export function isValidBreakpoint(value: any): value is Breakpoint {
  return ['sm', 'md', 'lg', 'xl'].includes(value)
}

// ============================================================================
// STORAGE UTILITIES
// ============================================================================

export function safeJSONParse<T>(value: string, fallback: T): T {
  try {
    return JSON.parse(value)
  } catch {
    return fallback
  }
}

export function safeLocalStorageGet(key: string): string | null {
  if (typeof window === 'undefined') return null
  
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function safeLocalStorageSet(key: string, value: string): boolean {
  if (typeof window === 'undefined') return false
  
  try {
    localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}

// ============================================================================
// MEASUREMENT UTILITIES
// ============================================================================

export function pxToRem(px: number, baseFontSize: number = 16): string {
  return `${px / baseFontSize}rem`
}

export function remToPx(rem: number, baseFontSize: number = 16): number {
  return rem * baseFontSize
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

// ============================================================================
// DEBOUNCE UTILITY
// ============================================================================

export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null
  
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}
