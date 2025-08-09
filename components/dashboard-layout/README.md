# Dashboard Layout System

A comprehensive, flexible dashboard layout system built with React 18+, TypeScript, and Shadcn/ui components. This system provides a modular approach to building dashboard interfaces with responsive design, theme integration, and extensive customization options.

## Features

- 🎨 **Shadcn/ui Integration** - Built on top of Shadcn components and theme system
- 📱 **Responsive Design** - Seamless adaptation across desktop, tablet, and mobile
- 🎛️ **Flexible Configuration** - Extensive customization options for layouts and grids
- 🧩 **Modular Architecture** - Well-organized components in dedicated directories
- 🌙 **Theme Support** - Full integration with next-themes for light/dark modes
- 📊 **Widget System** - Pre-built widgets with drag-and-drop capabilities
- ⚡ **TypeScript** - Full type safety and excellent developer experience
- 🎯 **Modern React** - Uses React 18+ features and best practices

## Quick Start

### Basic Usage

```tsx
import { DashboardLayout } from '@/components/dashboard-layout'

export default function MyDashboard() {
  return (
    <DashboardLayout
      header={{
        title: "My Dashboard",
        subtitle: "Welcome back!",
        actions: <Button>Action</Button>
      }}
      sidebar={{
        children: <Navigation />
      }}
    >
      <div>Your dashboard content here</div>
    </DashboardLayout>
  )
}
```

### With Grid System

```tsx
import { 
  DashboardLayout, 
  DashboardGrid, 
  MetricWidget, 
  ChartWidget 
} from '@/components/dashboard-layout'

export default function GridDashboard() {
  return (
    <DashboardLayout
      config={{ variant: 'wide' }}
      gridConfig={{ columns: 12, gap: 'lg' }}
      header={{ title: "Analytics Dashboard" }}
      sidebar={{ children: <Navigation /> }}
    >
      <DashboardGrid>
        <MetricWidget
          title="Total Users"
          value="12,345"
          change={{ value: "+12%", type: "increase" }}
          config={{ colSpan: 3 }}
        />
        <ChartWidget
          title="Revenue Trend"
          config={{ colSpan: 9 }}
        >
          <YourChartComponent />
        </ChartWidget>
      </DashboardGrid>
    </DashboardLayout>
  )
}
```

## Components

### Core Layout Components

#### DashboardLayout
The main layout component that combines all other components.

```tsx
interface DashboardLayoutProps {
  children: React.ReactNode
  config?: Partial<DashboardLayoutConfig>
  gridConfig?: Partial<GridConfig>
  themeConfig?: Partial<ThemeConfig>
  header?: HeaderConfig
  sidebar?: SidebarConfig
  footer?: FooterConfig
  className?: string
}
```

#### DashboardContainer
The root container component with theme integration.

#### DashboardHeader
Responsive header with breadcrumbs, actions, and sidebar toggle.

#### DashboardSidebar
Collapsible sidebar with mobile sheet integration.

#### DashboardMain
Main content area with proper spacing and responsive behavior.

#### DashboardFooter
Optional footer component with customizable content.

### Grid System Components

#### DashboardGrid
Flexible grid container with responsive breakpoints.

```tsx
<DashboardGrid
  columns={12}
  gap="md"
  responsive={{
    sm: 1,
    md: 2,
    lg: 3,
    xl: 4
  }}
>
  {children}
</DashboardGrid>
```

#### DashboardGridItem
Grid item with column/row span support.

```tsx
<DashboardGridItem
  colSpan={6}
  rowSpan={2}
  responsive={{
    sm: { colSpan: 12 },
    lg: { colSpan: 6 }
  }}
>
  Content
</DashboardGridItem>
```

#### DashboardAutoGrid
Auto-sizing grid for masonry-like layouts.

#### DashboardFlexGrid
Flexbox-based grid alternative.

### Widget Components

#### MetricWidget
Pre-built metric display widget.

