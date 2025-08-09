import { Settings, Users, TrendingUp, Activity, Calendar, Mail, Bell } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DashboardContent,
  DashboardGrid,
  DashboardSection,
  MetricWidget,
  ChartWidget,
  TableWidget,
  CustomWidget
} from "@/components/dashboard-layout"

export default function DashboardPage() {
  return (
    <DashboardContent>
      <DashboardSection
        title="Dashboard Overview"
        description="Welcome back! Here's what's happening with your workspace."
        actions={
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm">
              <Calendar className="h-4 w-4 mr-2" />
              Today
            </Button>
            <Button variant="outline" size="sm">
              Export Data
            </Button>
          </div>
        }
      >
        <DashboardGrid>
          {/* Metrics Row */}
          <MetricWidget
            title="Total Users"
            value="12,345"
            change={{ value: "+12%", type: "increase" }}
            description="Active users this month"
            config={{ colSpan: 3 }}
          />

          <MetricWidget
            title="Revenue"
            value="$45,678"
            change={{ value: "+8%", type: "increase" }}
            description="Monthly recurring revenue"
            config={{ colSpan: 3 }}
          />

          <MetricWidget
            title="Conversion Rate"
            value="3.2%"
            change={{ value: "-0.5%", type: "decrease" }}
            description="Visitor to customer rate"
            config={{ colSpan: 3 }}
          />

          <MetricWidget
            title="Active Sessions"
            value="1,234"
            change={{ value: "0%", type: "neutral" }}
            description="Current active sessions"
            config={{ colSpan: 3 }}
          />

          {/* Charts Row */}
          <ChartWidget
            title="Revenue Trend"
            config={{ colSpan: 8, rowSpan: 4 }}
          >
            <div className="h-64 flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-950 dark:to-indigo-900 rounded-lg">
              <div className="text-center">
                <TrendingUp className="h-16 w-16 mx-auto mb-4 text-blue-600" />
                <p className="text-lg font-semibold">Revenue Analytics</p>
                <p className="text-sm text-muted-foreground">Chart component integration</p>
              </div>
            </div>
          </ChartWidget>

          <CustomWidget
            title="Quick Actions"
            type="actions"
            config={{ colSpan: 4, rowSpan: 4 }}
          >
            <div className="space-y-3">
              <Button className="w-full justify-start">
                <Users className="h-4 w-4 mr-2" />
                Add New User
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Mail className="h-4 w-4 mr-2" />
                Send Newsletter
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Settings className="h-4 w-4 mr-2" />
                System Settings
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Activity className="h-4 w-4 mr-2" />
                View Reports
              </Button>
            </div>
          </CustomWidget>

          {/* Table Widget */}
          <TableWidget
            title="Recent Activity"
            config={{ colSpan: 12, rowSpan: 6 }}
          >
            <div className="space-y-4">
              <div className="text-sm text-muted-foreground">
                Recent user activities and system events
              </div>
              <div className="space-y-2">
                {Array.from({ length: 8 }).map((_, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-muted/20 rounded-lg"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="h-8 w-8 bg-primary/10 rounded-full flex items-center justify-center">
                        <Activity className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">User Action {index + 1}</p>
                        <p className="text-xs text-muted-foreground">2 minutes ago</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm">
                      View
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </TableWidget>
        </DashboardGrid>
      </DashboardSection>
    </DashboardContent>
  )
}
