/**
 * Progress Calculation Functions
 * 
 * Functions for calculating track and module completion percentages
 * based on user progress across lessons.
 */

import { createClient } from '@/lib/supabase/server'

/**
 * Recalculate track and module progress after lesson completion
 * This function updates materialized views and cached progress metrics.
 */
export async function recalculateProgress(
  userId: string,
  lessonId: string
): Promise<{
  moduleProgress: number
  trackProgress: number
}> {
  const supabase = await createClient()
  
  try {
    // Get lesson's module and track
    const { data: lesson, error: lessonError } = await supabase
      .from('lessons')
      .select(`
        id,
        module_id,
        modules (
          id,
          track_id
        )
      `)
      .eq('id', lessonId)
      .single()
    
    if (lessonError || !lesson) {
      console.error('Error fetching lesson for progress calculation:', lessonError)
      return { moduleProgress: 0, trackProgress: 0 }
    }
    
    const moduleId = lesson.module_id
    const trackId = (lesson.modules as any)?.track_id
    
    // Calculate module progress
    const moduleProgress = await calculateModuleProgress(userId, moduleId)
    
    // Calculate track progress
    let trackProgress = 0
    if (trackId) {
      trackProgress = await calculateTrackProgress(userId, trackId)
    }
    
    return { moduleProgress, trackProgress }
  } catch (error) {
    console.error('Error in recalculateProgress:', error)
    return { moduleProgress: 0, trackProgress: 0 }
  }
}

/**
 * Calculate module completion percentage
 */
export async function calculateModuleProgress(
  userId: string,
  moduleId: string
): Promise<number> {
  const supabase = await createClient()
  
  try {
    // Get all published lessons in this module
    const { data: moduleLessons, error: lessonsError } = await supabase
      .from('lessons')
      .select('id')
      .eq('module_id', moduleId)
      .eq('is_published', true)
      .is('deleted_at', null)
    
    if (lessonsError || !moduleLessons || moduleLessons.length === 0) {
      return 0
    }
    
    const lessonIds = moduleLessons.map(l => l.id)
    
    // Get completed lessons count
    const { data: completedLessons, error: progressError } = await supabase
      .from('user_progress')
      .select('id')
      .eq('user_id', userId)
      .eq('status', 'completed')
      .in('lesson_id', lessonIds)
    
    if (progressError) {
      console.error('Error fetching module progress:', progressError)
      return 0
    }
    
    const completedCount = completedLessons?.length || 0
    const totalLessons = moduleLessons.length
    const progressPercent = Math.round((completedCount / totalLessons) * 100)
    
    return progressPercent
  } catch (error) {
    console.error('Error calculating module progress:', error)
    return 0
  }
}

/**
 * Calculate track completion percentage
 */
export async function calculateTrackProgress(
  userId: string,
  trackId: string
): Promise<number> {
  const supabase = await createClient()
  
  try {
    // Get all modules in this track
    const { data: trackModules, error: modulesError } = await supabase
      .from('modules')
      .select('id')
      .eq('track_id', trackId)
      .eq('is_published', true)
      .is('deleted_at', null)
    
    if (modulesError || !trackModules || trackModules.length === 0) {
      return 0
    }
    
    const moduleIds = trackModules.map(m => m.id)
    
    // Get all published lessons in these modules
    const { data: trackLessons, error: lessonsError } = await supabase
      .from('lessons')
      .select('id')
      .in('module_id', moduleIds)
      .eq('is_published', true)
      .is('deleted_at', null)
    
    if (lessonsError || !trackLessons || trackLessons.length === 0) {
      return 0
    }
    
    const lessonIds = trackLessons.map(l => l.id)
    
    // Get completed lessons count
    const { data: completedLessons, error: progressError } = await supabase
      .from('user_progress')
      .select('id')
      .eq('user_id', userId)
      .eq('status', 'completed')
      .in('lesson_id', lessonIds)
    
    if (progressError) {
      console.error('Error fetching track progress:', progressError)
      return 0
    }
    
    const completedCount = completedLessons?.length || 0
    const totalLessons = trackLessons.length
    const progressPercent = Math.round((completedCount / totalLessons) * 100)
    
    return progressPercent
  } catch (error) {
    console.error('Error calculating track progress:', error)
    return 0
  }
}

/**
 * Get detailed progress breakdown for a user
 */
export async function getUserProgressSummary(userId: string) {
  const supabase = await createClient()
  
  try {
    // Get all user's progress
    const { data: allProgress, error: progressError } = await supabase
      .from('user_progress')
      .select(`
        *,
        lessons (
          id,
          title,
          slug,
          module_id,
          modules (
            id,
            title,
            track_id,
            tracks (
              id,
              title
            )
          )
        )
      `)
      .eq('user_id', userId)
    
    if (progressError) {
      console.error('Error fetching user progress summary:', progressError)
      return null
    }
    
    // Aggregate progress by track
    const trackMap = new Map<string, {
      trackId: string
      trackTitle: string
      completed: number
      total: number
      lessons: any[]
    }>()
    
    allProgress?.forEach(progress => {
      const lesson = progress.lessons as any
      if (!lesson || !lesson.modules) return
      
      const module = lesson.modules
      const track = module.tracks
      
      if (!track) return
      
      const trackId = track.id
      const trackTitle = track.title
      
      if (!trackMap.has(trackId)) {
        trackMap.set(trackId, {
          trackId,
          trackTitle,
          completed: 0,
          total: 0,
          lessons: [],
        })
      }
      
      const trackData = trackMap.get(trackId)!
      trackData.total++
      if (progress.status === 'completed') {
        trackData.completed++
      }
      trackData.lessons.push({
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        status: progress.status,
        progressPercent: progress.video_progress_percent || 0,
      })
    })
    
    // Convert to array and calculate percentages
    const trackProgress = Array.from(trackMap.values()).map(track => ({
      trackId: track.trackId,
      trackTitle: track.trackTitle,
      lessonsCompleted: track.completed,
      totalLessons: track.total,
      percentComplete: Math.round((track.completed / track.total) * 100),
      lessons: track.lessons,
    }))
    
    return {
      tracks: trackProgress,
      totalLessonsStarted: allProgress?.length || 0,
      totalLessonsCompleted: allProgress?.filter(p => p.status === 'completed').length || 0,
    }
  } catch (error) {
    console.error('Error getting user progress summary:', error)
    return null
  }
}
