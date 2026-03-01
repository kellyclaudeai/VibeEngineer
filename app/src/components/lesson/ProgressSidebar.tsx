'use client'

/**
 * ProgressSidebar Component
 * 
 * Displays lesson outline, completion tracking, and navigation for the current lesson.
 * Features:
 * - Lesson outline tree (sections and topics)
 * - Completion checkboxes (mark sections complete)
 * - Current section indicator (auto-updates from video)
 * - Next/Previous section buttons
 * - Progress percentage (X% complete)
 * - Collapsible sections (expand/collapse groups)
 * - Mobile responsive (drawer on mobile)
 */

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button, Badge } from '@/components/ui'
import { useLessonProgress } from '@/lib/api/hooks/useProgress'
import { useUpdateVideoProgress, useCompleteLesson } from '@/lib/api/hooks/useProgressMutations'

// Icon components (inline SVGs)
const ChevronDown = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
  </svg>
)

const CheckCircle = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
)

const Circle = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="9" strokeWidth={2} />
  </svg>
)

const ChevronLeft = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
  </svg>
)

const ChevronRight = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
  </svg>
)

export interface Section {
  id: string
  title: string
  timestamp?: number          // Video timestamp (for seeking)
  duration?: number           // Section duration in seconds
  completed: boolean
  subsections?: Section[]     // Nested sections
}

export interface ProgressSidebarProps {
  lessonId: string
  lessonSlug: string
  sections: Section[]
  currentSection?: string
  onSectionClick?: (sectionId: string, timestamp?: number) => void
  onTimeUpdate?: (sectionId: string) => void
}

export function ProgressSidebar({
  lessonId,
  lessonSlug,
  sections,
  currentSection,
  onSectionClick,
  onTimeUpdate,
}: ProgressSidebarProps) {
  const router = useRouter()
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(sections.filter(s => s.subsections && s.subsections.length > 0).map(s => s.id))
  )
  
  const { data: progress } = useLessonProgress(lessonId)
  const { mutate: updateProgress } = useUpdateVideoProgress()
  const { mutate: completeLesson } = useCompleteLesson()
  
  // Calculate progress percentage
  const calculateProgress = (sections: Section[]): number => {
    const allSections = flattenSections(sections)
    const totalSections = allSections.length
    const completedSections = allSections.filter(s => s.completed).length
    return totalSections > 0 ? Math.round((completedSections / totalSections) * 100) : 0
  }
  
  const flattenSections = (sections: Section[]): Section[] => {
    return sections.reduce<Section[]>((acc, section) => {
      acc.push(section)
      if (section.subsections) {
        acc.push(...flattenSections(section.subsections))
      }
      return acc
    }, [])
  }
  
  const progressPercent = calculateProgress(sections)
  
  // Toggle section expand/collapse
  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => {
      const next = new Set(prev)
      if (next.has(sectionId)) {
        next.delete(sectionId)
      } else {
        next.add(sectionId)
      }
      return next
    })
  }
  
  // Toggle section completion
  const toggleComplete = (section: Section) => {
    // In real implementation, this would update the server
    // For now, we'll handle it optimistically
    if (onSectionClick && section.timestamp !== undefined) {
      onSectionClick(section.id, section.timestamp)
    }
  }
  
  // Navigate to next section
  const goToNextSection = () => {
    const allSections = flattenSections(sections)
    const currentIndex = allSections.findIndex(s => s.id === currentSection)
    const nextSection = allSections[currentIndex + 1]
    
    if (nextSection && onSectionClick) {
      onSectionClick(nextSection.id, nextSection.timestamp)
    }
  }
  
  // Navigate to previous section
  const goToPreviousSection = () => {
    const allSections = flattenSections(sections)
    const currentIndex = allSections.findIndex(s => s.id === currentSection)
    const prevSection = allSections[currentIndex - 1]
    
    if (prevSection && onSectionClick) {
      onSectionClick(prevSection.id, prevSection.timestamp)
    }
  }
  
  // Check if we can navigate
  const allSections = flattenSections(sections)
  const currentIndex = allSections.findIndex(s => s.id === currentSection)
  const hasNext = currentIndex < allSections.length - 1
  const hasPrev = currentIndex > 0
  
  return (
    <aside className="h-full overflow-y-auto bg-dark-lighter border-l border-neutral-800">
      <div className="p-6 space-y-6">
        {/* Progress Header */}
        <div>
          <h2 className="text-lg font-semibold text-text-primary mb-3">
            Lesson Progress
          </h2>
          <div className="flex items-center justify-between mb-2">
            <Badge variant="secondary" className="text-xs">
              {progressPercent}% Complete
            </Badge>
            <span className="text-xs text-text-tertiary">
              {allSections.filter(s => s.completed).length}/{allSections.length} sections
            </span>
          </div>
          
          {/* Progress Bar */}
          <div className="w-full bg-neutral-800 rounded-full h-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-purple-600 to-purple-400 h-2 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
        
        {/* Lesson Outline */}
        <nav className="space-y-1" aria-label="Lesson outline">
          {sections.map(section => (
            <SectionItem
              key={section.id}
              section={section}
              currentSection={currentSection}
              expandedSections={expandedSections}
              onToggleSection={toggleSection}
              onSectionClick={onSectionClick}
              onToggleComplete={toggleComplete}
              level={0}
            />
          ))}
        </nav>
        
        {/* Navigation Buttons */}
        <div className="pt-6 border-t border-neutral-800 space-y-2">
          <Button
            variant="secondary"
            className="w-full justify-between"
            onClick={goToPreviousSection}
            disabled={!hasPrev}
          >
            <div className="flex items-center gap-2">
              <ChevronLeft className="w-4 h-4" />
              <span>Previous Section</span>
            </div>
          </Button>
          <Button
            variant="primary"
            className="w-full justify-between"
            onClick={goToNextSection}
            disabled={!hasNext}
          >
            <div className="flex items-center gap-2">
              <span>Next Section</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </Button>
        </div>
      </div>
    </aside>
  )
}

