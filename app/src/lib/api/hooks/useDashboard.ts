/**
 * Dashboard Query Hooks
 * 
 * React Query hooks for fetching dashboard data with automatic caching.
 */

import { useQuery } from '@tanstack/react-query'
import { get } from '../client'

export interface DashboardTrack {
  id: string
  slug: string
  title: string
  description: string | null
  total_lessons: number
  total_duration_minutes: number
  icon_url: string | null
}

export interface TrackProgress {
  track_id: string
  completed_lessons: number
  percent_complete: number
}

export interface NextLesson {
  id: string
  slug: string
  title: string
  track_title: string
  module_title: string
  estimated_duration_minutes: number
  thumbnail_url?: string
}

export interface RecentLesson {
  id: string
  slug: string
  title: string
  track_title: string
  module_title: string
  last_accessed_at: string
  status: 'not_started' | 'in_progress' | 'completed'
  progress_percent?: number
}

export interface DashboardData {
  tracks: DashboardTrack[]
  trackProgress: Record<string, TrackProgress>
  nextLesson: NextLesson | null
  recentLessons: RecentLesson[]
  overallProgress: {
    total_lessons: number
    completed_lessons: number
    percent_complete: number
  }
}

/**
 * Fetch all dashboard data (tracks, progress, recent lessons)
 */
export function useDashboard() {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: () => get<DashboardData>('/api/dashboard'),
    staleTime: 2 * 60 * 1000, // 2 minutes (progress changes frequently)
    refetchOnMount: true,
  })
}
