import { Skeleton, Card } from '@/components/ui'

export default function LessonLoading() {
  return (
    <div className="min-h-screen bg-dark">
      {/* Breadcrumbs Skeleton */}
      <div className="border-b border-neutral-800 bg-dark-lighter">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center gap-2">
            <Skeleton className="h-5 w-16" />
            <span className="text-text-tertiary">›</span>
            <Skeleton className="h-5 w-32" />
            <span className="text-text-tertiary">›</span>
            <Skeleton className="h-5 w-24" />
            <span className="text-text-tertiary">›</span>
            <Skeleton className="h-5 w-40" />
          </div>
        </div>
      </div>
      
      {/* Content Skeleton */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Skeleton className="h-6 w-24 rounded-full" />
            <Skeleton className="h-5 w-16" />
          </div>
          <Skeleton className="h-12 w-3/4 mb-4" />
          <Skeleton className="h-6 w-full" />
        </div>
        
        {/* Learning Objectives Skeleton */}
        <Card className="mb-8">
          <Skeleton className="h-6 w-48 mb-4" />
          <div className="space-y-3">
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-5/6" />
            <Skeleton className="h-5 w-4/5" />
          </div>
        </Card>
        
        {/* Video Skeleton */}
        <Card className="mb-8">
          <Skeleton className="aspect-video rounded-lg" />
        </Card>
        
        {/* Content Skeleton */}
        <Card className="mb-8">
          <div className="space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
          </div>
        </Card>
        
        {/* Navigation Skeleton */}
        <div className="flex justify-between items-center pt-8 border-t border-neutral-800">
          <Skeleton className="h-12 w-48 rounded-lg" />
          <Skeleton className="h-12 w-48 rounded-lg" />
        </div>
      </div>
    </div>
  )
}
