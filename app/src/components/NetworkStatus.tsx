'use client'

import { useNetworkStatus } from '@/hooks/useNetworkStatus'

/**
 * Network Status Banner
 * 
 * Shows a banner when the user goes offline and provides feedback
 * when they come back online.
 */
export const NetworkStatus = () => {
  const { isOnline, wasOffline } = useNetworkStatus()

  // Don't show anything if online and never was offline
  if (isOnline && !wasOffline) {
    return null
  }

  return (
    <div
      className={`fixed top-0 left-0 right-0 z-50 py-3 px-4 text-center text-sm font-medium transition-all ${
        isOnline
          ? 'bg-success-500/20 text-success-300'
          : 'bg-warning-500/20 text-warning-300'
      }`}
      role="alert"
      aria-live="polite"
    >
      {isOnline ? (
        <div className="flex items-center justify-center gap-2">
          <span className="text-lg">✓</span>
          <span>You're back online</span>
        </div>
      ) : (
        <div className="flex items-center justify-center gap-2">
          <span className="text-lg">⚠️</span>
          <span>You're offline. Some features may not work.</span>
        </div>
      )}
    </div>
  )
}
