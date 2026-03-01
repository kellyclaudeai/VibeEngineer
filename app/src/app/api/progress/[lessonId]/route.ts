import { NextRequest, NextResponse } from 'next/server'
import { getUser } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'

/**
 * GET /api/progress/[lessonId]
 * Fetch user's progress for a specific lesson
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ lessonId: string }> }
) {
  try {
    const { lessonId } = await params
    const user = await getUser()
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const supabase = await createClient()
    
    // Fetch lesson progress
    const { data: progress, error } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', user.id)
      .eq('lesson_id', lessonId)
      .single()
    
    if (error) {
      // If no progress record exists, return default
      if (error.code === 'PGRST116') {
        return NextResponse.json({
          status: 'not_started',
          videoProgress: 0,
          lastVideoTimestamp: 0,
          exercisesCompleted: 0,
          totalExercises: 0,
          timeSpent: 0,
        })
      }
      
      throw error
    }
    
    return NextResponse.json({
      status: progress.status,
      videoProgress: progress.video_progress_percent,
      lastVideoTimestamp: progress.last_video_timestamp_seconds,
      exercisesCompleted: progress.exercises_completed,
      totalExercises: progress.total_exercises,
      timeSpent: progress.time_spent_minutes,
      firstStartedAt: progress.first_started_at,
      lastViewedAt: progress.last_viewed_at,
      completedAt: progress.completed_at,
    })
  } catch (error) {
    console.error('Error fetching lesson progress:', error)
    return NextResponse.json(
      { error: 'Failed to fetch progress' },
      { status: 500 }
    )
  }
}
