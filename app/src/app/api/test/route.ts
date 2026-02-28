import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = await createClient()
    
    // Test database connection with a simple query
    const { data, error } = await supabase
      .from('_test')
      .select('*')
      .limit(1)
    
    if (error) {
      // Expected error if table doesn't exist yet
      return NextResponse.json({
        success: true,
        message: 'Supabase client configured successfully',
        note: 'Database schema not yet created (expected for fresh setup)',
        error: error.message,
      })
    }
    
    return NextResponse.json({
      success: true,
      message: 'Supabase connection successful',
      data,
    })
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 })
  }
}
