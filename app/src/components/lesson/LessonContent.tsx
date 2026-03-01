'use client'

/**
 * LessonContent Component
 * 
 * Main lesson page layout integrating:
 * - VideoPlayer (left/top)
 * - CodeEditor (center/middle)
 * - ProgressSidebar (right/bottom)
 * 
 * Responsive:
 * - Desktop (≥1440px): 3-column layout
 * - Tablet (768-1439px): 2-column layout
 * - Mobile (<768px): Tabbed layout
 */

import { useState, useCallback, Suspense } from 'react'
import { LessonLayout } from './LessonLayout'
import { LessonErrorBoundary } from './LessonErrorBoundary'
import { VideoPlayerWrapper } from './VideoPlayerWrapper'
import { CodeEditorWrapper } from './CodeEditorWrapper'
import { ProgressSidebarDrawer } from './ProgressSidebarDrawer'
import { 
  VideoPlayerSkeleton, 
  CodeEditorSkeleton, 
  ProgressSidebarSkeleton 
} from './LoadingSkeleton'
import type { Section } from '@/lib/api/progress'

interface LessonContentProps {
  lesson: any
  sections: Section[]
  nextLesson?: any
  prevLesson?: any
}

export function LessonContent({
  lesson,
  sections,
  nextLesson,
  prevLesson,
}: LessonContentProps) {
  // State for component communication
  const [videoTime, setVideoTime] = useState(0)
  const [currentSection, setCurrentSection] = useState<string | undefined>(lesson.id)
  
  // Video fullscreen state
  const [videoFullscreen, setVideoFullscreen] = useState(false)
  
  // Code fullscreen state
  const [codeFullscreen, setCodeFullscreen] = useState(false)
  
  /**
   * Detect current section based on video timestamp
   * This would be implemented based on section timestamps in the data
   */
  const detectCurrentSection = useCallback((time: number) => {
    // For now, just a placeholder
    // In production, you'd compare time against section timestamps
    // const section = sections.find(s => 
    //   s.startTime <= time && s.endTime > time
    // )
    // if (section) setCurrentSection(section.id)
  }, [sections])
  
  /**
   * Handle sidebar section click - seek video to section timestamp
   */
  const handleSectionClick = useCallback((sectionId: string, timestamp?: number) => {
    // Find the target section
    const targetSection = sections.find(s => s.id === sectionId)
    
    if (targetSection) {
      // If it's a different lesson, navigate to it
      if (targetSection.slug && targetSection.slug !== lesson.slug) {
        window.location.href = `/lessons/${targetSection.slug}`
      } else if (timestamp !== undefined) {
        // Same lesson - seek video to timestamp
        // This would require exposing a seekTo method from VideoPlayer
        // For MVP, we'll just update the current section indicator
        setCurrentSection(sectionId)
      }
    }
  }, [sections, lesson.slug])
  
  /**
   * Video Player Section
   */
  const videoSection = (
    <div className="h-full p-4">
      {lesson.video_url ? (
        <LessonErrorBoundary componentName="Video Player">
          <Suspense fallback={<VideoPlayerSkeleton />}>
            <VideoPlayerWrapper
              lessonId={lesson.id}
              lessonSlug={lesson.slug}
            />
          </Suspense>
        </LessonErrorBoundary>
      ) : (
        <div className="aspect-video bg-neutral-900 rounded-lg flex flex-col items-center justify-center p-8">
          <div className="text-center max-w-md">
            <div className="text-neutral-600 text-5xl mb-4">📹</div>
            <h3 className="text-xl font-semibold text-text-primary mb-2">
              No Video Available
            </h3>
            <p className="text-text-secondary">
              This lesson doesn't have a video yet. Check back soon!
            </p>
          </div>
        </div>
      )}
    </div>
  )
  
  /**
   * Code Editor Section
   */
  const codeSection = (
    <div className="h-full p-4">
      {lesson.code_template ? (
        <LessonErrorBoundary componentName="Code Editor">
          <Suspense fallback={<CodeEditorSkeleton />}>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-text-primary">
                  Try It Yourself
                </h2>
                {/* Future: Fullscreen button */}
              </div>
              <CodeEditorWrapper
                lessonId={lesson.id}
                language={(lesson.code_template as any)?.language || 'javascript'}
                initialCode={
                  (lesson.code_template as any)?.code || 
                  (lesson.code_template as any)?.content || 
                  '// Write your code here\n'
                }
              />
            </div>
          </Suspense>
        </LessonErrorBoundary>
      ) : (
        <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-8 text-center">
          <div className="text-center max-w-md mx-auto">
            <div className="text-neutral-600 text-5xl mb-4">💻</div>
            <h3 className="text-xl font-semibold text-text-primary mb-2">
              No Code Exercise
            </h3>
            <p className="text-text-secondary">
              This lesson doesn't include a coding exercise. Continue watching the video!
            </p>
          </div>
        </div>
      )}
    </div>
  )
  
  /**
   * Progress Sidebar Section
   */
  const sidebarSection = (
    <LessonErrorBoundary componentName="Progress Sidebar">
      <Suspense fallback={<ProgressSidebarSkeleton />}>
        <ProgressSidebarDrawer
          lessonId={lesson.id}
          lessonSlug={lesson.slug}
          sections={sections}
          currentSection={currentSection}
          onSectionClick={handleSectionClick}
        />
      </Suspense>
    </LessonErrorBoundary>
  )
  
  return (
    <div className="flex-1 bg-dark overflow-hidden">
      <LessonLayout
        videoSection={videoSection}
        codeSection={codeSection}
        sidebarSection={sidebarSection}
      />
    </div>
  )
}
