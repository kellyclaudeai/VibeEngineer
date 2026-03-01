/**
 * API Client
 * 
 * Unified API request wrapper with:
 * - Automatic authentication (Bearer token injection)
 * - Global error handling
 * - Request/response interceptors
 * - Type-safe responses
 */

import { createClient } from '@/lib/supabase/client'
import { handleApiError } from './errorHandler'

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: {
    code: string
    message: string
    details?: any
  }
  meta?: {
    timestamp: string
    requestId?: string
  }
}

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: any
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

/**
 * Make authenticated API request with automatic error handling
 */
export async function apiRequest<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  try {
    // Get auth token from Supabase
    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()
    
    // Build headers with auth token
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    }
    
    // Add authorization header if user is authenticated
    if (session?.access_token) {
      headers['Authorization'] = `Bearer ${session.access_token}`
    }
    
    // Merge with provided headers
    if (options?.headers) {
      const providedHeaders = new Headers(options.headers)
      providedHeaders.forEach((value, key) => {
        headers[key] = value
      })
    }
    
    // Make request
    const response = await fetch(url, {
      ...options,
      headers,
    })
    
    // Parse response
    const responseData: ApiResponse<T> = await response.json().catch(() => ({
      success: false,
      error: {
        code: 'PARSE_ERROR',
        message: 'Failed to parse response',
      },
    }))
    
    // Handle error responses
    if (!response.ok) {
      const error = new ApiError(
        response.status,
        responseData.error?.code || 'UNKNOWN_ERROR',
        responseData.error?.message || response.statusText,
        responseData.error?.details
      )
      
      // Global error handling (toasts, logging)
      await handleApiError(error, `API: ${url}`)
      
      throw error
    }
    
    // Return typed data
    return responseData.data as T
  } catch (error) {
    // Handle network errors
    if (error instanceof TypeError && error.message.includes('fetch')) {
      const networkError = new ApiError(
        0,
        'NETWORK_ERROR',
        'Network request failed. Please check your connection.',
      )
      await handleApiError(networkError, `API: ${url}`)
      throw networkError
    }
    
    // Re-throw ApiError
    if (error instanceof ApiError) {
      throw error
    }
    
    // Wrap unknown errors
    const unknownError = new ApiError(
      500,
      'UNKNOWN_ERROR',
      error instanceof Error ? error.message : 'An unexpected error occurred',
    )
    await handleApiError(unknownError, `API: ${url}`)
    throw unknownError
  }
}

/**
 * GET request
 */
export async function get<T>(url: string, options?: RequestInit): Promise<T> {
  return apiRequest<T>(url, { ...options, method: 'GET' })
}

/**
 * POST request
 */
export async function post<T>(
  url: string,
  body?: any,
  options?: RequestInit
): Promise<T> {
  return apiRequest<T>(url, {
    ...options,
    method: 'POST',
    body: body ? JSON.stringify(body) : undefined,
  })
}

/**
 * PUT request
 */
export async function put<T>(
  url: string,
  body?: any,
  options?: RequestInit
): Promise<T> {
  return apiRequest<T>(url, {
    ...options,
    method: 'PUT',
    body: body ? JSON.stringify(body) : undefined,
  })
}

/**
 * PATCH request
 */
export async function patch<T>(
  url: string,
  body?: any,
  options?: RequestInit
): Promise<T> {
  return apiRequest<T>(url, {
    ...options,
    method: 'PATCH',
    body: body ? JSON.stringify(body) : undefined,
  })
}

/**
 * DELETE request
 */
export async function del<T>(url: string, options?: RequestInit): Promise<T> {
  return apiRequest<T>(url, { ...options, method: 'DELETE' })
}
