import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getUser, getUserProfile } from '@/lib/auth'
import { getLessonBySlug } from '@/lib/api/lessons'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params
    
    // Get current user
    const user = await getUser()
    
    if (!user) {
      return NextResponse.json(
        { canAccess: false, reason: 'not_authenticated' },
        { status: 401 }
      )
    }
    
    // Get lesson by slug
    const lesson = await getLessonBySlug(slug)
    
    if (!lesson) {
      return NextResponse.json(
        { canAccess: false, reason: 'lesson_not_found' },
        { status: 404 }
      )
    }
    
    // Check if lesson is marked as free
    if (lesson.is_free) {
      return NextResponse.json({
        canAccess: true,
        reason: 'free_lesson',
        lessonId: lesson.id,
      })
    }
    
    // Get user profile to check subscription status
    const userProfile = await getUserProfile()
    
    if (!userProfile) {
      return NextResponse.json(
        { canAccess: false, reason: 'profile_not_found' },
        { status: 404 }
      )
    }
    
    // Check if user has active subscription (premium role with active status)
    const hasActiveSubscription = 
      (userProfile.role === 'premium' || userProfile.role === 'admin') &&
      ['active', 'trialing'].includes(userProfile.subscription_status || '')
    
    if (hasActiveSubscription) {
      return NextResponse.json({
        canAccess: true,
        reason: 'premium_access',
        lessonId: lesson.id,
        userRole: userProfile.role,
        subscriptionStatus: userProfile.subscription_status,
      })
    }
    
    // User is not subscribed - check if they've used their free trial
    const supabase = await createClient()
    
    const { data: completedLessons, error: progressError } = await supabase
      .from('lesson_progress')
      .select('lesson_id')
      .eq('user_id', user.id)
      .eq('completed', true)
    
    if (progressError) {
      console.error('Error checking lesson progress:', progressError)
      return NextResponse.json(
        { canAccess: false, reason: 'server_error' },
        { status: 500 }
      )
    }
    
    const completedCount = completedLessons?.length || 0
    
    // If user has completed at least 1 lesson, they've used their free trial
    if (completedCount >= 1) {
      return NextResponse.json({
        canAccess: false,
        reason: 'free_trial_expired',
        lessonId: lesson.id,
        completedLessons: completedCount,
        userRole: userProfile.role,
        subscriptionStatus: userProfile.subscription_status,
      })
    }
    
    // User hasn't completed any lessons yet - allow access (first free lesson)
    return NextResponse.json({
      canAccess: true,
      reason: 'free_trial_available',
      lessonId: lesson.id,
      completedLessons: completedCount,
    })
    
  } catch (error: any) {
    console.error('Access check error:', error)
    return NextResponse.json(
      { canAccess: false, reason: 'server_error', error: error.message },
      { status: 500 }
    )
  }
}
