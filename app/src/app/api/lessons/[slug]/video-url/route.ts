/**
 * API Route: Get Video URL
 * 
 * Returns the video URL for a lesson (Cloudflare Stream signed URL or placeholder).
 * Verifies user has access to the lesson before returning URL.
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params
    const supabase = await createClient()
    
    // Get authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Authentication required',
          },
        },
        { status: 401 }
      )
    }
    
    // Fetch lesson by slug
    const { data: lesson, error: lessonError } = await supabase
      .from('lessons')
      .select('id, video_url, is_free, track_id')
      .eq('slug', slug)
      .eq('is_published', true)
      .single()
    
    if (lessonError || !lesson) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Lesson not found',
          },
        },
        { status: 404 }
      )
    }
    
    // Check if user has access
    const { data: userData } = await supabase
      .from('users')
      .select('role, subscription_status')
      .eq('id', user.id)
      .single()
    
    const isPremium = userData?.role === 'premium' || 
                      userData?.role === 'admin' ||
                      userData?.subscription_status === 'active'
    
    const hasAccess = lesson.is_free || isPremium
    
    if (!hasAccess) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'FORBIDDEN',
            message: 'Premium subscription required to access this lesson',
          },
        },
        { status: 403 }
      )
    }
    
    // For MVP: Return direct video URL (Cloudflare Stream or placeholder)
    // In production: Generate signed URL with 1-hour expiry
    
    let videoUrl = lesson.video_url
    
    // If no video URL, use placeholder for testing
    if (!videoUrl) {
      videoUrl = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
    }
    
    // TODO: Generate Cloudflare Stream signed URL
    // const signedUrl = await generateCloudflareStreamSignedUrl(lesson.video_url)
    
    return NextResponse.json({
      success: true,
      data: {
        videoUrl,
        lessonId: lesson.id,
        // signedUrlExpiresAt: new Date(Date.now() + 3600000).toISOString(), // 1 hour
      },
      meta: {
        timestamp: new Date().toISOString(),
      },
    })
  } catch (error) {
    console.error('Error fetching video URL:', error)
    
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to retrieve video URL',
        },
      },
      { status: 500 }
    )
  }
}

/**
 * Generate Cloudflare Stream signed URL (future implementation)
 */
async function generateCloudflareStreamSignedUrl(videoId: string): Promise<string> {
  // TODO: Implement Cloudflare Stream signed URL generation
  // Reference: https://developers.cloudflare.com/stream/viewing-videos/securing-your-stream/
  
  // const token = jwt.sign(
  //   { 
  //     sub: videoId, 
  //     kid: process.env.CLOUDFLARE_STREAM_KEY_ID,
  //     exp: Math.floor(Date.now() / 1000) + 3600, // 1 hour expiry
  //   },
  //   process.env.CLOUDFLARE_STREAM_SECRET!,
  //   { algorithm: 'RS256' }
  // )
  
  // return `https://customer-${process.env.CLOUDFLARE_ACCOUNT_ID}.cloudflarestream.com/${videoId}/manifest/video.m3u8?token=${token}`
  
  return videoId // Placeholder
}
