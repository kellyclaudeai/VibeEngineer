import { NextRequest, NextResponse } from 'next/server'
import { getUser } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'
import { recalculateProgress } from '@/lib/api/progress-calculation'

/**
 * POST /api/progress/[lessonId]/complete
 * Mark lesson as completed
 */
export async function POST(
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
    
    // Check if progress record exists
    const { data: existingProgress } = await supabase
      .from('user_progress')
      .select('first_started_at')
      .eq('user_id', user.id)
      .eq('lesson_id', lessonId)
      .single()
    
    const now = new Date().toISOString()
    
    // Update progress to completed
    const { data, error } = await supabase
      .from('user_progress')
      .upsert({
        user_id: user.id,
        lesson_id: lessonId,
        status: 'completed',
        completed_at: now,
        video_progress_percent: 100,
        first_started_at: existingProgress?.first_started_at || now,
        last_viewed_at: now,
      }, {
        onConflict: 'user_id,lesson_id',
        ignoreDuplicates: false,
      })
      .select()
      .single()
    
    if (error) {
      throw error
    }
    
    // Recalculate track/module progress in the background
    // This updates aggregate metrics for dashboards
    recalculateProgress(user.id, lessonId).catch(err => {
      console.error('Error recalculating progress (non-blocking):', err)
    })
    
    // TODO: Check for achievements unlocked
    // For now, return empty achievements array
    
    return NextResponse.json({
      lessonCompleted: true,
      completedAt: data.completed_at,
      achievements: [],
    })
  } catch (error) {
    console.error('Error completing lesson:', error)
    return NextResponse.json(
      { error: 'Failed to complete lesson' },
      { status: 500 }
    )
  }
}
