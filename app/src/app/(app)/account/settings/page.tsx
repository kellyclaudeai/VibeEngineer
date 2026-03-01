import { Breadcrumbs } from '@/components/navigation/Breadcrumbs'

export default function SettingsPage() {
  return (
    <>
      <Breadcrumbs />
      
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">Account Settings</h1>
        <p className="text-gray-400">
          Manage your account preferences
        </p>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-xl p-8 text-center">
        <div className="text-4xl mb-4">⚙️</div>
        <h3 className="text-xl font-bold text-white mb-2">Settings Coming Soon</h3>
        <p className="text-gray-400">
          Account settings and preferences will be available in a future update.
        </p>
      </div>
    </>
  )
}
