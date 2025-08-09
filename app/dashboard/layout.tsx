import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { auth } from '@/auth'
import {
  DashboardLayoutProvider,
  DashboardContainer,
  DashboardHeader,
  DashboardSidebar,
  DashboardMain,
  DashboardFooter,
  DashboardConfigurator,
  SidebarNav,
  SidebarNavItem,
  SidebarNavGroup
} from '@/components/dashboard-layout'
import { Button } from '@/components/ui/button'
import {
  BarChart3,
  Users,
  Activity,
  Calendar,
  Mail,
  Bell,
  Settings,
  Home,
  FileText,
  Folder,
  Search,
  HelpCircle
} from 'lucide-react'
import { SidebarProvider } from '@/components/ui/sidebar'

export const metadata: Metadata = {
  title: {
    template: '%s | Dashboard - SAGE Designs',
    default: 'Dashboard - SAGE Designs',
  },
  description: 'SAGE Designs Dashboard - Manage your AI-powered workspace',
}

// Navigation items for the dashboard
const navigationItems = [
  { title: "Overview", href: "/dashboard", icon: Home },
  { title: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
  { title: "Users", href: "/dashboard/users", icon: Users },
  { title: "Activity", href: "/dashboard/activity", icon: Activity },
  { title: "Projects", href: "/dashboard/projects", icon: Folder },
  { title: "Reports", href: "/dashboard/reports", icon: FileText },
]

const communicationItems = [
  { title: "Calendar", href: "/dashboard/calendar", icon: Calendar },
  { title: "Messages", href: "/dashboard/messages", icon: Mail },
  { title: "Notifications", href: "/dashboard/notifications", icon: Bell },
]

const supportItems = [
  { title: "Search", href: "/dashboard/search", icon: Search },
  { title: "Settings", href: "/dashboard/settings", icon: Settings },
  { title: "Help", href: "/dashboard/help", icon: HelpCircle },
]

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Check authentication
  const session = await auth()

  if (!session) {
    redirect('/auth/signin?callbackUrl=/dashboard')
  }

  return (
    <SidebarProvider>
      <DashboardLayoutProvider
        persistConfig={true}
        storageKey="sage-dashboard-config"
        initialConfig={{
          variant: 'default',
          sidebarPosition: 'left',
          sidebarState: 'expanded',
          showBreadcrumbs: true,
          showHeader: true,
          showFooter: false,
          spacing: 'md',
        }}
        initialGridConfig={{
          columns: 12,
          gap: 'md',
          responsive: {
            sm: 1,
            md: 2,
            lg: 3,
            xl: 4,
          },
        }}
      >
        <DashboardContainer>
          <DashboardHeader
            title="SAGE Designs"
            subtitle="AI-Powered Workspace"
            actions={
              <div className="flex items-center space-x-2">
                <Button variant="outline" size="sm">
                  <Calendar className="h-4 w-4 mr-2" />
                  Today
                </Button>
                <DashboardConfigurator />
              </div>
            }
          />

          <DashboardSidebar
            collapsedContent={
              <SidebarNav>
                {[...navigationItems, ...communicationItems, ...supportItems].map((item) => (
                  <SidebarNavItem
                    key={item.title}
                    href={item.href}
                    icon={<item.icon className="h-4 w-4" />}
                  >
                    {item.title}
                  </SidebarNavItem>
                ))}
              </SidebarNav>
            }
          >
            <div className="space-y-4">
              <SidebarNavGroup title="Main">
                {navigationItems.map((item) => (
                  <SidebarNavItem
                    key={item.title}
                    href={item.href}
                    icon={<item.icon className="h-4 w-4" />}
                  >
                    {item.title}
                  </SidebarNavItem>
                ))}
              </SidebarNavGroup>

              <SidebarNavGroup title="Communication">
                {communicationItems.map((item) => (
                  <SidebarNavItem
                    key={item.title}
                    href={item.href}
                    icon={<item.icon className="h-4 w-4" />}
                  >
                    {item.title}
                  </SidebarNavItem>
                ))}
              </SidebarNavGroup>

              <SidebarNavGroup title="Support">
                {supportItems.map((item) => (
                  <SidebarNavItem
                    key={item.title}
                    href={item.href}
                    icon={<item.icon className="h-4 w-4" />}
                  >
                    {item.title}
                  </SidebarNavItem>
                ))}
              </SidebarNavGroup>
            </div>
          </DashboardSidebar>

          <DashboardMain>
            {children}
          </DashboardMain>

          <DashboardFooter>
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <p>© 2025 SAGE Designs. All rights reserved.</p>
              <p>Dashboard Layout System v1.0</p>
            </div>
          </DashboardFooter>
        </DashboardContainer>
      </DashboardLayoutProvider>
    </SidebarProvider>
  )
}
