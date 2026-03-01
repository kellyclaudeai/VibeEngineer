'use client'

import Link from 'next/link'
import { CheckCircle, Circle, Clock, Lock } from 'lucide-react'
import { Badge } from '@/components/ui'

interface LessonCardProps {
  lesson: {
    id: string
    slug: string
    title: string
    description: string | null
    estimated_duration_minutes: number
    difficulty: 'beginner' | 'intermediate' | 'advanced'
    is_free: boolean
  }
  completed?: boolean
  inProgress?: boolean
  progress?: number
  isLocked?: boolean
  sequenceNumber?: number
}

export function LessonCard({
  lesson,
  completed = false,
  inProgress = false,
  progress = 0,
  isLocked = false,
  sequenceNumber,
}: LessonCardProps) {
  const difficultyColors = {
    beginner: 'bg-green-500/20 text-green-400 border-green-500/30',
    intermediate: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    advanced: 'bg-red-500/20 text-red-400 border-red-500/30',
  }

  const CompletionIcon = completed ? CheckCircle : Circle
  const completionColor = completed
    ? 'text-green-500'
    : inProgress
    ? 'text-purple-500'
    : 'text-gray-600'

  return (
    <Link
      href={isLocked ? '#' : `/lessons/${lesson.slug}`}
      className={`block group ${isLocked ? 'cursor-not-allowed' : ''}`}
      onClick={(e) => {
        if (isLocked) {
          e.preventDefault()
        }
      }}
    >
      <div
        className={`
          relative h-full p-5 rounded-lg border transition-all duration-200
          ${
            isLocked
              ? 'bg-neutral-900/30 border-neutral-800 opacity-60'
              : 'bg-neutral-900/50 border-neutral-800 hover:border-purple-500/50 hover:bg-neutral-800/50'
          }
        `}
      >
        {/* Locked Overlay */}
        {isLocked && (
          <div className="absolute top-3 right-3">
            <Lock className="w-5 h-5 text-gray-400" />
          </div>
        )}

        {/* Completion Status */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            {sequenceNumber && (
              <span className="text-xs font-mono text-gray-500">
                {String(sequenceNumber).padStart(2, '0')}
              </span>
            )}
            <CompletionIcon className={`w-5 h-5 ${completionColor}`} />
          </div>
          <Badge
            className={`text-xs px-2 py-0.5 ${difficultyColors[lesson.difficulty]}`}
          >
            {lesson.difficulty}
          </Badge>
        </div>

        {/* Lesson Title */}
        <h4
          className={`text-lg font-semibold mb-2 transition-colors ${
            isLocked
              ? 'text-text-tertiary'
              : 'text-text-primary group-hover:text-purple-400'
          }`}
        >
          {lesson.title}
        </h4>

        {/* Lesson Description */}
        {lesson.description && (
          <p className="text-sm text-text-tertiary line-clamp-2 mb-3">
            {lesson.description}
          </p>
        )}

        {/* Lesson Metadata */}
        <div className="flex items-center gap-4 text-sm text-text-tertiary mt-auto">
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            <span>{lesson.estimated_duration_minutes} min</span>
          </div>
          {!lesson.is_free && (
            <span className="text-xs px-2 py-0.5 bg-purple-500/20 text-purple-400 rounded border border-purple-500/30">
              Premium
            </span>
          )}
        </div>

        {/* Progress Bar (In Progress) */}
        {inProgress && progress > 0 && progress < 100 && !completed && (
          <div className="mt-3 pt-3 border-t border-neutral-800">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-text-tertiary">In Progress</span>
              <span className="text-xs text-purple-400">{progress}%</span>
            </div>
            <div className="w-full bg-neutral-800 rounded-full h-1.5">
              <div
                className="bg-purple-500 h-1.5 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Hover Arrow */}
        {!isLocked && (
          <span className="absolute bottom-4 right-4 text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity">
            →
          </span>
        )}
      </div>
    </Link>
  )
}
