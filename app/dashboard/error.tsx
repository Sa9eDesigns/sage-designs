'use client'

import { useEffect } from 'react'
import { AlertTriangle, RefreshCw, Home, Bug } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { 
  DashboardContent,
  DashboardSection
} from '@/components/dashboard-layout'

interface DashboardErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function DashboardError({
  error,
  reset,
}: DashboardErrorProps) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('Dashboard Error:', error)
  }, [error])

  const isDevelopment = process.env.NODE_ENV === 'development'

  return (
    <DashboardContent>
      <DashboardSection>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="max-w-2xl w-full space-y-6">
            {/* Main Error Card */}
            <Card className="border-destructive/50">
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center">
                  <AlertTriangle className="h-6 w-6 text-destructive" />
                </div>
                <CardTitle className="text-2xl">Something went wrong!</CardTitle>
                <CardDescription className="text-base">
                  We encountered an unexpected error while loading your dashboard.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Error Alert */}
                <Alert variant="destructive">
                  <Bug className="h-4 w-4" />
                  <AlertTitle>Error Details</AlertTitle>
                  <AlertDescription className="mt-2">
                    <div className="space-y-2">
                      <p className="font-medium">
                        {error.message || 'An unexpected error occurred'}
                      </p>
                      {error.digest && (
                        <div className="flex items-center gap-2">
                          <span className="text-sm">Error ID:</span>
                          <Badge variant="outline" className="font-mono text-xs">
                            {error.digest}
                          </Badge>
                        </div>
                      )}
                    </div>
                  </AlertDescription>
                </Alert>

                {/* Development Error Details */}
                {isDevelopment && (
                  <Card className="bg-muted/50">
                    <CardHeader>
                      <CardTitle className="text-sm">Development Details</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <pre className="text-xs overflow-auto max-h-40 bg-background p-3 rounded border">
                        {error.stack}
                      </pre>
                    </CardContent>
                  </Card>
                )}

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 pt-4">
                  <Button 
                    onClick={reset}
                    className="flex-1"
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Try Again
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => window.location.href = '/dashboard'}
                    className="flex-1"
                  >
                    <Home className="h-4 w-4 mr-2" />
                    Go to Dashboard
                  </Button>
                </div>

                {/* Help Text */}
                <div className="text-center pt-4 border-t">
                  <p className="text-sm text-muted-foreground">
                    If this problem persists, please{' '}
                    <Button 
                      variant="link" 
                      className="p-0 h-auto text-sm"
                      onClick={() => window.location.href = '/support'}
                    >
                      contact support
                    </Button>
                    {' '}or try refreshing the page.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Troubleshooting Tips */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Troubleshooting Tips</CardTitle>
                <CardDescription>
                  Here are some steps you can try to resolve this issue:
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-medium text-primary">1</span>
                    </div>
                    <div>
                      <p className="font-medium">Refresh the page</p>
                      <p className="text-sm text-muted-foreground">
                        Sometimes a simple refresh can resolve temporary issues.
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-medium text-primary">2</span>
                    </div>
                    <div>
                      <p className="font-medium">Check your internet connection</p>
                      <p className="text-sm text-muted-foreground">
                        Ensure you have a stable internet connection.
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-medium text-primary">3</span>
                    </div>
                    <div>
                      <p className="font-medium">Clear browser cache</p>
                      <p className="text-sm text-muted-foreground">
                        Clear your browser cache and cookies, then try again.
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-medium text-primary">4</span>
                    </div>
                    <div>
                      <p className="font-medium">Try a different browser</p>
                      <p className="text-sm text-muted-foreground">
                        If the issue persists, try accessing the dashboard from a different browser.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Status Information */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-2">
                    <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                    <span className="text-muted-foreground">System Status: Operational</span>
                  </div>
                  <Button 
                    variant="link" 
                    className="p-0 h-auto text-sm"
                    onClick={() => window.open('https://status.sagedesigns.com', '_blank')}
                  >
                    View Status Page
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </DashboardSection>
    </DashboardContent>
  )
}
