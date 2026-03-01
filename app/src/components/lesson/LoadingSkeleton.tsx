'use client'

/**
 * LoadingSkeleton Components
 * 
 * Skeleton loaders for lesson page components while they load
 */

import { Skeleton } from '@/components/ui'

export function VideoPlayerSkeleton() {
  return (
    <div className="aspect-video bg-neutral-900 rounded-lg relative overflow-hidden">
      <Skeleton className="w-full h-full" />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-400 mx-auto mb-4"></div>
          <p className="text-text-secondary">Loading video...</p>
        </div>
      </div>
    </div>
  )
}

export function CodeEditorSkeleton() {
  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-lg overflow-hidden">
      {/* Header */}
      <div className="px-4 py-2 bg-neutral-800 border-b border-neutral-700">
        <Skeleton className="h-5 w-32" />
      </div>
      
      {/* Editor Area */}
      <div className="p-4 space-y-3" style={{ height: '400px' }}>
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-4/5" />
      </div>
      
      {/* Actions */}
      <div className="px-4 py-3 bg-neutral-800 border-t border-neutral-700 flex gap-2">
        <Skeleton className="h-9 w-24" />
        <Skeleton className="h-9 w-20" />
      </div>
    </div>
  )
}

export function ProgressSidebarSkeleton() {
  return (
    <div className="bg-dark-lighter p-6 space-y-6">
      {/* Header */}
      <div>
        <Skeleton className="h-6 w-40 mb-2" />
        <Skeleton className="h-4 w-32" />
      </div>
      
      {/* Progress Bar */}
      <div>
        <Skeleton className="h-2 w-full mb-2" />
        <Skeleton className="h-3 w-24" />
      </div>
      
      {/* Section List */}
      <div className="space-y-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex items-start gap-3">
            <Skeleton className="h-5 w-5 rounded-full flex-shrink-0" />
            <div className="flex-1">
              <Skeleton className="h-4 w-full mb-1" />
              <Skeleton className="h-3 w-16" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function LessonPageSkeleton() {
  return (
    <div className="h-screen bg-dark p-4">
      {/* Desktop: 3-column */}
      <div className="hidden xl:grid xl:grid-cols-[2fr_2fr_1fr] gap-4 h-full">
        <div className="rounded-lg overflow-hidden">
          <VideoPlayerSkeleton />
        </div>
        <div className="rounded-lg overflow-hidden">
          <CodeEditorSkeleton />
        </div>
        <div className="rounded-lg overflow-hidden">
          <ProgressSidebarSkeleton />
        </div>
      </div>
      
      {/* Tablet: 2-column */}
      <div className="hidden md:grid md:grid-cols-[2fr_1fr] xl:hidden gap-4 h-full">
        <div className="space-y-4">
          <VideoPlayerSkeleton />
          <CodeEditorSkeleton />
        </div>
        <div className="rounded-lg overflow-hidden">
          <ProgressSidebarSkeleton />
        </div>
      </div>
      
      {/* Mobile: Stacked */}
      <div className="md:hidden space-y-4">
        <VideoPlayerSkeleton />
        <CodeEditorSkeleton />
      </div>
    </div>
  )
}
