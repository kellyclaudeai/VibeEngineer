import { NextRequest, NextResponse } from 'next/server'
import { getUser } from '@/lib/auth'
import { getUserProgressSummary } from '@/lib/api/progress-calculation'

/**
 * GET /api/progress/user
 * Fetch all user progress across all tracks and lessons
 */
export async function GET(request: NextRequest) {
  try {
    const user = await getUser()
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    // Get comprehensive progress summary
    const progressSummary = await getUserProgressSummary(user.id)
    
    if (!progressSummary) {
      return NextResponse.json(
        { error: 'Failed to fetch progress' },
        { status: 500 }
      )
    }
    
    return NextResponse.json({
      userId: user.id,
      ...progressSummary,
    })
  } catch (error) {
    console.error('Error fetching user progress:', error)
    return NextResponse.json(
      { error: 'Failed to fetch user progress' },
      { status: 500 }
    )
  }
}
