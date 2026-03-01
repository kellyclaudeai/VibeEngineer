import { Breadcrumbs } from '@/components/navigation/Breadcrumbs'
import { EmptyState } from '@/components/ui/EmptyState'

export default function CommunityPage() {
  return (
    <>
      <Breadcrumbs />
      
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">Community</h1>
        <p className="text-gray-400">
          Connect with fellow learners and instructors
        </p>
      </div>

      {/* Placeholder: Will be implemented in future stories */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-8">
        <EmptyState
          icon="👥"
          title="Community coming soon"
          description="We're building an amazing community space where you can connect with other engineers, share projects, and get help."
        />
      </div>
    </>
  )
}
