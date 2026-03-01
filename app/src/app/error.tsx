'use client'

import { useEffect, useState } from 'react'
import { Card, Button } from '@/components/ui'
import Link from 'next/link'
import { logError } from '@/lib/error/logger'
import { ErrorReportDialog } from '@/components/ErrorReportDialog'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const [showReportDialog, setShowReportDialog] = useState(false)
  const isDev = process.env.NODE_ENV === 'development'

  useEffect(() => {
    // Log error to error logging service
    logError(error, {
      context: 'global_error_boundary',
      severity: 'error',
    })
  }, [error])

  return (
    <html>
      <body className="antialiased">
        <div className="min-h-screen bg-[#0a0a14] flex items-center justify-center px-6">
          <Card className="max-w-2xl w-full text-center p-8">
            <div className="mb-6">
              <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-4xl text-red-400">⚠️</span>
              </div>
              <h1 className="text-3xl font-bold text-white mb-3">
                Something went wrong
              </h1>
              <p className="text-gray-300 text-lg">
                {isDev
                  ? 'An unexpected error occurred. Check the console for details.'
                  : 'We encountered an unexpected error. Our team has been notified and is working on a fix.'}
              </p>
            </div>

            {/* Development mode: Show error details */}
            {isDev && error && (
              <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-left">
                <p className="text-sm font-mono text-red-300 mb-2">
                  <strong>Error:</strong> {error.message}
                </p>
                {error.stack && (
                  <pre className="text-xs text-gray-400 overflow-auto max-h-40">
                    {error.stack}
                  </pre>
                )}
                {error.digest && (
                  <p className="text-xs text-gray-500 mt-2">
                    Digest: {error.digest}
                  </p>
                )}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button onClick={reset} variant="primary" size="large">
                Try Again
              </Button>
              <Link href="/dashboard">
                <Button variant="secondary" size="large">
                  Go to Dashboard
                </Button>
              </Link>
              {!isDev && (
                <Button
                  variant="secondary"
                  size="large"
                  onClick={() => setShowReportDialog(true)}
                >
                  Report Error
                </Button>
              )}
            </div>

            {!isDev && error.digest && (
              <p className="mt-6 text-xs text-gray-500">
                Error ID: {error.digest}
              </p>
            )}
          </Card>
        </div>

        {/* Error Report Dialog */}
        {showReportDialog && (
          <ErrorReportDialog
            error={error}
            onClose={() => setShowReportDialog(false)}
          />
        )}
      </body>
    </html>
  )
}
