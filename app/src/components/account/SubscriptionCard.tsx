'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { toast } from 'sonner'

interface SubscriptionCardProps {
  subscription: {
    status: 'active' | 'canceled' | 'past_due' | 'trialing' | 'unpaid' | null
    plan: 'monthly' | 'annual' | null
    currentPeriodEnd: string | null
  }
  role: string
}

export function SubscriptionCard({ subscription, role }: SubscriptionCardProps) {
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const isActive = subscription.status === 'active' || role === 'premium' || role === 'admin'
  const isFree = !isActive || role === 'free'

  // Handle return from Stripe portal
  useEffect(() => {
    // Check if user just returned from portal (we can add a query param or check referrer)
    // For now, we'll just refresh the page data when component mounts after portal visit
    // The webhook will have already updated the database
    
    // Optionally show a success message if there's a success param
    const portalSuccess = searchParams.get('portal_success')
    if (portalSuccess === 'true') {
      toast.success('Subscription updated successfully')
      // Clean up the URL
      router.replace('/account/profile')
    }
  }, [searchParams, router])

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A'
    
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  const getPlanDetails = () => {
    if (subscription.plan === 'monthly') {
      return { name: 'Premium Monthly', price: '$50/month' }
    }
    if (subscription.plan === 'annual') {
      return { name: 'Premium Annual', price: '$250/year' }
    }
    return { name: 'Free Plan', price: '$0' }
  }

  const planDetails = getPlanDetails()

  const handleManageSubscription = async () => {
    setIsLoading(true)
    
    try {
      const response = await fetch('/api/billing/portal', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })
      
      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to open customer portal')
      }
      
      // Redirect to Stripe Customer Portal
      if (data.url) {
        window.location.href = data.url
      } else {
        throw new Error('No portal URL received')
      }
      
    } catch (error: any) {
      console.error('Customer portal error:', error)
      toast.error(error.message || 'Failed to open subscription portal. Please try again.')
      setIsLoading(false)
    }
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-6 mb-6">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">Subscription</h2>
          <p className="text-gray-400">
            {isActive
              ? 'You have full access to all lessons and features'
              : 'You have access to 1 free lesson'}
          </p>
        </div>
        
        <Badge variant={isActive ? 'success' : 'secondary'} size="lg">
          {isActive ? 'Premium' : 'Free'}
        </Badge>
      </div>

      {/* Subscription Details */}
      <div className="space-y-3 mb-6">
        <div className="flex justify-between items-center py-2 border-b border-white/5">
          <span className="text-gray-400">Plan</span>
          <span className="text-white font-semibold">{planDetails.name}</span>
        </div>
        
        <div className="flex justify-between items-center py-2 border-b border-white/5">
          <span className="text-gray-400">Price</span>
          <span className="text-white font-semibold">{planDetails.price}</span>
        </div>

        {isActive && subscription.currentPeriodEnd && (
          <div className="flex justify-between items-center py-2 border-b border-white/5">
            <span className="text-gray-400">Next Billing Date</span>
            <span className="text-white font-semibold">
              {formatDate(subscription.currentPeriodEnd)}
            </span>
          </div>
        )}

        {isActive && subscription.status && (
          <div className="flex justify-between items-center py-2">
            <span className="text-gray-400">Status</span>
            <span className="text-white font-semibold capitalize">
              {subscription.status}
            </span>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        {isActive ? (
          <Button
            variant="secondary"
            size="small"
            onClick={handleManageSubscription}
            disabled={isLoading}
            aria-label="Manage your subscription"
          >
            {isLoading ? 'Loading...' : 'Manage Subscription'}
          </Button>
        ) : (
          <Link href="/account/subscription">
            <Button variant="primary" size="small">
              Upgrade to Premium
            </Button>
          </Link>
        )}
      </div>
    </div>
  )
}
