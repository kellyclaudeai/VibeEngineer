'use client'

import Link from 'next/link'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { ChevronRight } from 'lucide-react'

export interface TrackCardProps {
  track: {
    id: string
    slug: string
    title: string
    description: string | null
    total_lessons: number
    total_duration_minutes: number
    icon_url: string | null
  }
  progress?: {
    completed_lessons: number
    percent_complete: number
  }
}

export function TrackCard({ track, progress }: TrackCardProps) {
  const completedLessons = progress?.completed_lessons || 0
  const percentComplete = progress?.percent_complete || 0
  const isStarted = completedLessons > 0

  return (
    <Link href={`/tracks/${track.slug}`}>
      <Card className="h-full cursor-pointer bg-white/5 backdrop-blur-sm border border-white/10 hover:border-purple-400/50 transition-all hover:-translate-y-1 p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              {track.icon_url && (
                <span className="text-2xl" aria-hidden="true">
                  {track.icon_url}
                </span>
              )}
              <h3 className="text-xl font-bold text-white">
                {track.title}
              </h3>
            </div>
            <p className="text-sm text-gray-400">
              {track.total_lessons} interactive lessons
            </p>
          </div>
          <Badge 
            variant={isStarted ? 'primary' : 'secondary'}
            size="md"
          >
            {isStarted ? 'IN PROGRESS' : 'NOT STARTED'}
          </Badge>
        </div>

        {track.description && (
          <p className="text-gray-300 text-sm mb-4 line-clamp-2">
            {track.description}
          </p>
        )}

        <div className="mb-4">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-gray-400">Progress</span>
            <span className="text-gray-300 font-semibold">
              {completedLessons} / {track.total_lessons} lessons
            </span>
          </div>
          <div className="w-full bg-white/10 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-purple-400 to-purple-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${percentComplete}%` }}
              aria-valuenow={percentComplete}
              aria-valuemin={0}
              aria-valuemax={100}
              role="progressbar"
            />
          </div>
          <p className="text-xs text-gray-400 mt-1">
            {percentComplete}% complete
          </p>
        </div>

        <div className="flex items-center text-purple-400 font-semibold text-sm">
          <span>{isStarted ? 'Continue Learning' : 'Start Learning'}</span>
          <ChevronRight className="w-4 h-4 ml-1" />
        </div>
      </Card>
    </Link>
  )
}
