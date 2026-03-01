import { createClient } from '@/lib/supabase/server'

export interface Module {
  id: string
  track_id: string
  slug: string
  title: string
  description: string | null
  sequence: number
  total_lessons: number
  total_duration_minutes: number
  is_published: boolean
  created_at: string
  updated_at: string
}

/**
 * Validate slug format (alphanumeric + hyphens only)
 */
export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9-]+$/.test(slug.toLowerCase())
}

/**
 * Get module by slug
 */
export async function getModuleBySlug(slug: string): Promise<Module | null> {
  // Validate slug format
  if (!isValidSlug(slug)) {
    return null
  }

  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('modules')
    .select('*')
    .ilike('slug', slug) // Case-insensitive matching
    .eq('is_published', true)
    .single()
  
  if (error || !data) {
    return null
  }
  
  return data as Module
}

/**
 * Get module by ID
 */
export async function getModuleById(id: string): Promise<Module | null> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('modules')
    .select('*')
    .eq('id', id)
    .eq('is_published', true)
    .single()
  
  if (error || !data) {
    return null
  }
  
  return data as Module
}

/**
 * Get modules for a track
 */
export async function getModulesByTrackId(trackId: string): Promise<Module[]> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('modules')
    .select('*')
    .eq('track_id', trackId)
    .eq('is_published', true)
    .order('sequence', { ascending: true })
  
  if (error || !data) {
    return []
  }
  
  return data as Module[]
}
