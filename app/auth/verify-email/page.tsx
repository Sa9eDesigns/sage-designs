'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Brain, CheckCircle, XCircle, Loader2, Mail } from 'lucide-react'
import Link from 'next/link'

export default function VerifyEmailPage() {
  const [status, setStatus] = useState<'loading' | 'success' | 'error' | 'expired'>('loading')
  const [isResending, setIsResending] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token')
  const email = searchParams.get('email')

  useEffect(() => {
    if (token) {
      verifyEmail(token)
    } else {
      setStatus('error')
    }
  }, [token])

  const verifyEmail = async (verificationToken: string) => {
    try {
      // TODO: Implement email verification API call
      console.log('Verifying email with token:', verificationToken)
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Simulate different outcomes
      const outcomes = ['success', 'error', 'expired']
      const randomOutcome = outcomes[Math.floor(Math.random() * outcomes.length)]
      setStatus(randomOutcome as any)
      
      if (randomOutcome === 'success') {
        // Redirect to workspace after successful verification
        setTimeout(() => {
          router.push('/workspace')
        }, 3000)
      }
    } catch (error) {
      setStatus('error')
    }
  }

  const handleResendVerification = async () => {
    if (!email) return
    
    setIsResending(true)
    try {
      // TODO: Implement resend verification API call
      console.log('Resending verification email to:', email)
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Show success message or handle response
    } catch (error) {
      console.error('Failed to resend verification email:', error)
    } finally {
      setIsResending(false)
    }
  }

  const renderContent = () => {
    switch (status) {
      case 'loading':
        return (
          <>
            <CardHeader className="text-center">
              <div className="flex items-center justify-center mb-4">
                <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                  <Loader2 className="h-8 w-8 text-blue-600 dark:text-blue-400 animate-spin" />
                </div>
              </div>
              <CardTitle className="text-2xl">Verifying your email</CardTitle>
              <CardDescription>
                Please wait while we verify your email address...
              </CardDescription>
            </CardHeader>
          </>
        )

      case 'success':
        return (
          <>
            <CardHeader className="text-center">
              <div className="flex items-center justify-center mb-4">
                <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                  <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
                </div>
              </div>
              <CardTitle className="text-2xl">Email verified!</CardTitle>
              <CardDescription>
                Your email has been successfully verified. You'll be redirected to your workspace shortly.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <Alert>
                <CheckCircle className="h-4 w-4" />
                <AlertDescription>
                  Welcome to SAGE Designs! Your account is now fully activated.
                </AlertDescription>
              </Alert>
              
              <div className="mt-4">
                <Button asChild>
                  <Link href="/workspace">
                    Go to Workspace
                  </Link>
                </Button>
              </div>
            </CardContent>
          </>
        )

      case 'expired':
        return (
          <>
            <CardHeader className="text-center">
              <div className="flex items-center justify-center mb-4">
                <div className="w-16 h-16 bg-yellow-100 dark:bg-yellow-900 rounded-full flex items-center justify-center">
                  <XCircle className="h-8 w-8 text-yellow-600 dark:text-yellow-400" />
                </div>
              </div>
              <CardTitle className="text-2xl">Verification link expired</CardTitle>
              <CardDescription>
                This verification link has expired. Please request a new one.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <Mail className="h-4 w-4" />
                <AlertDescription>
                  Verification links expire after 24 hours for security reasons.
                </AlertDescription>
              </Alert>

              {email && (
                <div className="text-center">
                  <Button
                    onClick={handleResendVerification}
                    disabled={isResending}
                    className="w-full"
                  >
                    {isResending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Mail className="mr-2 h-4 w-4" />
                        Send new verification email
                      </>
                    )}
                  </Button>
                </div>
              )}

              <div className="text-center">
                <Link href="/auth/signin" className="text-sm text-primary hover:underline">
                  Back to sign in
                </Link>
              </div>
            </CardContent>
          </>
        )

      case 'error':
      default:
        return (
          <>
            <CardHeader className="text-center">
              <div className="flex items-center justify-center mb-4">
                <div className="w-16 h-16 bg-red-100 dark:bg-red-900 rounded-full flex items-center justify-center">
                  <XCircle className="h-8 w-8 text-red-600 dark:text-red-400" />
                </div>
              </div>
              <CardTitle className="text-2xl">Verification failed</CardTitle>
              <CardDescription>
                We couldn't verify your email address. The link may be invalid or expired.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert variant="destructive">
                <XCircle className="h-4 w-4" />
                <AlertDescription>
                  The verification link is invalid or has already been used.
                </AlertDescription>
              </Alert>

              {email && (
                <div className="text-center">
                  <Button
                    onClick={handleResendVerification}
                    disabled={isResending}
                    variant="outline"
                    className="w-full"
                  >
                    {isResending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Mail className="mr-2 h-4 w-4" />
                        Send new verification email
                      </>
                    )}
                  </Button>
                </div>
              )}

              <div className="text-center space-y-2">
                <Link href="/auth/signin" className="text-sm text-primary hover:underline block">
                  Back to sign in
                </Link>
                <Link href="/auth/signup" className="text-sm text-muted-foreground hover:text-foreground block">
                  Create a new account
                </Link>
              </div>
            </CardContent>
          </>
        )
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
      <Card className="w-full max-w-md">
        <div className="flex items-center justify-center pt-6">
          <Link href="/" className="flex items-center gap-2">
            <Brain className="h-6 w-6 text-primary" />
            <span className="text-lg font-bold">SAGE Designs</span>
          </Link>
        </div>
        {renderContent()}
      </Card>
    </div>
  )
}
