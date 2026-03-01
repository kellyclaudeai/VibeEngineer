/**
 * Progress API Functions
 * 
 * Helper functions for progress tracking and lesson outline generation.
 */

import { createClient } from '@/lib/supabase/server'
import { Lesson } from './lessons'

export interface Section {
  id: string
  title: string
  slug?: string              // Lesson slug for navigation
  timestamp?: number
  duration?: number
  completed: boolean
  subsections?: Section[]
}

/**
 * Generate lesson outline sections from module lessons
 * 
 * For MVP, we structure the current module's lessons as sections.
 * In the future, this could support video chapters/timestamps.
 */
export async function getLessonOutline(
  lessonId: string,
  userId?: string
): Promise<Section[]> {
  const supabase = await createClient()
  
  // Get current lesson to find its module
  const { data: currentLesson } = await supabase
    .from('lessons')
    .select('id, module_id, title, slug')
    .eq('id', lessonId)
    .single()
  
  if (!currentLesson) return []
  
  // Get all lessons in the same module
  const { data: moduleLessons } = await supabase
    .from('lessons')
    .select('id, title, slug, sequence, estimated_duration_minutes')
    .eq('module_id', currentLesson.module_id)
    .eq('is_published', true)
    .is('deleted_at', null)
    .order('sequence', { ascending: true })
  
  if (!moduleLessons) return []
  
  // Get user progress for these lessons if userId provided
  let progressMap: Record<string, boolean> = {}
  
  if (userId) {
    const { data: progressData } = await supabase
      .from('user_progress')
      .select('lesson_id, status')
      .eq('user_id', userId)
      .in('lesson_id', moduleLessons.map(l => l.id))
    
    if (progressData) {
      progressMap = progressData.reduce((acc, p) => {
        acc[p.lesson_id] = p.status === 'completed'
        return acc
      }, {} as Record<string, boolean>)
    }
  }
  
  // Convert lessons to sections
  const sections: Section[] = moduleLessons.map(lesson => ({
    id: lesson.id,
    title: lesson.title,
    slug: lesson.slug,
    completed: progressMap[lesson.id] || false,
    // In the future, we could add video timestamps here
    // For now, sections are just lessons in the module
  }))
  
  return sections
}

/**
 * Update section/lesson completion status
 */
export async function updateSectionCompletion(
  userId: string,
  lessonId: string,
  sectionId: string,
  completed: boolean
): Promise<boolean> {
  const supabase = await createClient()
  
  // For MVP, sectionId === lessonId (sections are lessons)
  // Update or insert user progress
  const { error } = await supabase
    .from('user_progress')
    .upsert({
      user_id: userId,
      lesson_id: sectionId,
      status: completed ? 'completed' : 'in_progress',
      updated_at: new Date().toISOString(),
    })
  
  if (error) {
    console.error('Error updating section completion:', error)
    return false
  }
  
  return true
}

/**
 * Calculate module progress percentage
 */
export async function getModuleProgress(
  moduleId: string,
  userId: string
): Promise<number> {
  const supabase = await createClient()
  
  // Get all lessons in module
  const { data: lessons } = await supabase
    .from('lessons')
    .select('id')
    .eq('module_id', moduleId)
    .eq('is_published', true)
    .is('deleted_at', null)
  
  if (!lessons || lessons.length === 0) return 0
  
  const lessonIds = lessons.map(l => l.id)
  
  // Get completed lessons
  const { data: progress } = await supabase
    .from('user_progress')
    .select('lesson_id, status')
    .eq('user_id', userId)
    .in('lesson_id', lessonIds)
  
  const completedCount = progress?.filter(p => p.status === 'completed').length || 0
  
  return Math.round((completedCount / lessons.length) * 100)
}

/**
 * Get user progress for all lessons in a track
 */
export async function getTrackProgress(trackId: string, userId: string) {
  const supabase = await createClient()
  
  // Get all lessons in the track
  const { data: lessons } = await supabase
    .from('lessons')
    .select('id')
    .eq('track_id', trackId)
    .eq('is_published', true)
    .is('deleted_at', null)
  
  if (!lessons || lessons.length === 0) {
    return { progressMap: {}, overallProgress: 0 }
  }
  
  const lessonIds = lessons.map(l => l.id)
  
  // Get user progress for these lessons
  const { data: progressData } = await supabase
    .from('user_progress')
    .select('lesson_id, status, progress_percent, last_position_seconds')
    .eq('user_id', userId)
    .in('lesson_id', lessonIds)
  
  // Build progress map
  const progressMap: Record<string, {
    completed: boolean
    inProgress: boolean
    progress: number
  }> = {}
  
  if (progressData) {
    progressData.forEach(p => {
      progressMap[p.lesson_id] = {
        completed: p.status === 'completed',
        inProgress: p.status === 'in_progress',
        progress: p.progress_percent || 0,
      }
    })
  }
  
  // Calculate overall progress
  const completedCount = progressData?.filter(p => p.status === 'completed').length || 0
  const overallProgress = Math.round((completedCount / lessons.length) * 100)
  
  return { progressMap, overallProgress }
}
