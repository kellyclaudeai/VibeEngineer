import { Skeleton, Card } from '@/components/ui'

export default function ModuleLoading() {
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
            <Skeleton className="h-5 w-40" />
          </div>
        </div>
      </div>
      
      {/* Header Skeleton */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="mb-12">
          <Skeleton className="h-5 w-48 mb-4" />
          <Skeleton className="h-14 w-2/3 mb-6" />
          <Skeleton className="h-6 w-3/4" />
          
          <div className="flex items-center gap-6 mt-8">
            <Skeleton className="h-12 w-32" />
            <Skeleton className="h-12 w-32" />
          </div>
        </div>
        
        {/* Progress Card Skeleton */}
        <Card className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-8 w-16" />
          </div>
          <Skeleton className="h-3 w-full rounded-full" />
          <Skeleton className="h-4 w-48 mt-2" />
        </Card>
        
        {/* Lessons List Skeleton */}
        <Skeleton className="h-10 w-32 mb-6" />
        
        <div className="space-y-3">
          {[...Array(6)].map((_, i) => (
            <Card key={i}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-6 flex-1">
                  <Skeleton className="w-12 h-12 rounded-lg" />
                  <div className="flex-1">
                    <Skeleton className="h-6 w-2/3 mb-2" />
                    <Skeleton className="h-4 w-full" />
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <Skeleton className="h-6 w-20 mb-1 rounded-full" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
        
        <div className="mt-12 pt-8 border-t border-neutral-800">
          <Skeleton className="h-12 w-48 rounded-lg" />
        </div>
      </div>
    </div>
  )
}
