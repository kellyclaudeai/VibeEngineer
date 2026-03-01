'use client'

import { useState, useMemo } from 'react'
import { ModuleAccordion } from './ModuleAccordion'
import { SearchAndFilter } from './SearchAndFilter'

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

interface CurriculumViewProps {
  modules: ModuleWithLessons[]
  userProgress?: UserProgress
  hasSubscription?: boolean
}

export function CurriculumView({
  modules,
  userProgress = {},
  hasSubscription = false,
}: CurriculumViewProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [difficultyFilter, setDifficultyFilter] = useState('all')

  // Filter modules and lessons based on search and difficulty
  const filteredModules = useMemo(() => {
    return modules
      .map((module) => {
        // Filter lessons by search query and difficulty
        const filteredLessons = module.lessons.filter((lesson) => {
          // Search filter
          const matchesSearch =
            !searchQuery ||
            lesson.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (lesson.description &&
              lesson.description.toLowerCase().includes(searchQuery.toLowerCase()))

          // Difficulty filter
          const matchesDifficulty =
            difficultyFilter === 'all' || lesson.difficulty === difficultyFilter

          return matchesSearch && matchesDifficulty
        })

        return {
          ...module,
          lessons: filteredLessons,
          // Update totals based on filtered lessons
          total_lessons: filteredLessons.length,
          total_duration_minutes: filteredLessons.reduce(
            (sum, lesson) => sum + lesson.estimated_duration_minutes,
            0
          ),
        }
      })
      // Only show modules that have at least one matching lesson
      .filter((module) => module.lessons.length > 0)
  }, [modules, searchQuery, difficultyFilter])

  const hasResults = filteredModules.length > 0

  return (
    <div>
      {/* Search & Filter */}
      <SearchAndFilter
        onSearchChange={setSearchQuery}
        onDifficultyChange={setDifficultyFilter}
        className="mb-8"
      />

      {/* Curriculum Section Header */}
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-text-primary mb-2">Curriculum</h2>
        <p className="text-text-tertiary">
          {hasResults ? (
            <>
              {filteredModules.length} module{filteredModules.length !== 1 ? 's' : ''} ·{' '}
              {filteredModules.reduce((sum, m) => sum + m.total_lessons, 0)} lesson
              {filteredModules.reduce((sum, m) => sum + m.total_lessons, 0) !== 1 ? 's' : ''}
            </>
          ) : (
            'No matching lessons found'
          )}
        </p>
      </div>

      {/* Module Accordion */}
      {hasResults ? (
        <ModuleAccordion
          modules={filteredModules}
          userProgress={userProgress}
          hasSubscription={hasSubscription}
        />
      ) : (
        <div className="py-16 text-center bg-neutral-900/50 border border-neutral-800 rounded-lg">
          <p className="text-text-tertiary text-lg">
            {searchQuery
              ? `No lessons found for "${searchQuery}"`
              : 'No lessons match your filters'}
          </p>
          <p className="text-text-tertiary text-sm mt-2">
            Try adjusting your search or filters
          </p>
        </div>
      )}
    </div>
  )
}
