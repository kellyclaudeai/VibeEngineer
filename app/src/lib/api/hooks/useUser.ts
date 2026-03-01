/**
 * User Query Hooks
 * 
 * React Query hooks for fetching user profile and subscription data.
 */

import { useQuery } from '@tanstack/react-query'
import { get } from '../client'

export interface UserProfile {
  id: string
  email: string
  fullName?: string
  username?: string
  avatarUrl?: string
  role: 'free' | 'premium' | 'admin' | 'instructor'
  subscriptionStatus?: 'active' | 'canceled' | 'past_due' | 'trialing' | 'unpaid'
  subscriptionPlan?: 'monthly' | 'annual'
  subscriptionEndDate?: string
  preferredTrack?: 'full-stack' | 'ios'
  createdAt: string
}

export interface UserSubscription {
  status: 'active' | 'canceled' | 'past_due' | null
  plan: 'monthly' | 'annual' | null
  amount?: number
  currency?: string
  currentPeriodStart?: string
  currentPeriodEnd?: string
  cancelAt?: string
  paymentMethod?: {
    brand: string
    last4: string
    expiryMonth: number
    expiryYear: number
  }
}

/**
 * Fetch current user profile
 */
export function useUser() {
  return useQuery({
    queryKey: ['user'],
    queryFn: () => get<UserProfile>('/api/user/profile'),
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 1, // Only retry once for auth failures
  })
}

/**
 * Fetch user's current subscription details
 */
export function useSubscription() {
  return useQuery({
    queryKey: ['subscription'],
    queryFn: () => get<UserSubscription>('/api/user/subscription'),
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}
