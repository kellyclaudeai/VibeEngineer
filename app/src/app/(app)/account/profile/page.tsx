import { getUserProfile } from '@/lib/auth'
import { Breadcrumbs } from '@/components/navigation/Breadcrumbs'
import { ProfileCard } from '@/components/account/ProfileCard'
import { SubscriptionCard } from '@/components/account/SubscriptionCard'
import { AccountSettings } from '@/components/account/AccountSettings'
import { SecuritySettings } from '@/components/account/SecuritySettings'
import { redirect } from 'next/navigation'

export default async function ProfilePage() {
  const profile = await getUserProfile()

  if (!profile) {
    redirect('/login')
  }

  // Prepare subscription data
  const subscriptionData = {
    status: profile.subscription_status as 'active' | 'canceled' | 'past_due' | 'trialing' | 'unpaid' | null,
    plan: profile.subscription_plan as 'monthly' | 'annual' | null,
    currentPeriodEnd: profile.subscription_end_date,
  }

  // Prepare settings data (using defaults if not set)
  const settingsData = {
    emailNotifications: true, // Default to true (we'll add this field to DB later if needed)
    darkMode: false, // Default to false
  }

  return (
    <>
      <Breadcrumbs />
      
      <div className="max-w-4xl mx-auto">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Account Profile</h1>
          <p className="text-gray-400">
            Manage your personal information, subscription, and preferences
          </p>
        </div>

        {/* Profile Card */}
        <ProfileCard
          user={{
            id: profile.id,
            email: profile.email,
            full_name: profile.full_name,
            avatar_url: profile.avatar_url,
          }}
        />

        {/* Subscription Card */}
        <SubscriptionCard
          subscription={subscriptionData}
          role={profile.role}
        />

        {/* Account Settings */}
        <AccountSettings initialSettings={settingsData} />

        {/* Security Settings */}
        <SecuritySettings emailVerified={profile.email_verified} />
      </div>
    </>
  )
}
