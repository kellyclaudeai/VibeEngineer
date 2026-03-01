/**
 * Progress Query Hooks
 * 
 * React Query hooks for fetching user progress data.
 */

import { useQuery } from '@tanstack/react-query'
import { get } from '../client'

export interface LessonProgress {
  status: 'not_started' | 'in_progress' | 'completed'
  videoProgress: number
  lastVideoTimestamp: number
  exercisesCompleted: number
  totalExercises: number
  timeSpent: number
  firstStartedAt?: string
  lastViewedAt?: string
  completedAt?: string
}

export interface UserProgressSummary {
  tracks: Array<{
    trackId: string
    trackTitle: string
    lessonsCompleted: number
    totalLessons: number
    percentComplete: number
    currentLesson?: any
    totalTimeSpent: number
  }>
  streak: {
    current: number
    longest: number
    lastActivityDate: string
  }
  recentActivity: any[]
}

/**
 * Fetch user's overall progress across all tracks
 */
export function useUserProgress() {
  return useQuery({
    queryKey: ['userProgress'],
    queryFn: () => get<UserProgressSummary>('/api/user/progress'),
    staleTime: 2 * 60 * 1000, // 2 minutes (frequent updates)
  })
}

/**
 * Fetch progress for a specific lesson
 */
export function useLessonProgress(lessonId: string) {
  return useQuery({
    queryKey: ['lessonProgress', lessonId],
    queryFn: () => get<LessonProgress>(`/api/progress/${lessonId}`),
    enabled: !!lessonId,
    staleTime: 1 * 60 * 1000, // 1 minute (very frequent updates during learning)
  })
}
