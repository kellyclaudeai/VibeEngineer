'use client'

import { useEffect } from 'react'
import { Card, Button } from '@/components/ui'
import Link from 'next/link'

export default function TrackError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Track page error:', error)
  }, [error])

  return (
    <div className="min-h-screen bg-dark flex items-center justify-center px-6">
      <Card className="max-w-2xl w-full text-center">
        <div className="mb-6">
          <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl text-red-400">⚠</span>
          </div>
          <h1 className="text-2xl font-bold text-text-primary mb-2">
            Failed to Load Track
          </h1>
          <p className="text-text-secondary">
            We encountered an error while loading this track. Please try again.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button onClick={reset} variant="primary">
            Try Again
          </Button>
          <Link href="/tracks">
            <Button variant="secondary">
              View All Tracks
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  )
}
