'use client'

import Link from 'next/link'
import { Card } from '@/components/ui/Card'
import { Clock, CheckCircle } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

export interface RecentLesson {
  id: string
  slug: string
  title: string
  track_title: string
  module_title: string
  last_accessed_at: string
  status: 'not_started' | 'in_progress' | 'completed'
  progress_percent?: number
}

export interface RecentLessonsListProps {
  lessons: RecentLesson[]
}

export function RecentLessonsList({ lessons }: RecentLessonsListProps) {
  if (lessons.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-400">
          No recent lessons yet. Start learning to see your progress here!
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {lessons.map((lesson) => (
        <Link key={lesson.id} href={`/lessons/${lesson.slug}`}>
          <Card className="h-full cursor-pointer bg-white/5 backdrop-blur-sm border border-white/10 hover:border-purple-400/30 transition-all p-4">
            <div className="flex items-start justify-between mb-2">
              <h4 className="font-semibold text-white line-clamp-2 flex-1">
                {lesson.title}
              </h4>
              {lesson.status === 'completed' && (
                <CheckCircle className="w-5 h-5 text-green-400 ml-2 flex-shrink-0" />
              )}
            </div>

            <p className="text-sm text-gray-400 mb-3">
              {lesson.track_title} • {lesson.module_title}
            </p>

            {lesson.status === 'in_progress' && lesson.progress_percent !== undefined && (
              <div className="mb-3">
                <div className="w-full bg-white/10 rounded-full h-1">
                  <div
                    className="bg-purple-400 h-1 rounded-full transition-all"
                    style={{ width: `${lesson.progress_percent}%` }}
                  />
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  {lesson.progress_percent}% watched
                </p>
              </div>
            )}

            <div className="flex items-center text-xs text-gray-500">
              <Clock className="w-3 h-3 mr-1" />
              <span>
                {formatDistanceToNow(new Date(lesson.last_accessed_at), { addSuffix: true })}
              </span>
            </div>
          </Card>
        </Link>
      ))}
    </div>
  )
}
