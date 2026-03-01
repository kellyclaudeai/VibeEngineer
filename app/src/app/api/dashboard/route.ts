import { NextResponse } from 'next/server'
import { getDashboardData } from '@/lib/api/dashboard'

export async function GET() {
  try {
    const dashboardData = await getDashboardData()

    if (!dashboardData) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    return NextResponse.json(dashboardData)
  } catch (error) {
    console.error('Error fetching dashboard data:', error)
    return NextResponse.json(
      { error: 'Failed to fetch dashboard data' },
      { status: 500 }
    )
  }
}
