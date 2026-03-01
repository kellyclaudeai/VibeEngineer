'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Play, Clock } from 'lucide-react'

export interface ContinueLearningCardProps {
  nextLesson?: {
    id: string
    slug: string
    title: string
    track_title: string
    module_title: string
    estimated_duration_minutes: number
    thumbnail_url?: string
  } | null
}

export function ContinueLearningCard({ nextLesson }: ContinueLearningCardProps) {
  if (!nextLesson) {
    return null
  }

  return (
    <Card className="bg-gradient-to-br from-purple-500/20 to-blue-500/20 border border-purple-400/30 p-6">
      <div className="flex flex-col md:flex-row gap-6">
        {/* Thumbnail */}
        <div className="flex-shrink-0">
          <div className="w-full md:w-48 h-32 bg-white/10 rounded-lg flex items-center justify-center overflow-hidden">
            {nextLesson.thumbnail_url ? (
              <img
                src={nextLesson.thumbnail_url}
                alt={nextLesson.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <Play className="w-12 h-12 text-purple-400" />
            )}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1">
          <div className="mb-2">
            <p className="text-sm text-gray-400 mb-1">
              {nextLesson.track_title} • {nextLesson.module_title}
            </p>
            <h3 className="text-xl font-bold text-white mb-2">
              {nextLesson.title}
            </h3>
            <div className="flex items-center gap-2 text-sm text-gray-300">
              <Clock className="w-4 h-4" />
              <span>{nextLesson.estimated_duration_minutes} minutes</span>
            </div>
          </div>

          <Link href={`/lessons/${nextLesson.slug}`}>
            <Button
              size="large"
              className="bg-gradient-to-r from-purple-400 to-purple-600 hover:from-purple-500 hover:to-purple-700 text-white font-semibold mt-4"
            >
              <Play className="w-4 h-4 mr-2" />
              Continue Learning
            </Button>
          </Link>
        </div>
      </div>
    </Card>
  )
}
