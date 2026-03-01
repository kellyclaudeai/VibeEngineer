import { Breadcrumbs } from '@/components/navigation/Breadcrumbs'
import { NoLessonsEmptyState } from '@/components/ui/EmptyState'

export default function CurriculumPage() {
  return (
    <>
      <Breadcrumbs />
      
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">Curriculum</h1>
        <p className="text-gray-400">
          Explore our comprehensive learning tracks
        </p>
      </div>

      {/* Placeholder: Will be implemented in future stories */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-8">
        <NoLessonsEmptyState />
      </div>
    </>
  )
}
