/**
 * API Error Handler
 * 
 * Centralized error handling for API calls with automatic toast notifications,
 * retry logic, and error logging.
 */

import { toast } from '@/lib/toast/toastManager'
import { logError } from '@/lib/error/logger'
import { redirect } from 'next/navigation'

export class ApiError extends Error {
  constructor(
    public status: number,
    public statusText: string,
    message: string,
    public data?: any
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

interface RetryOptions {
  maxRetries?: number
  initialDelay?: number
  maxDelay?: number
  shouldRetry?: (error: any) => boolean
}

/**
 * Handle API errors with user-friendly messages and logging
 */
export async function handleApiError(error: unknown, context?: string): Promise<void> {
  // Log error for debugging
  logError(error instanceof Error ? error : new Error(String(error)), {
    context: context || 'api_error',
    severity: 'error',
  })

  // Handle different error types
  if (error instanceof ApiError) {
    switch (error.status) {
      case 401:
        toast.error('Please log in again', 'Your session has expired')
        // Redirect to login after a short delay
        setTimeout(() => redirect('/login'), 1500)
        break

      case 403:
        toast.error('Access denied', 'You do not have permission to perform this action')
        break

      case 404:
        toast.error('Not found', 'The requested resource could not be found')
        break

      case 422:
        toast.error('Validation error', error.message || 'Please check your input')
        break

      case 429:
        toast.error('Too many requests', 'Please wait a moment before trying again')
        break

      case 500:
      case 502:
      case 503:
      case 504:
        toast.error('Server error', 'Please try again later')
        break

      default:
        toast.error('Request failed', error.message || 'An unexpected error occurred')
    }
  } else if (error instanceof TypeError && error.message.includes('fetch')) {
    // Network error
    toast.error('Network error', 'Please check your internet connection')
  } else {
    // Unknown error
    toast.error('Error', 'An unexpected error occurred')
  }
}

/**
 * Fetch wrapper with automatic error handling
 */
export async function fetchWithErrorHandling<T>(
  url: string,
  options?: RequestInit,
  context?: string
): Promise<T> {
  try {
    const response = await fetch(url, options)

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new ApiError(
        response.status,
        response.statusText,
        errorData.message || response.statusText,
        errorData
      )
    }

    return await response.json()
  } catch (error) {
    await handleApiError(error, context)
    throw error
  }
}

/**
 * Exponential backoff retry logic
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const {
    maxRetries = 3,
    initialDelay = 1000,
    maxDelay = 10000,
    shouldRetry = (error) => {
      // Retry on network errors and 5xx server errors
      if (error instanceof TypeError && error.message.includes('fetch')) {
        return true
      }
      if (error instanceof ApiError && error.status >= 500 && error.status < 600) {
        return true
      }
      return false
    },
  } = options

  let lastError: any
  let delay = initialDelay

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn()
    } catch (error) {
      lastError = error

      // Don't retry if we shouldn't
      if (!shouldRetry(error)) {
        throw error
      }

      // Don't retry on last attempt
      if (attempt === maxRetries - 1) {
        throw error
      }

      // Wait before retrying
      await new Promise((resolve) => setTimeout(resolve, delay))

      // Exponential backoff with jitter
      delay = Math.min(delay * 2 + Math.random() * 1000, maxDelay)
    }
  }

  throw lastError
}

/**
 * Fetch with automatic retry for transient errors
 */
export async function fetchWithRetry<T>(
  url: string,
  options?: RequestInit,
  retryOptions?: RetryOptions,
  context?: string
): Promise<T> {
  return retryWithBackoff(
    () => fetchWithErrorHandling<T>(url, options, context),
    retryOptions
  )
}

/**
 * Helper to check if user is online
 */
export function isOnline(): boolean {
  if (typeof navigator === 'undefined') return true
  return navigator.onLine
}

/**
 * Wait for network to be available
 */
export async function waitForOnline(timeoutMs = 30000): Promise<boolean> {
  if (isOnline()) return true

  return new Promise((resolve) => {
    const timeout = setTimeout(() => {
      window.removeEventListener('online', handleOnline)
      resolve(false)
    }, timeoutMs)

    const handleOnline = () => {
      clearTimeout(timeout)
      window.removeEventListener('online', handleOnline)
      resolve(true)
    }

    window.addEventListener('online', handleOnline)
  })
}
