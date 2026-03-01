/**
 * Lesson Query Hooks
 * 
 * React Query hooks for fetching lesson data with automatic caching.
 */

import { useQuery } from '@tanstack/react-query'
import { get } from '../client'

export interface Lesson {
  id: string
  title: string
  slug: string
  description: string
  trackId: string
  moduleId: string
  sequence: number
  estimatedDuration: number
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  learningObjectives: string[]
  videoUrl?: string
  videoDuration?: number
  contentMarkdown: string
  codeTemplate?: {
    language: string
    files: Array<{ name: string; content: string }>
  }
  exercises?: any[]
  resources?: any[]
  tags: string[]
  isFree: boolean
}

export interface LessonSummary {
  id: string
  title: string
  slug: string
  description: string
  sequence: number
  estimatedDuration: number
  difficulty: string
  isFree: boolean
}

/**
 * Fetch a single lesson by slug
 */
export function useLesson(slug: string) {
  return useQuery({
    queryKey: ['lesson', slug],
    queryFn: () => get<Lesson>(`/api/lessons/${slug}`),
    enabled: !!slug,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

/**
 * Fetch all lessons (summary view)
 */
export function useLessons() {
  return useQuery({
    queryKey: ['lessons'],
    queryFn: () => get<LessonSummary[]>('/api/lessons'),
    staleTime: 10 * 60 * 1000, // 10 minutes (less frequent changes)
  })
}

/**
 * Check if user has access to a lesson
 */
export function useLessonAccess(slug: string) {
  return useQuery({
    queryKey: ['lesson-access', slug],
    queryFn: () => get<{
      hasAccess: boolean
      reason: 'free_lesson' | 'premium_subscription' | 'locked'
      subscriptionRequired: boolean
    }>(`/api/lessons/${slug}/check-access`),
    enabled: !!slug,
    staleTime: 2 * 60 * 1000, // 2 minutes (fresher for access checks)
  })
}
