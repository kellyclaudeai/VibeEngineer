'use client'

import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { useRouter } from 'next/navigation'
import { Lock, Check, X } from 'lucide-react'

interface PaywallModalProps {
  isOpen: boolean
  onClose: () => void
}

export function PaywallModal({ isOpen, onClose }: PaywallModalProps) {
  const router = useRouter()
  
  const handleUpgrade = () => {
    router.push('/pricing')
  }
  
  const handleViewFreeLesson = () => {
    router.push('/dashboard')
  }
  
  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg">
      <div className="relative">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-0 right-0 p-2 text-text-tertiary hover:text-text-primary transition-colors"
          aria-label="Close paywall modal"
        >
          <X className="w-5 h-5" />
        </button>
        
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-500/10 rounded-full mb-4">
            <Lock className="w-8 h-8 text-purple-500" />
          </div>
          <h2 className="text-3xl font-bold text-text-primary mb-2">
            Unlock All Lessons
          </h2>
          <p className="text-text-secondary text-lg">
            You've completed your free lesson. Upgrade to access 75+ lessons and continue learning.
          </p>
        </div>
        
        {/* Pricing Card */}
        <div className="bg-dark-lighter border border-neutral-800 rounded-lg p-6 mb-6">
          <div className="flex items-baseline gap-2 mb-6">
            <span className="text-5xl font-bold text-text-primary">$50</span>
            <span className="text-text-tertiary text-lg">/month</span>
          </div>
          
          {/* Benefits List */}
          <ul className="space-y-3 mb-6">
            <li className="flex items-start gap-3">
              <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
              <span className="text-text-secondary">
                <strong className="text-text-primary">Unlimited access</strong> to all lessons (Full-Stack + iOS)
              </span>
            </li>
            <li className="flex items-start gap-3">
              <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
              <span className="text-text-secondary">
                <strong className="text-text-primary">Interactive code editor</strong> with instant feedback
              </span>
            </li>
            <li className="flex items-start gap-3">
              <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
              <span className="text-text-secondary">
                <strong className="text-text-primary">Track your progress</strong> across all lessons
              </span>
            </li>
            <li className="flex items-start gap-3">
              <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
              <span className="text-text-secondary">
                <strong className="text-text-primary">New lessons added weekly</strong> to keep your skills fresh
              </span>
            </li>
            <li className="flex items-start gap-3">
              <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
              <span className="text-text-secondary">
                <strong className="text-text-primary">Cancel anytime</strong>, no questions asked
              </span>
            </li>
          </ul>
          
          {/* Social Proof */}
          <div className="bg-dark border border-neutral-700 rounded-lg p-4 text-center">
            <p className="text-text-tertiary text-sm">
              Join <strong className="text-purple-400">500+</strong> developers already learning with VibeEngineer
            </p>
          </div>
        </div>
        
        {/* Action Buttons */}
        <div className="flex flex-col gap-3">
          <Button
            onClick={handleUpgrade}
            size="large"
            className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold"
            aria-label="Upgrade to Premium"
          >
            Upgrade to Premium
          </Button>
          <Button
            onClick={handleViewFreeLesson}
            size="large"
            variant="secondary"
            className="w-full"
            aria-label="View free lesson"
          >
            View Free Lesson
          </Button>
        </div>
        
        {/* Trust Badge */}
        <p className="text-xs text-center text-text-tertiary mt-4">
          Secure payment powered by Stripe • Cancel anytime from your account settings
        </p>
      </div>
    </Modal>
  )
}