```tsx
<MetricWidget
  title="Revenue"
  value="$45,678"
  change={{ value: "+8%", type: "increase" }}
  description="Monthly recurring revenue"
/>
```

#### ChartWidget
Container for chart components.

#### TableWidget
Container for table/list components.

#### CustomWidget
Flexible widget for custom content.

## Configuration

### Layout Configuration

```tsx
interface DashboardLayoutConfig {
  variant: 'default' | 'compact' | 'wide' | 'minimal'
  sidebarPosition: 'left' | 'right' | 'none'
  sidebarState: 'expanded' | 'collapsed' | 'hidden'
  contentLayout: 'single' | 'split' | 'multi-column'
  showHeader: boolean
  showFooter: boolean
  showBreadcrumbs: boolean
  containerMaxWidth: string | null
  spacing: 'none' | 'sm' | 'md' | 'lg' | 'xl'
  customClasses?: {
    container?: string
    header?: string
    sidebar?: string
    main?: string
    footer?: string
  }
}
```

### Grid Configuration

```tsx
interface GridConfig {
  columns: 1 | 2 | 3 | 4 | 6 | 12
  gap: 'none' | 'sm' | 'md' | 'lg' | 'xl'
  responsive: {
    sm?: GridColumns
    md?: GridColumns
    lg?: GridColumns
    xl?: GridColumns
  }
  autoRows?: string
  minItemWidth?: string
}
```

## Layout Variants

### Default Layout
Standard dashboard with left sidebar and header.

### Compact Layout
Space-efficient layout for smaller screens.

### Wide Layout
Full-width layout for large displays.

### Minimal Layout
Clean layout with minimal chrome.

## Responsive Breakpoints

- **sm**: 640px+
- **md**: 768px+
- **lg**: 1024px+
- **xl**: 1280px+

## Theme Integration

The system fully integrates with Shadcn's theme system and next-themes:

```tsx
// Automatic theme detection and switching
<DashboardLayout
  themeConfig={{
    mode: 'system', // 'light' | 'dark' | 'system'
    customCss: {
      'primary-color': '#3b82f6',
      'border-radius': '0.5rem'
    }
  }}
>
  {children}
</DashboardLayout>
```

## Advanced Usage

### Custom Sidebar Navigation

```tsx
import { SidebarNav, SidebarNavItem, SidebarNavGroup } from '@/components/dashboard-layout'

function CustomSidebar() {
  return (
    <div className="space-y-4">
      <SidebarNavGroup title="Main">
        <SidebarNavItem href="/dashboard" active icon={<Home />}>
          Dashboard
        </SidebarNavItem>
        <SidebarNavItem href="/analytics" icon={<BarChart />}>
          Analytics
        </SidebarNavItem>
      </SidebarNavGroup>
    </div>
  )
}
```

### Configuration Dialog

```tsx
import { DashboardConfigurator } from '@/components/dashboard-layout'

// Add to header actions
<DashboardConfigurator 
  trigger={<Button variant="outline">Settings</Button>}
/>
```

### Persistent Configuration

```tsx
<DashboardLayoutProvider
  persistConfig={true}
  storageKey="my-dashboard-config"
  initialConfig={{ variant: 'wide' }}
>
  <MyDashboard />
</DashboardLayoutProvider>
```

## Best Practices

1. **Use TypeScript** - Take advantage of full type safety
2. **Responsive Design** - Always consider mobile-first approach
3. **Performance** - Use React.memo for expensive components
4. **Accessibility** - Leverage Shadcn's built-in accessibility features
5. **Theming** - Stick to CSS variables for consistent theming
6. **Modularity** - Keep components focused and reusable

## Examples

See the `/app/dashboard/page.tsx` file for a complete implementation example.

## Contributing

When adding new components:
1. Follow the existing TypeScript patterns
2. Use Shadcn components as building blocks
3. Ensure responsive design
4. Add proper documentation
5. Include usage examples
