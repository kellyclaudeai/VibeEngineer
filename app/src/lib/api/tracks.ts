import { createClient } from '@/lib/supabase/server'

export interface Track {
  id: string
  slug: string
  title: string
  description: string | null
  prerequisites: string | null
  learning_outcomes: string[] | null
  total_lessons: number
  total_duration_minutes: number
  icon_url: string | null
  sequence: number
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
 * Get all published tracks
 */
export async function getAllTracks(): Promise<Track[]> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('tracks')
    .select('*')
    .eq('is_published', true)
    .order('sequence', { ascending: true })
  
  if (error || !data) {
    return []
  }
  
  return data as Track[]
}

/**
 * Get track by slug
 */
export async function getTrackBySlug(slug: string): Promise<Track | null> {
  // Validate slug format
  if (!isValidSlug(slug)) {
    return null
  }

  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('tracks')
    .select('*')
    .ilike('slug', slug) // Case-insensitive matching
    .eq('is_published', true)
    .single()
  
  if (error || !data) {
    return null
  }
  
  return data as Track
}

/**
 * Get track by ID
 */
export async function getTrackById(id: string): Promise<Track | null> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('tracks')
    .select('*')
    .eq('id', id)
    .eq('is_published', true)
    .single()
  
  if (error || !data) {
    return null
  }
  
  return data as Track
}
