/**
 * Module Query Hooks
 * 
 * React Query hooks for fetching module data with automatic caching.
 */

import { useQuery } from '@tanstack/react-query'
import { get } from '../client'
import type { LessonSummary } from './useLessons'

export interface Module {
  id: string
  trackId: string
  slug: string
  title: string
  description: string
  sequence: number
  totalLessons: number
  totalDuration: number
  isPublished: boolean
}

export interface ModuleWithLessons extends Module {
  lessons: LessonSummary[]
  lessonsCompleted?: number
}

/**
 * Fetch all modules for a track
 */
export function useModules(trackId: string) {
  return useQuery({
    queryKey: ['modules', trackId],
    queryFn: () => get<Module[]>(`/api/tracks/${trackId}/modules`),
    enabled: !!trackId,
    staleTime: 10 * 60 * 1000, // 10 minutes
  })
}

/**
 * Fetch single module with lessons
 */
export function useModule(moduleId: string) {
  return useQuery({
    queryKey: ['module', moduleId],
    queryFn: () => get<ModuleWithLessons>(`/api/modules/${moduleId}`),
    enabled: !!moduleId,
    staleTime: 10 * 60 * 1000, // 10 minutes
  })
}
