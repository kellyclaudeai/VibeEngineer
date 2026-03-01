/**
 * Error Logging Service
 * 
 * Provides centralized error logging with context, severity levels, and breadcrumbs.
 * Can be extended to integrate with Sentry or other error tracking services.
 */

export type ErrorSeverity = 'error' | 'warning' | 'info'

interface ErrorContext {
  context?: string
  severity?: ErrorSeverity
  userId?: string
  route?: string
  userAgent?: string
  timestamp?: number
  metadata?: Record<string, any>
}

interface ErrorLog {
  error: Error | string
  context: ErrorContext
  timestamp: number
  breadcrumbs: Breadcrumb[]
}

interface Breadcrumb {
  type: 'navigation' | 'user_action' | 'api_call' | 'console'
  message: string
  timestamp: number
  data?: Record<string, any>
}

class ErrorLogger {
  private breadcrumbs: Breadcrumb[] = []
  private maxBreadcrumbs = 50
  private errorCount = 0
  private lastErrorTime = 0
  private rateLimit = 10 // Max errors per minute

  /**
   * Add a breadcrumb for debugging context
   */
  addBreadcrumb(
    type: Breadcrumb['type'],
    message: string,
    data?: Record<string, any>
  ) {
    const breadcrumb: Breadcrumb = {
      type,
      message,
      timestamp: Date.now(),
      data,
    }

    this.breadcrumbs.push(breadcrumb)

    // Keep only the most recent breadcrumbs
    if (this.breadcrumbs.length > this.maxBreadcrumbs) {
      this.breadcrumbs.shift()
    }
  }

  /**
   * Check if we're hitting rate limit
   */
  private isRateLimited(): boolean {
    const now = Date.now()
    const oneMinuteAgo = now - 60000

    // Reset counter if more than a minute has passed
    if (this.lastErrorTime < oneMinuteAgo) {
      this.errorCount = 0
    }

    this.lastErrorTime = now
    this.errorCount++

    return this.errorCount > this.rateLimit
  }

  /**
   * Log an error with context
   */
  logError(error: Error | string, context: ErrorContext = {}) {
    // Rate limiting to prevent spam
    if (this.isRateLimited()) {
      console.warn('Error logging rate limit exceeded')
      return
    }

    const errorLog: ErrorLog = {
      error,
      context: {
        ...context,
        timestamp: Date.now(),
        route: typeof window !== 'undefined' ? window.location.pathname : undefined,
        userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
      },
      timestamp: Date.now(),
      breadcrumbs: [...this.breadcrumbs],
    }

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('Error logged:', {
        error: error instanceof Error ? error.message : error,
        stack: error instanceof Error ? error.stack : undefined,
        context: errorLog.context,
        breadcrumbs: errorLog.breadcrumbs,
      })
    }

    // In production, send to error tracking service (e.g., Sentry)
    if (process.env.NODE_ENV === 'production') {
      this.sendToErrorTrackingService(errorLog)
    }

    // Store in localStorage for debugging (last 10 errors)
    this.storeErrorLocally(errorLog)
  }

  /**
   * Send error to external error tracking service (Sentry, etc.)
   */
  private async sendToErrorTrackingService(errorLog: ErrorLog) {
    // TODO: Integrate with Sentry or similar service
    // For now, send to our own API endpoint
    try {
      await fetch('/api/errors/log', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: errorLog.error instanceof Error ? errorLog.error.message : errorLog.error,
          stack: errorLog.error instanceof Error ? errorLog.error.stack : undefined,
          context: errorLog.context,
          breadcrumbs: errorLog.breadcrumbs,
        }),
      })
    } catch (err) {
      // Fail silently - don't want error logging to cause more errors
      console.warn('Failed to send error to tracking service:', err)
    }
  }

  /**
   * Store error in localStorage for debugging
   */
  private storeErrorLocally(errorLog: ErrorLog) {
    if (typeof window === 'undefined') return

    try {
      const stored = localStorage.getItem('error_logs')
      const logs = stored ? JSON.parse(stored) : []
      
      logs.push({
        message: errorLog.error instanceof Error ? errorLog.error.message : errorLog.error,
        context: errorLog.context,
        timestamp: errorLog.timestamp,
      })

      // Keep only last 10 errors
      if (logs.length > 10) {
        logs.shift()
      }

      localStorage.setItem('error_logs', JSON.stringify(logs))
    } catch (err) {
      // Fail silently
      console.warn('Failed to store error locally:', err)
    }
  }

  /**
   * Get stored error logs (for debugging)
   */
  getStoredErrors(): any[] {
    if (typeof window === 'undefined') return []

    try {
      const stored = localStorage.getItem('error_logs')
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  }

  /**
   * Clear stored error logs
   */
  clearStoredErrors() {
    if (typeof window === 'undefined') return

    try {
      localStorage.removeItem('error_logs')
    } catch {
      // Fail silently
    }
  }
}

// Singleton instance
const errorLogger = new ErrorLogger()

// Export convenience functions
export const logError = (error: Error | string, context?: ErrorContext) => {
  errorLogger.logError(error, context)
}

export const addBreadcrumb = (
  type: Breadcrumb['type'],
  message: string,
  data?: Record<string, any>
) => {
  errorLogger.addBreadcrumb(type, message, data)
}

export const getStoredErrors = () => errorLogger.getStoredErrors()
export const clearStoredErrors = () => errorLogger.clearStoredErrors()

export default errorLogger
