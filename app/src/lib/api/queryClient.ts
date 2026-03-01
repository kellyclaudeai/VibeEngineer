/**
 * React Query Configuration
 * 
 * Centralized query client with optimized caching strategy:
 * - 5 minute stale time (data considered fresh for 5 min)
 * - 10 minute garbage collection (unused data purged after 10 min)
 * - 3 automatic retries on failure
 * - No refetch on window focus (prevents unnecessary API calls)
 */

import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Data is considered fresh for 5 minutes
      staleTime: 5 * 60 * 1000,
      
      // Unused data is garbage collected after 10 minutes
      gcTime: 10 * 60 * 1000,
      
      // Retry failed requests 3 times with exponential backoff
      retry: (failureCount, error: any) => {
        // Don't retry on 4xx errors (client errors)
        if (error?.status >= 400 && error?.status < 500) {
          return false
        }
        
        // Retry up to 3 times on 5xx errors and network errors
        return failureCount < 3
      },
      
      // Don't refetch on window focus (prevents excessive API calls)
      refetchOnWindowFocus: false,
      
      // Refetch on mount if data is stale
      refetchOnMount: true,
      
      // Refetch on reconnect
      refetchOnReconnect: true,
    },
    
    mutations: {
      // Retry mutations once (safer default for write operations)
      retry: 1,
    },
  },
})
