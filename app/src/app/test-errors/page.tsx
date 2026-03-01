'use client'

import { useState } from 'react'
import { Button, Card, CardHeader, CardContent, Input } from '@/components/ui'
import { toast } from '@/lib/toast/toastManager'
import { logError, addBreadcrumb } from '@/lib/error/logger'
import { fetchWithErrorHandling, fetchWithRetry } from '@/lib/api/errorHandler'
import { validateField, validationRules } from '@/lib/forms/validation'

/**
 * Error Handling Test Page
 * 
 * This page demonstrates all error handling features for manual testing.
 * Remove or restrict access in production.
 */
export default function TestErrorsPage() {
  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState<string | null>(null)

  // Test toast notifications
  const testToasts = () => {
    toast.success('Success!', 'This is a success message')
    setTimeout(() => toast.error('Error!', 'This is an error message'), 500)
    setTimeout(() => toast.warning('Warning!', 'This is a warning'), 1000)
    setTimeout(() => toast.info('Info', 'This is an info message'), 1500)
  }

  // Test error boundary
  const throwError = () => {
    throw new Error('Test error from button click')
  }

  // Test error logging
  const testErrorLogging = () => {
    addBreadcrumb('user_action', 'User clicked test error logging button')
    logError(new Error('Test error for logging'), {
      context: 'test_page',
      severity: 'error',
      metadata: { testData: 'example' },
    })
    toast.info('Error logged', 'Check console for details')
  }

  // Test API error handling
  const testApiError = async (status: number) => {
    try {
      await fetchWithErrorHandling(
        `/api/test-error?status=${status}`,
        {},
        'test_api_error'
      )
    } catch (error) {
      // Error is already handled by fetchWithErrorHandling
      console.log('API error caught:', error)
    }
  }

  // Test form validation
  const testFormValidation = () => {
    const error = validateField(email, {
      required: 'Email is required',
      ...validationRules.email,
    })
    setEmailError(error)
    if (error) {
      toast.error('Validation failed', error)
    } else {
      toast.success('Valid email!', 'Form validation passed')
    }
  }

  // Test network error
  const testNetworkError = async () => {
    try {
      await fetch('https://nonexistent-domain-12345.com/api')
    } catch (error) {
      toast.error('Network error', 'Could not reach server')
      logError(error as Error, { context: 'network_test', severity: 'error' })
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a14] py-12 px-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-2">
          Error Handling Test Page
        </h1>
        <p className="text-gray-400 mb-8">
          Test all error handling features (Development only)
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Toast Notifications */}
          <Card>
            <CardHeader>
              <h2 className="text-xl font-bold text-white">Toast Notifications</h2>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-400 mb-4">
                Test success, error, warning, and info toasts
              </p>
              <Button onClick={testToasts} variant="primary" className="w-full">
                Show All Toasts
              </Button>
            </CardContent>
          </Card>

          {/* Error Boundary */}
          <Card>
            <CardHeader>
              <h2 className="text-xl font-bold text-white">Error Boundary</h2>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-400 mb-4">
                Throw an error to trigger the error boundary
              </p>
              <Button onClick={throwError} variant="danger" className="w-full">
                Throw Error
              </Button>
            </CardContent>
          </Card>

          {/* Error Logging */}
          <Card>
            <CardHeader>
              <h2 className="text-xl font-bold text-white">Error Logging</h2>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-400 mb-4">
                Log an error with context and breadcrumbs
              </p>
              <Button
                onClick={testErrorLogging}
                variant="secondary"
                className="w-full"
              >
                Log Test Error
              </Button>
            </CardContent>
          </Card>

          {/* API Errors */}
          <Card>
            <CardHeader>
              <h2 className="text-xl font-bold text-white">API Error Handling</h2>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-400 mb-4">
                Test different API error responses
              </p>
              <div className="space-y-2">
                <Button
                  onClick={() => testApiError(401)}
                  variant="secondary"
                  className="w-full text-xs"
                >
                  401 Unauthorized
                </Button>
                <Button
                  onClick={() => testApiError(404)}
                  variant="secondary"
                  className="w-full text-xs"
                >
                  404 Not Found
                </Button>
                <Button
                  onClick={() => testApiError(500)}
                  variant="secondary"
                  className="w-full text-xs"
                >
                  500 Server Error
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Form Validation */}
          <Card>
            <CardHeader>
              <h2 className="text-xl font-bold text-white">Form Validation</h2>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-400 mb-4">
                Test inline form validation
              </p>
              <Input
                label="Email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setEmailError(null)
                }}
                error={emailError || undefined}
                placeholder="test@example.com"
              />
              <Button
                onClick={testFormValidation}
                variant="primary"
                className="w-full mt-3"
              >
                Validate Email
              </Button>
            </CardContent>
          </Card>

          {/* Network Status */}
          <Card>
            <CardHeader>
              <h2 className="text-xl font-bold text-white">Network Detection</h2>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-400 mb-4">
                Network status banner appears at top when offline
              </p>
              <div className="text-xs text-gray-500">
                To test: Open DevTools → Network → Switch to "Offline"
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Instructions */}
        <Card className="mt-8">
          <CardHeader>
            <h2 className="text-xl font-bold text-white">Testing Instructions</h2>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm text-gray-300">
              <div>
                <strong className="text-white">Toast Notifications:</strong> Click
                "Show All Toasts" to see all toast types appear in top-right corner
              </div>
              <div>
                <strong className="text-white">Error Boundary:</strong> Click "Throw
                Error" to trigger global error boundary with error page
              </div>
              <div>
                <strong className="text-white">Error Logging:</strong> Check browser
                console to see logged errors with context and breadcrumbs
              </div>
              <div>
                <strong className="text-white">API Errors:</strong> Test different
                error responses (401 redirects to login)
              </div>
              <div>
                <strong className="text-white">Form Validation:</strong> Enter invalid
                email to see inline error message
              </div>
              <div>
                <strong className="text-white">Network Detection:</strong> Go offline
                in DevTools to see banner at top of page
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
