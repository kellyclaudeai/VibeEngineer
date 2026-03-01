/**
 * Rate Limiting Utility
 * 
 * Simple in-memory rate limiter to prevent spam requests.
 * For production, consider Redis or database-based rate limiting.
 */

interface RateLimitEntry {
  timestamps: number[]
}

const rateLimitStore = new Map<string, RateLimitEntry>()

/**
 * Check if user has exceeded rate limit
 * 
 * @param userId - User ID to check
 * @param maxRequests - Maximum requests allowed in time window (default: 10)
 * @param windowMs - Time window in milliseconds (default: 60000 = 1 minute)
 * @returns Object with allowed status and remaining requests
 */
export function checkRateLimit(
  userId: string,
  maxRequests: number = 10,
  windowMs: number = 60000
): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now()
  const entry = rateLimitStore.get(userId) || { timestamps: [] }
  
  // Remove timestamps older than the window
  const recentTimestamps = entry.timestamps.filter(
    timestamp => now - timestamp < windowMs
  )
  
  // Check if limit exceeded
  const allowed = recentTimestamps.length < maxRequests
  
  if (allowed) {
    // Add current timestamp
    recentTimestamps.push(now)
    rateLimitStore.set(userId, { timestamps: recentTimestamps })
  } else {
    // Update entry without adding new timestamp
    rateLimitStore.set(userId, { timestamps: recentTimestamps })
  }
  
  const remaining = Math.max(0, maxRequests - recentTimestamps.length)
  const oldestTimestamp = recentTimestamps[0] || now
  const resetAt = oldestTimestamp + windowMs
  
  return {
    allowed,
    remaining,
    resetAt,
  }
}

/**
 * Clear rate limit for a user (useful for testing)
 */
export function clearRateLimit(userId: string): void {
  rateLimitStore.delete(userId)
}

/**
 * Clean up old entries from the store (call periodically)
 */
export function cleanupRateLimitStore(maxAgeMs: number = 3600000): void {
  const now = Date.now()
  
  for (const [userId, entry] of rateLimitStore.entries()) {
    const recentTimestamps = entry.timestamps.filter(
      timestamp => now - timestamp < maxAgeMs
    )
    
    if (recentTimestamps.length === 0) {
      rateLimitStore.delete(userId)
    } else {
      rateLimitStore.set(userId, { timestamps: recentTimestamps })
    }
  }
}

// Cleanup every 10 minutes
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    cleanupRateLimitStore()
  }, 600000)
}
