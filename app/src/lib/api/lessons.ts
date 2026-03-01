import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'

export interface Lesson {
  id: string
  module_id: string
  track_id: string
  slug: string
  title: string
  description: string | null
  sequence: number
  estimated_duration_minutes: number
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  learning_objectives: string[] | null
  video_url: string | null
  video_duration_seconds: number | null
  captions_url: string | null
  content_markdown: string | null
  code_template: any
  exercises: any
  resources: any
  tags: string[] | null
  is_free: boolean
  is_published: boolean
  meta_title: string | null
  meta_description: string | null
  author_id: string | null
  published_at: string | null
  created_at: string
  updated_at: string
  deleted_at: string | null
}

/**
 * Validate slug format (alphanumeric + hyphens only)
 */
export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9-]+$/.test(slug.toLowerCase())
}

/**
 * Get lesson by slug
 */
export async function getLessonBySlug(slug: string): Promise<Lesson | null> {
  // Validate slug format
  if (!isValidSlug(slug)) {
    return null
  }

  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('lessons')
    .select('*')
    .ilike('slug', slug) // Case-insensitive matching
    .eq('is_published', true)
    .is('deleted_at', null)
    .single()
  
  if (error || !data) {
    return null
  }
  
  return data as Lesson
}

/**
 * Get lesson by ID
 */
export async function getLessonById(id: string): Promise<Lesson | null> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('lessons')
    .select('*')
    .eq('id', id)
    .eq('is_published', true)
    .is('deleted_at', null)
    .single()
  
  if (error || !data) {
    return null
  }
  
  return data as Lesson
}

/**
 * Get lessons for a module
 */
export async function getLessonsByModuleId(moduleId: string): Promise<Lesson[]> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('lessons')
    .select('*')
    .eq('module_id', moduleId)
    .eq('is_published', true)
    .is('deleted_at', null)
    .order('sequence', { ascending: true })
  
  if (error || !data) {
    return []
  }
  
  return data as Lesson[]
}

/**
 * Get next lesson in sequence
 */
export async function getNextLesson(currentLesson: Lesson): Promise<Lesson | null> {
  const supabase = await createClient()
  
  // Try to get next lesson in same module
  const { data: nextInModule } = await supabase
    .from('lessons')
    .select('*')
    .eq('module_id', currentLesson.module_id)
    .gt('sequence', currentLesson.sequence)
    .eq('is_published', true)
    .is('deleted_at', null)
    .order('sequence', { ascending: true })
    .limit(1)
    .single()
  
  if (nextInModule) {
    return nextInModule as Lesson
  }
  
  // If no more lessons in module, get first lesson of next module in same track
  const { data: currentModule } = await supabase
    .from('modules')
    .select('sequence')
    .eq('id', currentLesson.module_id)
    .single()
  
  if (!currentModule) return null
  
  const { data: nextModule } = await supabase
    .from('modules')
    .select('id')
    .eq('track_id', currentLesson.track_id)
    .gt('sequence', currentModule.sequence)
    .eq('is_published', true)
    .order('sequence', { ascending: true })
    .limit(1)
    .single()
  
  if (!nextModule) return null
  
  const { data: firstLessonOfNextModule } = await supabase
    .from('lessons')
    .select('*')
    .eq('module_id', nextModule.id)
    .eq('is_published', true)
    .is('deleted_at', null)
    .order('sequence', { ascending: true })
    .limit(1)
    .single()
  
  return firstLessonOfNextModule as Lesson | null
}

/**
 * Get previous lesson in sequence
 */
export async function getPreviousLesson(currentLesson: Lesson): Promise<Lesson | null> {
  const supabase = await createClient()
  
  // Try to get previous lesson in same module
  const { data: prevInModule } = await supabase
    .from('lessons')
    .select('*')
    .eq('module_id', currentLesson.module_id)
    .lt('sequence', currentLesson.sequence)
    .eq('is_published', true)
    .is('deleted_at', null)
    .order('sequence', { ascending: false })
    .limit(1)
    .single()
  
  if (prevInModule) {
    return prevInModule as Lesson
  }
  
  // If no previous lessons in module, get last lesson of previous module in same track
  const { data: currentModule } = await supabase
    .from('modules')
    .select('sequence')
    .eq('id', currentLesson.module_id)
    .single()
  
  if (!currentModule) return null
  
  const { data: prevModule } = await supabase
    .from('modules')
    .select('id')
    .eq('track_id', currentLesson.track_id)
    .lt('sequence', currentModule.sequence)
    .eq('is_published', true)
    .order('sequence', { ascending: false })
    .limit(1)
    .single()
  
  if (!prevModule) return null
  
  const { data: lastLessonOfPrevModule } = await supabase
    .from('lessons')
    .select('*')
    .eq('module_id', prevModule.id)
    .eq('is_published', true)
    .is('deleted_at', null)
    .order('sequence', { ascending: false })
    .limit(1)
    .single()
  
  return lastLessonOfPrevModule as Lesson | null
}
