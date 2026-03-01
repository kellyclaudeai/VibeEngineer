import { NextRequest, NextResponse } from 'next/server'

/**
 * Error Logging API Endpoint
 * 
 * Receives error logs from the client and stores them.
 * In production, this could forward to Sentry or similar service.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { message, stack, context, breadcrumbs } = body

    // In production, you would send this to your error tracking service
    // For now, just log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('Error logged from client:', {
        message,
        stack,
        context,
        breadcrumbs,
      })
    }

    // TODO: Send to Sentry or other error tracking service
    // Example:
    // await Sentry.captureException(new Error(message), {
    //   contexts: { custom: context },
    //   extra: { breadcrumbs, stack },
    // })

    return NextResponse.json({ success: true }, { status: 200 })
  } catch (error) {
    console.error('Failed to log error:', error)
    return NextResponse.json(
      { error: 'Failed to log error' },
      { status: 500 }
    )
  }
}
