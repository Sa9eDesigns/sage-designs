'use client'

import React from 'react'
import { 
  BarChart3, 
  Users, 
  TrendingUp, 
  Activity, 
  Calendar, 
  Mail, 
  Bell,
  Settings,
  Home,
  FileText,
  PieChart,
  ShoppingCart
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { 
  DashboardLayout,
  MinimalDashboardLayout,
  CompactDashboardLayout,
  WideDashboardLayout,
  DashboardGrid,
  DashboardConfigurator,
  MetricWidget,
  ChartWidget,
  TableWidget,
  CustomWidget,
  SidebarNav,
  SidebarNavItem,
  SidebarNavGroup
} from './index'

// ============================================================================
// EXAMPLE 1: BASIC DASHBOARD
// ============================================================================

export function BasicDashboardExample() {
  return (
    <DashboardLayout
      header={{
        title: "Basic Dashboard",
        subtitle: "Simple dashboard example",
        actions: <Button variant="outline">Export</Button>
      }}
      sidebar={{
        children: (
          <SidebarNav>
            <SidebarNavItem href="/dashboard" active icon={<Home className="h-4 w-4" />}>
              Dashboard
            </SidebarNavItem>
            <SidebarNavItem href="/analytics" icon={<BarChart3 className="h-4 w-4" />}>
              Analytics
            </SidebarNavItem>
            <SidebarNavItem href="/users" icon={<Users className="h-4 w-4" />}>
              Users
            </SidebarNavItem>
          </SidebarNav>
        )
      }}
    >
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Welcome to your dashboard</h2>
        <p className="text-muted-foreground">
          This is a basic dashboard layout with sidebar navigation.
        </p>
      </div>
    </DashboardLayout>
  )
}

// ============================================================================
// EXAMPLE 2: ANALYTICS DASHBOARD WITH WIDGETS
// ============================================================================

export function AnalyticsDashboardExample() {
  return (
    <DashboardLayout
      config={{
        variant: 'wide',
        spacing: 'lg'
      }}
      gridConfig={{
        columns: 12,
        gap: 'lg',
        responsive: {
          sm: 1,
          md: 2,
          lg: 3,
          xl: 4
        }
      }}
      header={{
        title: "Analytics Dashboard",
        subtitle: "Real-time business metrics",
        actions: (
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm">
              <Calendar className="h-4 w-4 mr-2" />
              Last 30 days
            </Button>
            <DashboardConfigurator />
          </div>
        )
      }}
      sidebar={{
        children: <AnalyticsSidebar />
      }}
    >
      <DashboardGrid>
        {/* Key Metrics */}
        <MetricWidget
          title="Total Revenue"
          value="$124,563"
          change={{ value: "+12.5%", type: "increase" }}
          description="Compared to last month"
          config={{ colSpan: 3 }}
        />
        
        <MetricWidget
          title="Active Users"
          value="8,549"
          change={{ value: "+3.2%", type: "increase" }}
          description="Monthly active users"
          config={{ colSpan: 3 }}
        />
        
        <MetricWidget
          title="Conversion Rate"
          value="2.4%"
          change={{ value: "-0.3%", type: "decrease" }}
          description="Visitor to customer"
          config={{ colSpan: 3 }}
        />
        
        <MetricWidget
          title="Avg. Order Value"
          value="$89.50"
          change={{ value: "+5.1%", type: "increase" }}
          description="Per transaction"
          config={{ colSpan: 3 }}
        />

        {/* Charts */}
        <ChartWidget
          title="Revenue Trend"
          config={{ colSpan: 8, rowSpan: 4 }}
        >
          <div className="h-64 flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-950 dark:to-indigo-900 rounded-lg">
            <div className="text-center">
              <TrendingUp className="h-16 w-16 mx-auto mb-4 text-blue-600" />
              <p className="text-lg font-semibold">Revenue Chart</p>
              <p className="text-sm text-muted-foreground">Chart component integration</p>
            </div>
          </div>
        </ChartWidget>
        
        <CustomWidget
          title="Top Products"
          type="list"
          config={{ colSpan: 4, rowSpan: 4 }}
        >
          <div className="space-y-3">
            {[
              { name: "Premium Plan", sales: 1234, growth: "+15%" },
              { name: "Basic Plan", sales: 856, growth: "+8%" },
              { name: "Enterprise", sales: 432, growth: "+22%" },
              { name: "Starter", sales: 298, growth: "+5%" }
            ].map((product, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                <div>
                  <p className="font-medium">{product.name}</p>
                  <p className="text-sm text-muted-foreground">{product.sales} sales</p>
                </div>
                <Badge variant="outline" className="text-green-600">
                  {product.growth}
                </Badge>
              </div>
            ))}
          </div>
        </CustomWidget>

        {/* Activity Table */}
        <TableWidget
          title="Recent Transactions"
          config={{ colSpan: 12, rowSpan: 6 }}
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Latest customer transactions</p>
              <Button variant="outline" size="sm">View All</Button>
            </div>
            <div className="space-y-2">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="h-10 w-10 bg-primary/10 rounded-full flex items-center justify-center">
                      <ShoppingCart className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">Transaction #{1000 + index}</p>
                      <p className="text-sm text-muted-foreground">Customer {index + 1}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">${(Math.random() * 500 + 50).toFixed(2)}</p>
                    <p className="text-sm text-muted-foreground">
                      {Math.floor(Math.random() * 60)} min ago
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TableWidget>
      </DashboardGrid>
    </DashboardLayout>
  )
}

// ============================================================================
// EXAMPLE 3: MINIMAL DASHBOARD
// ============================================================================

export function MinimalDashboardExample() {
  return (
    <MinimalDashboardLayout
      title="Minimal Dashboard"
      actions={
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">Settings</Button>
          <Button size="sm">New Project</Button>
        </div>
      }
    >
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold">Clean & Minimal</h1>
          <p className="text-xl text-muted-foreground">
            Perfect for focused workflows and content-heavy applications
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { title: "Projects", count: 12, icon: FileText },
            { title: "Tasks", count: 48, icon: Activity },
            { title: "Reports", count: 6, icon: PieChart }
          ].map((item, index) => (
            <div key={index} className="p-6 border rounded-lg text-center space-y-2">
              <item.icon className="h-8 w-8 mx-auto text-primary" />
              <h3 className="text-2xl font-bold">{item.count}</h3>
              <p className="text-muted-foreground">{item.title}</p>
            </div>
          ))}
        </div>
      </div>
    </MinimalDashboardLayout>
  )
}

