import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import {
  DashboardContent,
  DashboardGrid,
  DashboardSection
} from '@/components/dashboard-layout'

export default function DashboardLoading() {
  return (
    <DashboardContent>
      <DashboardSection
        title={<Skeleton className="h-8 w-48" />}
        description={<Skeleton className="h-4 w-96" />}
        actions={
          <div className="flex items-center space-x-2">
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-8 w-8" />
          </div>
        }
      >
        <DashboardGrid>
          {/* Metric Widgets Loading */}
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={`metric-${i}`} className="col-span-12 sm:col-span-6 lg:col-span-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <div className="space-y-1">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-3 w-8" />
                  </div>
                  <Skeleton className="h-4 w-4" />
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <Skeleton className="h-8 w-24" />
                    <div className="flex items-center space-x-1">
                      <Skeleton className="h-3 w-12" />
                    </div>
                    <Skeleton className="h-3 w-32" />
                  </div>
                </CardContent>
              </Card>
            </div>
          ))}

          {/* Chart Widget Loading */}
          <div className="col-span-12 lg:col-span-8 row-span-4">
            <Card className="h-full">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="space-y-1">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-3 w-8" />
                </div>
                <Skeleton className="h-6 w-6" />
              </CardHeader>
              <CardContent className="pt-0">
                <div className="h-64 flex items-center justify-center">
                  <div className="space-y-4 w-full">
                    {/* Chart bars skeleton */}
                    <div className="flex justify-between items-end h-32 space-x-2">
                      {Array.from({ length: 12 }).map((_, i) => (
                        <Skeleton
                          key={i}
                          className="flex-1"
                          style={{ height: `${Math.random() * 80 + 20}%` }}
                        />
                      ))}
                    </div>
                    {/* Chart labels skeleton */}
                    <div className="flex justify-between">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <Skeleton key={i} className="h-3 w-8" />
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions Loading */}
          <div className="col-span-12 lg:col-span-4 row-span-4">
            <Card className="h-full">
              <CardHeader>
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-8" />
              </CardHeader>
              <CardContent className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex items-center space-x-2">
                    <Skeleton className="h-4 w-4" />
                    <Skeleton className="h-9 flex-1" />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Activity Table Loading */}
          <div className="col-span-12 row-span-6">
            <Card className="h-full">
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="space-y-1">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-48" />
                </div>
                <Skeleton className="h-8 w-20" />
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <Skeleton className="h-10 w-10 rounded-full" />
                        <div className="space-y-1">
                          <Skeleton className="h-4 w-32" />
                          <Skeleton className="h-3 w-24" />
                        </div>
                      </div>
                      <div className="text-right space-y-1">
                        <Skeleton className="h-4 w-16" />
                        <Skeleton className="h-3 w-20" />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </DashboardGrid>
      </DashboardSection>
    </DashboardContent>
  )
}
