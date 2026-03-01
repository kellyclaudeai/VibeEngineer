import { Breadcrumbs } from '@/components/navigation/Breadcrumbs'

export default function HelpPage() {
  return (
    <>
      <Breadcrumbs />
      
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">Help & Support</h1>
        <p className="text-gray-400">
          Get help with your learning journey
        </p>
      </div>

      <div className="grid gap-6">
        <div className="bg-white/5 border border-white/10 rounded-xl p-6">
          <h3 className="text-xl font-bold text-white mb-2">📚 Documentation</h3>
          <p className="text-gray-400 mb-4">
            Browse our comprehensive guides and tutorials
          </p>
          <p className="text-sm text-gray-500">Coming soon</p>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-xl p-6">
          <h3 className="text-xl font-bold text-white mb-2">💬 Community Forum</h3>
          <p className="text-gray-400 mb-4">
            Ask questions and get help from other learners
          </p>
          <p className="text-sm text-gray-500">Coming soon</p>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-xl p-6">
          <h3 className="text-xl font-bold text-white mb-2">✉️ Contact Support</h3>
          <p className="text-gray-400 mb-4">
            Reach out to our support team for assistance
          </p>
          <p className="text-sm text-gray-500">support@vibeengineer.com</p>
        </div>
      </div>
    </>
  )
}
