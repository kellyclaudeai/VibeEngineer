'use client'

import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from '@/components/ui'
import { LessonCard } from './LessonCard'
import { Badge } from '@/components/ui'

interface Lesson {
  id: string
  slug: string
  title: string
  description: string | null
  estimated_duration_minutes: number
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  is_free: boolean
  sequence: number
}

interface Module {
  id: string
  slug: string
  title: string
  description: string | null
  sequence: number
  total_lessons: number
  total_duration_minutes: number
}

interface ModuleWithLessons extends Module {
  lessons: Lesson[]
}

interface UserProgress {
  [lessonId: string]: {
    completed: boolean
    inProgress: boolean
    progress: number
  }
}

interface ModuleAccordionProps {
  modules: ModuleWithLessons[]
  userProgress?: UserProgress
  hasSubscription?: boolean
  className?: string
}

export function ModuleAccordion({
  modules,
  userProgress = {},
  hasSubscription = false,
  className = '',
}: ModuleAccordionProps) {
  // First module expanded by default
  const defaultValue = modules.length > 0 ? [modules[0].id] : []

  return (
    <Accordion
      type="multiple"
      defaultValue={defaultValue}
      className={`space-y-4 ${className}`}
    >
      {modules.map((module, moduleIndex) => {
        // Calculate module progress
        const completedCount = module.lessons.filter(
          (lesson) => userProgress[lesson.id]?.completed
        ).length
        const totalCount = module.lessons.length
        const progressPercent =
          totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

        return (
          <AccordionItem
            key={module.id}
            value={module.id}
            className="border border-neutral-800 rounded-lg overflow-hidden bg-neutral-900/50"
          >
            <AccordionTrigger className="p-6 hover:bg-neutral-800/50">
              <div className="flex items-start justify-between w-full pr-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-sm font-medium text-purple-400">
                      Module {moduleIndex + 1}
                    </span>
                    <span className="text-sm text-text-tertiary">
                      {module.total_lessons} lesson{module.total_lessons !== 1 ? 's' : ''} ·{' '}
                      {module.total_duration_minutes} min
                    </span>
                  </div>
                  <h3 className="text-2xl font-semibold text-text-primary mb-2 text-left">
                    {module.title}
                  </h3>
                  {module.description && (
                    <p className="text-text-secondary text-left">
                      {module.description}
                    </p>
                  )}

                  {/* Progress Bar */}
                  {totalCount > 0 && (
                    <div className="mt-4 flex items-center gap-3">
                      <div className="flex-1 bg-neutral-800 rounded-full h-2">
                        <div
                          className="bg-purple-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                      <span className="text-sm text-text-tertiary whitespace-nowrap">
                        {completedCount}/{totalCount} ({progressPercent}%)
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </AccordionTrigger>

            <AccordionContent className="px-6 pb-6">
              {/* Lessons Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-4">
                {module.lessons.map((lesson, lessonIndex) => {
                  const lessonProgress = userProgress[lesson.id] || {
                    completed: false,
                    inProgress: false,
                    progress: 0,
                  }

                  const isLocked = !lesson.is_free && !hasSubscription

                  return (
                    <LessonCard
                      key={lesson.id}
                      lesson={lesson}
                      completed={lessonProgress.completed}
                      inProgress={lessonProgress.inProgress}
                      progress={lessonProgress.progress}
                      isLocked={isLocked}
                      sequenceNumber={lessonIndex + 1}
                    />
                  )
                })}
              </div>

              {/* Empty State (No Lessons) */}
              {module.lessons.length === 0 && (
                <div className="py-12 text-center">
                  <p className="text-text-tertiary">No lessons available yet</p>
                </div>
              )}
            </AccordionContent>
          </AccordionItem>
        )
      })}
    </Accordion>
  )
}
