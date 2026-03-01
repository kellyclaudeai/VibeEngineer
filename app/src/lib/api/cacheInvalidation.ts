/**
 * Cache Invalidation Rules
 * 
 * Defines which query keys should be invalidated when certain mutations occur.
 * This ensures UI stays in sync with server state after write operations.
 */

export const cacheInvalidationRules = {
  // When progress updates, invalidate lesson and user progress
  'progress.update': ['lesson', 'userProgress', 'lessonProgress'],
  
  // When video progress updates, invalidate lesson progress
  'progress.video': ['lesson', 'userProgress', 'lessonProgress'],
  
  // When exercise is submitted, invalidate lesson and progress
  'progress.exercise': ['lesson', 'userProgress', 'lessonProgress'],
  
  // When lesson is completed, invalidate all progress queries
  'progress.complete': ['lesson', 'userProgress', 'lessonProgress', 'tracks', 'modules'],
  
  // When bookmark added, invalidate lesson and bookmarks list
  'bookmark.add': ['lesson', 'bookmarks'],
  
  // When bookmark removed, invalidate lesson and bookmarks list
  'bookmark.remove': ['lesson', 'bookmarks'],
  
  // When note created/updated, invalidate lesson and notes list
  'note.create': ['lesson', 'notes'],
  'note.update': ['lesson', 'notes'],
  'note.delete': ['lesson', 'notes'],
  
  // When user profile updates, invalidate user data
  'user.update': ['user', 'userProfile'],
  
  // When subscription changes, invalidate user and subscription data
  'subscription.update': ['user', 'userProfile', 'subscription', 'lessons', 'tracks'],
} as const

export type CacheInvalidationEvent = keyof typeof cacheInvalidationRules
export type CacheKey = typeof cacheInvalidationRules[CacheInvalidationEvent][number]

/**
 * Get query keys to invalidate for a given event
 */
export function getInvalidationKeys(event: CacheInvalidationEvent): readonly CacheKey[] {
  return cacheInvalidationRules[event] || []
}
