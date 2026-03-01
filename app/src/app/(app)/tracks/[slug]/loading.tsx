import { Skeleton } from '@/components/ui'

export default function TrackLoading() {
  return (
    <div className="min-h-screen bg-dark">
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Breadcrumbs Skeleton */}
        <div className="border-b border-neutral-800 bg-dark-lighter -mx-6 px-6 mb-8">
          <div className="flex items-center gap-2 py-4">
            <Skeleton className="h-4 w-12" />
            <span className="text-text-tertiary">›</span>
            <Skeleton className="h-4 w-16" />
            <span className="text-text-tertiary">›</span>
            <Skeleton className="h-4 w-24" />
          </div>
        </div>

        {/* Header Skeleton */}
        <div className="mb-12">
          <Skeleton className="h-16 w-16 mb-6 rounded" />
          <Skeleton className="h-14 w-2/3 mb-6" />
          <Skeleton className="h-6 w-3/4 mb-8" />

          {/* Stats */}
          <div className="flex items-center gap-8 mb-8">
            <Skeleton className="h-12 w-28" />
            <Skeleton className="h-12 w-24" />
            <Skeleton className="h-12 w-28" />
          </div>

          {/* Learning Outcomes */}
          <div className="bg-neutral-900/50 border border-neutral-800 rounded-lg p-6 mb-8">
            <Skeleton className="h-7 w-48 mb-4" />
            <div className="grid md:grid-cols-2 gap-3">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-5 w-full" />
              ))}
            </div>
          </div>
        </div>

        {/* Search & Filter Skeleton */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <Skeleton className="flex-1 h-11 rounded-lg" />
          <Skeleton className="sm:w-48 h-11 rounded-lg" />
        </div>

        {/* Curriculum Header */}
        <div className="mb-6">
          <Skeleton className="h-9 w-32 mb-2" />
          <Skeleton className="h-5 w-48" />
        </div>

        {/* Module Accordion Skeleton */}
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="border border-neutral-800 rounded-lg overflow-hidden bg-neutral-900/50"
            >
              {/* Module Header */}
              <div className="p-6">
                <div className="flex items-center gap-3 mb-2">
                  <Skeleton className="h-5 w-20" />
                  <Skeleton className="h-5 w-32" />
                </div>
                <Skeleton className="h-8 w-2/3 mb-2" />
                <Skeleton className="h-5 w-full mb-4" />

                {/* Progress Bar */}
                <div className="flex items-center gap-3">
                  <Skeleton className="flex-1 h-2 rounded-full" />
                  <Skeleton className="h-5 w-24" />
                </div>
              </div>

              {/* Lesson Cards (only show for first module to simulate open accordion) */}
              {i === 0 && (
                <div className="px-6 pb-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-4">
                    {[...Array(6)].map((_, j) => (
                      <div
                        key={j}
                        className="p-5 rounded-lg border border-neutral-800 bg-neutral-900/50"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <Skeleton className="h-4 w-6" />
                            <Skeleton className="h-5 w-5 rounded-full" />
                          </div>
                          <Skeleton className="h-5 w-20 rounded" />
                        </div>
                        <Skeleton className="h-6 w-full mb-2" />
                        <Skeleton className="h-4 w-full mb-1" />
                        <Skeleton className="h-4 w-3/4 mb-3" />
                        <div className="flex items-center gap-4">
                          <Skeleton className="h-4 w-16" />
                          <Skeleton className="h-4 w-16" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
