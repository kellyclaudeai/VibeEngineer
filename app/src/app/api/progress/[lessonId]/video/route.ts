import { NextRequest, NextResponse } from 'next/server'
import { getUser } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'
import { checkRateLimit } from '@/lib/rateLimit'

/**
 * POST /api/progress/[lessonId]/video
 * Update video watch progress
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
    
    // Rate limiting: 10 updates per minute per user
    const rateLimit = checkRateLimit(user.id, 10, 60000)
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { 
          error: 'Rate limit exceeded',
          resetAt: rateLimit.resetAt,
          message: 'Too many progress updates. Please wait a moment.'
        },
        { 
          status: 429,
          headers: {
            'X-RateLimit-Limit': '10',
            'X-RateLimit-Remaining': rateLimit.remaining.toString(),
            'X-RateLimit-Reset': rateLimit.resetAt.toString(),
          }
        }
      )
    }
    
    const body = await request.json()
    const { timestamp, progressPercent } = body
    
    if (typeof timestamp !== 'number' || typeof progressPercent !== 'number') {
      return NextResponse.json(
        { error: 'Invalid request body' },
        { status: 400 }
      )
    }
    
    const supabase = await createClient()
    
    // Check if progress record exists
    const { data: existingProgress } = await supabase
      .from('user_progress')
      .select('first_started_at, completed_at')
      .eq('user_id', user.id)
      .eq('lesson_id', lessonId)
      .single()
    
    // Determine status based on progress
    let status: 'not_started' | 'in_progress' | 'completed' = 'not_started'
    if (progressPercent >= 90) {
      status = 'completed'
    } else if (progressPercent > 0) {
      status = 'in_progress'
    }
    
    const now = new Date().toISOString()
    
    // Upsert progress record
    const { data, error } = await supabase
      .from('user_progress')
      .upsert({
        user_id: user.id,
        lesson_id: lessonId,
        video_progress_percent: Math.round(progressPercent),
        last_video_timestamp_seconds: Math.round(timestamp),
        status,
        first_started_at: existingProgress?.first_started_at || now,
        last_viewed_at: now,
        completed_at: status === 'completed' ? (existingProgress?.completed_at || now) : null,
      }, {
        onConflict: 'user_id,lesson_id',
        ignoreDuplicates: false,
      })
      .select()
      .single()
    
    if (error) {
      throw error
    }
    
    return NextResponse.json({
      videoProgress: data.video_progress_percent,
      lastTimestamp: data.last_video_timestamp_seconds,
      lessonStatus: data.status,
    })
  } catch (error) {
    console.error('Error updating video progress:', error)
    return NextResponse.json(
      { error: 'Failed to update progress' },
      { status: 500 }
    )
  }
}
