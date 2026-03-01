'use client'

/**
 * ComponentError Component
 * 
 * Error fallback for individual lesson components
 * Shows when VideoPlayer, CodeEditor, or ProgressSidebar fails to render
 */

import { useState } from 'react'
import { Button } from '@/components/ui'

interface ComponentErrorProps {
  name: string
  error?: Error
  resetErrorBoundary?: () => void
  onContinueWithout?: () => void
}

export function ComponentError({
  name,
  error,
  resetErrorBoundary,
  onContinueWithout,
}: ComponentErrorProps) {
  const [showDetails, setShowDetails] = useState(false)
  
  return (
    <div className="bg-neutral-900 border border-red-500/20 rounded-lg p-8 text-center">
      <div className="text-red-400 text-5xl mb-4">⚠️</div>
      
      <h3 className="text-xl font-semibold text-text-primary mb-2">
        {name} Failed to Load
      </h3>
      
      <p className="text-text-secondary mb-6 max-w-md mx-auto">
        This component encountered an error and couldn't be displayed. 
        You can try reloading it or continue without it.
      </p>
      
      {/* Error Details (Collapsible) */}
      {error && (
        <div className="mb-6">
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="text-sm text-purple-400 hover:text-purple-300 transition-colors"
          >
            {showDetails ? 'Hide' : 'Show'} error details
          </button>
          
          {showDetails && (
            <div className="mt-4 p-4 bg-neutral-950 rounded-lg text-left">
              <div className="text-xs font-mono text-red-400 whitespace-pre-wrap break-all">
                {error.message}
                {error.stack && (
                  <div className="mt-2 text-text-tertiary">
                    {error.stack}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
      
      {/* Actions */}
      <div className="flex flex-wrap gap-3 justify-center">
        {resetErrorBoundary && (
          <Button 
            variant="primary" 
            onClick={resetErrorBoundary}
          >
            Retry
          </Button>
        )}
        
        <Button 
          variant="secondary" 
          onClick={() => window.location.reload()}
        >
          Refresh Page
        </Button>
        
        {onContinueWithout && (
          <Button 
            variant="secondary" 
            onClick={onContinueWithout}
          >
            Continue Without {name}
          </Button>
        )}
      </div>
      
      {/* Help Text */}
      <p className="text-xs text-text-tertiary mt-6">
        If this problem persists, please{' '}
        <a 
          href="/support" 
          className="text-purple-400 hover:text-purple-300 underline"
        >
          contact support
        </a>
      </p>
    </div>
  )
}