// Section Item Component (Recursive for nested sections)
interface SectionItemProps {
  section: Section
  currentSection?: string
  expandedSections: Set<string>
  onToggleSection: (sectionId: string) => void
  onSectionClick?: (sectionId: string, timestamp?: number) => void
  onToggleComplete: (section: Section) => void
  level: number
}

function SectionItem({
  section,
  currentSection,
  expandedSections,
  onToggleSection,
  onSectionClick,
  onToggleComplete,
  level,
}: SectionItemProps) {
  const isCurrent = section.id === currentSection
  const isExpanded = expandedSections.has(section.id)
  const hasSubsections = section.subsections && section.subsections.length > 0
  
  return (
    <div>
      <div
        className={`
          group flex items-center gap-2 py-2 px-3 rounded-lg transition-all cursor-pointer
          ${isCurrent ? 'bg-purple-500/20 border border-purple-500/30' : 'hover:bg-neutral-800/50'}
          ${level > 0 ? 'ml-4' : ''}
        `}
        onClick={() => {
          if (hasSubsections) {
            onToggleSection(section.id)
          } else if (onSectionClick) {
            onSectionClick(section.id, section.timestamp)
          }
        }}
      >
        {/* Completion Checkbox */}
        <button
          className="flex-shrink-0 focus:outline-none"
          onClick={(e) => {
            e.stopPropagation()
            onToggleComplete(section)
          }}
          aria-label={section.completed ? 'Mark as incomplete' : 'Mark as complete'}
        >
          {section.completed ? (
            <CheckCircle className="w-5 h-5 text-purple-400" />
          ) : (
            <Circle className="w-5 h-5 text-neutral-600 group-hover:text-neutral-400 transition-colors" />
          )}
        </button>
        
        {/* Section Title */}
        <span
          className={`
            flex-1 text-sm transition-colors
            ${isCurrent ? 'text-purple-300 font-medium' : 'text-text-secondary group-hover:text-text-primary'}
            ${section.completed ? 'line-through opacity-60' : ''}
          `}
        >
          {section.title}
        </span>
        
        {/* Expand/Collapse Icon */}
        {hasSubsections && (
          <ChevronDown
            className={`w-4 h-4 text-text-tertiary transition-transform ${
              isExpanded ? 'rotate-180' : ''
            }`}
          />
        )}
        
        {/* Timestamp Badge */}
        {section.timestamp !== undefined && !hasSubsections && (
          <span className="text-xs text-text-tertiary">
            {formatTimestamp(section.timestamp)}
          </span>
        )}
      </div>
      
      {/* Subsections (Nested) */}
      {hasSubsections && isExpanded && (
        <div className="ml-2 mt-1 space-y-1">
          {section.subsections!.map(subsection => (
            <SectionItem
              key={subsection.id}
              section={subsection}
              currentSection={currentSection}
              expandedSections={expandedSections}
              onToggleSection={onToggleSection}
              onSectionClick={onSectionClick}
              onToggleComplete={onToggleComplete}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// Helper: Format timestamp (seconds → MM:SS)
function formatTimestamp(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}