// ============================================================================
// EXAMPLE 4: COMPACT DASHBOARD
// ============================================================================

export function CompactDashboardExample() {
  return (
    <CompactDashboardLayout
      header={{
        title: "Compact Dashboard",
        subtitle: "Space-efficient layout"
      }}
      sidebar={<CompactSidebar />}
    >
      <DashboardGrid>
        <MetricWidget
          title="Users"
          value="2,345"
          config={{ colSpan: 6 }}
        />
        <MetricWidget
          title="Revenue"
          value="$12,345"
          config={{ colSpan: 6 }}
        />
        
        <ChartWidget
          title="Activity"
          config={{ colSpan: 12, rowSpan: 3 }}
        >
          <div className="h-32 bg-muted/20 rounded flex items-center justify-center">
            <Activity className="h-8 w-8 text-muted-foreground" />
          </div>
        </ChartWidget>
      </DashboardGrid>
    </CompactDashboardLayout>
  )
}

// ============================================================================
// HELPER COMPONENTS
// ============================================================================

function AnalyticsSidebar() {
  return (
    <div className="space-y-4">
      <SidebarNavGroup title="Analytics">
        <SidebarNavItem href="/dashboard" active icon={<BarChart3 className="h-4 w-4" />}>
          Overview
        </SidebarNavItem>
        <SidebarNavItem href="/revenue" icon={<TrendingUp className="h-4 w-4" />}>
          Revenue
        </SidebarNavItem>
        <SidebarNavItem href="/users" icon={<Users className="h-4 w-4" />}>
          Users
        </SidebarNavItem>
        <SidebarNavItem href="/products" icon={<ShoppingCart className="h-4 w-4" />}>
          Products
        </SidebarNavItem>
      </SidebarNavGroup>
      
      <SidebarNavGroup title="Reports">
        <SidebarNavItem href="/reports/sales" icon={<PieChart className="h-4 w-4" />}>
          Sales Report
        </SidebarNavItem>
        <SidebarNavItem href="/reports/activity" icon={<Activity className="h-4 w-4" />}>
          Activity Log
        </SidebarNavItem>
      </SidebarNavGroup>
    </div>
  )
}

function CompactSidebar() {
  return (
    <SidebarNav>
      <SidebarNavItem href="/dashboard" active icon={<Home className="h-4 w-4" />}>
        Home
      </SidebarNavItem>
      <SidebarNavItem href="/analytics" icon={<BarChart3 className="h-4 w-4" />}>
        Analytics
      </SidebarNavItem>
      <SidebarNavItem href="/settings" icon={<Settings className="h-4 w-4" />}>
        Settings
      </SidebarNavItem>
    </SidebarNav>
  )
}
