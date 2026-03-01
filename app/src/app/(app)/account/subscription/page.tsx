import { getUserProfile } from '@/lib/auth'
import { Breadcrumbs } from '@/components/navigation/Breadcrumbs'

export default async function SubscriptionPage() {
  const profile = await getUserProfile()

  if (!profile) return null

  return (
    <>
      <Breadcrumbs />
      
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">Subscription</h1>
        <p className="text-gray-400">
          Manage your subscription and billing
        </p>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-xl p-6">
        <div className="mb-6">
          <label className="block text-sm font-semibold text-gray-400 mb-1">Current Status</label>
          <p className="text-xl font-bold text-white capitalize">
            {profile.subscription_status || 'Free'}
          </p>
        </div>

        <div className="border-t border-white/10 pt-6">
          <p className="text-sm text-gray-500">
            Subscription management and billing will be available in a future update.
          </p>
        </div>
      </div>
    </>
  )
}
