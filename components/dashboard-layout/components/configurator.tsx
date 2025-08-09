'use client'

import React, { useState } from 'react'
import { Settings, Monitor, Smartphone, Tablet, Layout, Sidebar, Grid, Palette, Sun, Moon } from 'lucide-react'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Slider } from '@/components/ui/slider'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useDashboardLayout } from '../context'
import { cn } from '../utils'
import { 
  LayoutVariant, 
  SidebarPosition, 
  SidebarState, 
  ContentLayout, 
  GridColumns, 
  SpacingSize 
} from '../types'
import { LAYOUT_PRESETS } from '../constants'

// ============================================================================
// DASHBOARD CONFIGURATOR
// ============================================================================

interface DashboardConfiguratorProps {
  trigger?: React.ReactNode
  className?: string
}

export function DashboardConfigurator({ trigger, className }: DashboardConfiguratorProps) {
  const { 
    config, 
    updateConfig, 
    gridConfig, 
    updateGridConfig, 
    themeConfig,
    updateThemeConfig,
    sidebarWidth, 
    setSidebarWidth 
  } = useDashboardLayout()
  const { theme, setTheme } = useTheme()
  const [open, setOpen] = useState(false)

  const defaultTrigger = (
    <Button variant="outline" size="icon">
      <Settings className="h-4 w-4" />
    </Button>
  )

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || defaultTrigger}
      </DialogTrigger>
      <DialogContent className={cn("max-w-4xl max-h-[80vh]", className)}>
        <DialogHeader>
          <DialogTitle>Dashboard Configuration</DialogTitle>
          <DialogDescription>
            Customize your dashboard layout, grid system, and appearance.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="h-[60vh]">
          <Tabs defaultValue="layout" className="w-full">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="layout">Layout</TabsTrigger>
              <TabsTrigger value="sidebar">Sidebar</TabsTrigger>
              <TabsTrigger value="grid">Grid</TabsTrigger>
              <TabsTrigger value="theme">Theme</TabsTrigger>
              <TabsTrigger value="presets">Presets</TabsTrigger>
            </TabsList>

            {/* Layout Configuration */}
            <TabsContent value="layout" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Layout className="h-4 w-4" />
                    Layout Variant
                  </CardTitle>
                  <CardDescription>
                    Choose the overall layout style for your dashboard.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    {(['default', 'compact', 'wide', 'minimal'] as LayoutVariant[]).map((variant) => (
                      <LayoutVariantCard
                        key={variant}
                        variant={variant}
                        selected={config.variant === variant}
                        onSelect={() => updateConfig({ variant })}
                      />
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Content Layout</CardTitle>
                  <CardDescription>
                    Configure how content is arranged in the main area.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Select
                    value={config.contentLayout}
                    onValueChange={(value: ContentLayout) => updateConfig({ contentLayout: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="single">Single Column</SelectItem>
                      <SelectItem value="split">Split View</SelectItem>
                      <SelectItem value="multi-column">Multi-Column</SelectItem>
                    </SelectContent>
                  </Select>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Layout Elements</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="show-header">Show Header</Label>
                    <Switch
                      id="show-header"
                      checked={config.showHeader}
                      onCheckedChange={(showHeader) => updateConfig({ showHeader })}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="show-footer">Show Footer</Label>
                    <Switch
                      id="show-footer"
                      checked={config.showFooter}
                      onCheckedChange={(showFooter) => updateConfig({ showFooter })}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="show-breadcrumbs">Show Breadcrumbs</Label>
                    <Switch
                      id="show-breadcrumbs"
                      checked={config.showBreadcrumbs}
                      onCheckedChange={(showBreadcrumbs) => updateConfig({ showBreadcrumbs })}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Sidebar Configuration */}
            <TabsContent value="sidebar" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sidebar className="h-4 w-4" />
                    Sidebar Settings
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <Label>Position</Label>
                    <Select
                      value={config.sidebarPosition}
                      onValueChange={(value: SidebarPosition) => updateConfig({ sidebarPosition: value })}
                    >
                      <SelectTrigger className="mt-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="left">Left</SelectItem>
                        <SelectItem value="right">Right</SelectItem>
                        <SelectItem value="none">Hidden</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Default State</Label>
                    <Select
                      value={config.sidebarState}
                      onValueChange={(value: SidebarState) => updateConfig({ sidebarState: value })}
                      disabled={config.sidebarPosition === 'none'}
                    >
                      <SelectTrigger className="mt-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="expanded">Expanded</SelectItem>
                        <SelectItem value="collapsed">Collapsed</SelectItem>
                        <SelectItem value="hidden">Hidden</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Width</Label>
                    <div className="mt-2 space-y-2">
                      <Slider
                        value={[sidebarWidth]}
                        onValueChange={([value]) => setSidebarWidth(value)}
                        min={200}
                        max={400}
                        step={10}
                        disabled={config.sidebarPosition === 'none'}
                      />
                      <div className="text-sm text-muted-foreground text-center">
                        {sidebarWidth}px
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Grid Configuration */}
            <TabsContent value="grid" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Grid className="h-4 w-4" />
                    Grid System
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <Label>Base Columns</Label>
                    <Select
                      value={gridConfig.columns.toString()}
                      onValueChange={(value) => updateGridConfig({ columns: parseInt(value) as GridColumns })}
                    >
                      <SelectTrigger className="mt-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1 Column</SelectItem>
                        <SelectItem value="2">2 Columns</SelectItem>
                        <SelectItem value="3">3 Columns</SelectItem>
                        <SelectItem value="4">4 Columns</SelectItem>
                        <SelectItem value="6">6 Columns</SelectItem>
                        <SelectItem value="12">12 Columns</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Gap Size</Label>
                    <Select
                      value={gridConfig.gap}
                      onValueChange={(value: SpacingSize) => updateGridConfig({ gap: value })}
                    >
                      <SelectTrigger className="mt-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        <SelectItem value="sm">Small</SelectItem>
                        <SelectItem value="md">Medium</SelectItem>
                        <SelectItem value="lg">Large</SelectItem>
                        <SelectItem value="xl">Extra Large</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Theme Configuration */}
            <TabsContent value="theme" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Palette className="h-4 w-4" />
                    Theme Settings
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <Label>Color Mode</Label>
                    <div className="grid grid-cols-3 gap-3 mt-2">
                      <ThemeOption
                        theme="light"
                        label="Light"
                        icon={Sun}
                        selected={theme === 'light'}
                        onClick={() => setTheme('light')}
                      />
                      <ThemeOption
                        theme="dark"
                        label="Dark"
                        icon={Moon}
                        selected={theme === 'dark'}
                        onClick={() => setTheme('dark')}
                      />
                      <ThemeOption
                        theme="system"
                        label="System"
                        icon={Monitor}
                        selected={theme === 'system'}
                        onClick={() => setTheme('system')}
                      />
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <Label>Overall Spacing</Label>
                    <Select
                      value={config.spacing}
                      onValueChange={(value: SpacingSize) => updateConfig({ spacing: value })}
                    >
                      <SelectTrigger className="mt-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        <SelectItem value="sm">Small</SelectItem>
                        <SelectItem value="md">Medium</SelectItem>
                        <SelectItem value="lg">Large</SelectItem>
                        <SelectItem value="xl">Extra Large</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Presets */}
            <TabsContent value="presets" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Layout Presets</CardTitle>
                  <CardDescription>
                    Quick configurations for common dashboard layouts.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {LAYOUT_PRESETS.map((preset) => (
                      <PresetCard
                        key={preset.id}
                        preset={preset}
                        onApply={() => {
                          updateConfig(preset.config)
                          updateGridConfig(preset.gridConfig)
                          if (preset.themeConfig) {
                            updateThemeConfig(preset.themeConfig)
                          }
                        }}
                      />
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}

// ============================================================================
// HELPER COMPONENTS
// ============================================================================

interface LayoutVariantCardProps {
  variant: LayoutVariant
  selected: boolean
  onSelect: () => void
}

function LayoutVariantCard({ variant, selected, onSelect }: LayoutVariantCardProps) {
  const descriptions = {
    default: 'Standard layout with sidebar and header',
    compact: 'Condensed layout for smaller screens',
    wide: 'Full-width layout for large displays',
    minimal: 'Clean layout with minimal chrome'
  }

  return (
    <Card 
      className={cn(
        'cursor-pointer transition-colors hover:bg-muted/50',
        selected && 'ring-2 ring-primary'
      )}
      onClick={onSelect}
    >
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <h4 className="font-medium capitalize">{variant}</h4>
          {selected && <Badge variant="default">Active</Badge>}
        </div>
        <p className="text-sm text-muted-foreground">
          {descriptions[variant]}
        </p>
      </CardContent>
    </Card>
  )
}

interface ThemeOptionProps {
  theme: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  selected: boolean
  onClick: () => void
}

function ThemeOption({ theme, label, icon: Icon, selected, onClick }: ThemeOptionProps) {
  return (
    <Button
      variant={selected ? "default" : "outline"}
      onClick={onClick}
      className="flex flex-col items-center gap-2 h-auto p-4"
    >
      <Icon className="h-4 w-4" />
      <span className="text-xs">{label}</span>
    </Button>
  )
}

interface PresetCardProps {
  preset: any
  onApply: () => void
}

function PresetCard({ preset, onApply }: PresetCardProps) {
  return (
    <Card className="cursor-pointer hover:bg-muted/50 transition-colors">
      <CardContent className="p-4">
        <div className="space-y-2">
          <h4 className="font-medium">{preset.name}</h4>
          <p className="text-sm text-muted-foreground">{preset.description}</p>
          <Button size="sm" onClick={onApply} className="w-full">
            Apply Preset
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
