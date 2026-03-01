/**
 * Track Query Hooks
 * 
 * React Query hooks for fetching track data with automatic caching.
 */

import { useQuery } from '@tanstack/react-query'
import { get } from '../client'
import type { LessonSummary } from './useLessons'

export interface Track {
  id: string
  slug: string
  title: string
  description: string
  totalLessons: number
  totalDuration: number
  iconUrl?: string
  isPublished: boolean
}

export interface TrackWithModules extends Track {
  modules: Array<{
    id: string
    slug: string
    title: string
    description: string
    sequence: number
    totalLessons: number
    lessonsCompleted?: number
    lessons: LessonSummary[]
  }>
  userProgress?: {
    lessonsCompleted: number
    percentComplete: number
  }
}

/**
 * Fetch all tracks
 */
export function useTracks() {
  return useQuery({
    queryKey: ['tracks'],
    queryFn: () => get<{ tracks: Track[] }>('/api/tracks').then(data => data.tracks),
    staleTime: 15 * 60 * 1000, // 15 minutes (rarely changes)
  })
}

/**
 * Fetch single track with modules and lessons
 */
export function useTrack(slug: string) {
  return useQuery({
    queryKey: ['track', slug],
    queryFn: () => get<TrackWithModules>(`/api/tracks/${slug}`),
    enabled: !!slug,
    staleTime: 10 * 60 * 1000, // 10 minutes
  })
}
