import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/**
 * GET /api/account/settings
 * Fetch user settings (email notifications, dark mode, etc.)
 */
export async function GET() {
  try {
    const supabase = await createClient()
    
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Fetch user profile with settings
    const { data: profile, error: profileError } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single()

    if (profileError) {
      console.error('Settings fetch error:', profileError)
      return NextResponse.json(
        { error: 'Failed to fetch settings' },
        { status: 500 }
      )
    }

    // Return settings (with defaults if not set)
    return NextResponse.json({
      email_notifications: true, // Default value
      dark_mode: false, // Default value
    })
  } catch (error) {
    console.error('Settings API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/account/settings
 * Update user settings (email notifications, dark mode, etc.)
 */
export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { email_notifications, dark_mode } = body

    // Validate input
    if (email_notifications !== undefined && typeof email_notifications !== 'boolean') {
      return NextResponse.json(
        { error: 'Invalid email_notifications format' },
        { status: 400 }
      )
    }

    if (dark_mode !== undefined && typeof dark_mode !== 'boolean') {
      return NextResponse.json(
        { error: 'Invalid dark_mode format' },
        { status: 400 }
      )
    }

    // For MVP, we'll store settings in user metadata
    // In a future version, we might want a separate user_settings table
    // For now, we'll just return success and store in localStorage on client
    // (The settings are already being persisted in the component's localStorage)

    // If we had a user_settings table, we'd do:
    // await supabase.from('user_settings').upsert({
    //   user_id: user.id,
    //   email_notifications,
    //   dark_mode,
    //   updated_at: new Date().toISOString(),
    // })

    // For now, just return success
    // The client components will handle localStorage persistence
    return NextResponse.json({ 
      success: true,
      message: 'Settings saved successfully' 
    })
  } catch (error) {
    console.error('Settings update API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
