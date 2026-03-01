/**
 * Dashboard API Functions
 * 
 * Helper functions for fetching dashboard data (tracks, progress, recent lessons).
 */

import { createClient } from '@/lib/supabase/server'
import { getUser } from '@/lib/auth'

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
 * Get all dashboard data for the current user
 */
export async function getDashboardData(): Promise<DashboardData | null> {
  const user = await getUser()
  if (!user) return null

  const supabase = await createClient()

  // Fetch all published tracks
  const { data: tracks } = await supabase
    .from('tracks')
    .select('id, slug, title, description, total_lessons, total_duration_minutes, icon_url')
    .eq('is_published', true)
    .order('sequence', { ascending: true })

  if (!tracks || tracks.length === 0) {
    return {
      tracks: [],
      trackProgress: {},
      nextLesson: null,
      recentLessons: [],
      overallProgress: {
        total_lessons: 0,
        completed_lessons: 0,
        percent_complete: 0,
      },
    }
  }

  // Fetch user progress for all lessons
  const { data: userProgress } = await supabase
    .from('user_progress')
    .select(`
      lesson_id,
      status,
      video_progress_seconds,
      last_accessed_at,
      lessons (
        id,
        slug,
        title,
        track_id,
        sequence,
        estimated_duration_minutes,
        video_duration_seconds,
        tracks (title),
        modules (title)
      )
    `)
    .eq('user_id', user.id)
    .order('last_accessed_at', { ascending: false })

  // Calculate track progress
  const trackProgress: Record<string, TrackProgress> = {}
  tracks.forEach((track) => {
    const trackLessonsProgress = userProgress?.filter(
      (p: any) => p.lessons?.track_id === track.id
    ) || []
    
    const completedCount = trackLessonsProgress.filter(
      (p: any) => p.status === 'completed'
    ).length

    trackProgress[track.id] = {
      track_id: track.id,
      completed_lessons: completedCount,
      percent_complete: track.total_lessons > 0 
        ? Math.round((completedCount / track.total_lessons) * 100)
        : 0,
    }
  })

  // Calculate overall progress
  const totalLessons = tracks.reduce((sum, track) => sum + track.total_lessons, 0)
  const completedLessons = userProgress?.filter((p: any) => p.status === 'completed').length || 0
  const overallProgress = {
    total_lessons: totalLessons,
    completed_lessons: completedLessons,
    percent_complete: totalLessons > 0 
      ? Math.round((completedLessons / totalLessons) * 100)
      : 0,
  }

  // Get next lesson to continue (last accessed lesson that's not completed)
  let nextLesson: NextLesson | null = null
  const lastInProgressLesson = userProgress?.find(
    (p: any) => p.status === 'in_progress'
  )

  if (lastInProgressLesson?.lessons) {
    const lesson = Array.isArray(lastInProgressLesson.lessons) 
      ? lastInProgressLesson.lessons[0] 
      : lastInProgressLesson.lessons
    
    if (lesson) {
      const tracks = Array.isArray(lesson.tracks) ? lesson.tracks[0] : lesson.tracks
      const modules = Array.isArray(lesson.modules) ? lesson.modules[0] : lesson.modules

      nextLesson = {
        id: lesson.id,
        slug: lesson.slug,
        title: lesson.title,
        track_title: tracks?.title || '',
        module_title: modules?.title || '',
        estimated_duration_minutes: lesson.estimated_duration_minutes || 0,
      }
    }
  } else if (userProgress && userProgress.length > 0) {
    // If no in-progress lesson, find next lesson after last completed
    const lastLessonData = userProgress[0]?.lessons
    const lastLesson = Array.isArray(lastLessonData) ? lastLessonData[0] : lastLessonData
    
    if (lastLesson) {
      // Try to get next lesson in sequence
      const { data: nextLessonData } = await supabase
        .from('lessons')
        .select(`
          id,
          slug,
          title,
          track_id,
          sequence,
          estimated_duration_minutes,
          tracks (title),
          modules (title)
        `)
        .eq('track_id', lastLesson.track_id)
        .gt('sequence', lastLesson.sequence || 0)
        .eq('is_published', true)
        .is('deleted_at', null)
        .order('sequence', { ascending: true })
        .limit(1)
        .single()

      if (nextLessonData) {
        const tracks = Array.isArray(nextLessonData.tracks) 
          ? nextLessonData.tracks[0] 
          : nextLessonData.tracks
        const modules = Array.isArray(nextLessonData.modules) 
          ? nextLessonData.modules[0] 
          : nextLessonData.modules

        nextLesson = {
          id: nextLessonData.id,
          slug: nextLessonData.slug,
          title: nextLessonData.title,
          track_title: tracks?.title || '',
          module_title: modules?.title || '',
          estimated_duration_minutes: nextLessonData.estimated_duration_minutes || 0,
        }
      }
    }
  }

  // Get recent lessons (last 5 accessed)
  const recentLessons: RecentLesson[] = (userProgress?.slice(0, 5) || [])
    .filter((p: any) => p.lessons)
    .map((p: any) => {
      const lesson = p.lessons
      const progressPercent = lesson.video_duration_seconds && p.video_progress_seconds
        ? Math.round((p.video_progress_seconds / lesson.video_duration_seconds) * 100)
        : 0

      return {
        id: lesson.id,
        slug: lesson.slug,
        title: lesson.title,
        track_title: lesson.tracks?.title || '',
        module_title: lesson.modules?.title || '',
        last_accessed_at: p.last_accessed_at,
        status: p.status,
        progress_percent: progressPercent,
      }
    })

  return {
    tracks,
    trackProgress,
    nextLesson,
    recentLessons,
    overallProgress,
  }
}
