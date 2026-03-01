import { createClient as createServerClient } from '@/lib/supabase/server'
import { createClient as createBrowserClient } from '@/lib/supabase/client'

/**
 * Server-side function to get the current user
 * Use this in Server Components and API routes
 */
export async function getUser() {
  const supabase = await createServerClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  
  if (error || !user) {
    return null
  }
  
  return user
}

/**
 * Server-side function to get user profile with role
 * Use this when you need role-based access control
 */
export async function getUserProfile() {
  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return null
  }
  
  const { data: profile, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single()
  
  if (error || !profile) {
    return null
  }
  
  return profile
}

/**
 * Server-side function to check if user has required role
 */
export async function hasRole(requiredRole: 'free' | 'premium' | 'admin' | 'instructor') {
  const profile = await getUserProfile()
  
  if (!profile) {
    return false
  }
  
  // Admin has access to everything
  if (profile.role === 'admin') {
    return true
  }
  
  // Instructor has access to instructor features
  if (profile.role === 'instructor' && requiredRole === 'instructor') {
    return true
  }
  
  // Premium has access to free features
  if (profile.role === 'premium' && (requiredRole === 'free' || requiredRole === 'premium')) {
    return true
  }
  
  // Exact match
  return profile.role === requiredRole
}

/**
 * Server-side function to check if user has active subscription
 */
export async function hasActiveSubscription() {
  const profile = await getUserProfile()
  
  if (!profile) {
    return false
  }
  
  return profile.subscription_status === 'active' || profile.role === 'admin'
}

/**
 * Client-side function to get current session
 * Use this in Client Components
 */
export async function getSession() {
  const supabase = createBrowserClient()
  const { data: { session } } = await supabase.auth.getSession()
  return session
}

/**
 * Client-side function to refresh session
 */
export async function refreshSession() {
  const supabase = createBrowserClient()
  const { data: { session }, error } = await supabase.auth.refreshSession()
  
  if (error) {
    console.error('Error refreshing session:', error)
    return null
  }
  
  return session
}

/**
 * Type guard to check if user is authenticated
 */
export function isAuthenticated(user: any): user is { id: string; email: string } {
  return user !== null && typeof user === 'object' && 'id' in user && 'email' in user
}
