'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Lock, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

interface PaywallGateProps {
  lessonTitle: string
  completedLessons?: number
}

export function PaywallGate({ lessonTitle, completedLessons = 1 }: PaywallGateProps) {
  const router = useRouter()
  
  return (
    <div className="min-h-screen bg-dark flex items-center justify-center px-4">
      <div className="max-w-2xl w-full text-center">
        {/* Lock Icon */}
        <div className="inline-flex items-center justify-center w-20 h-20 bg-purple-500/10 rounded-full mb-6">
          <Lock className="w-10 h-10 text-purple-500" />
        </div>
        
        {/* Heading */}
        <h1 className="text-4xl font-bold text-text-primary mb-4">
          Premium Content
        </h1>
        
        {/* Message */}
        <p className="text-xl text-text-secondary mb-8">
          You've completed your free lesson! Subscribe to VibeEngineer Premium to unlock{' '}
          <strong className="text-purple-400">{lessonTitle}</strong> and 75+ other lessons.
        </p>
        
        {/* Stats */}
        <div className="bg-dark-lighter border border-neutral-800 rounded-lg p-6 mb-8 inline-block">
          <p className="text-text-tertiary mb-2">Your Progress</p>
          <p className="text-3xl font-bold text-text-primary">
            {completedLessons} <span className="text-lg text-text-tertiary">/ 1 Free Lesson</span>
          </p>
        </div>
        
        {/* Features Preview */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <div className="bg-dark-lighter border border-neutral-800 rounded-lg p-4">
            <div className="text-3xl mb-2">📚</div>
            <p className="text-text-primary font-semibold mb-1">75+ Lessons</p>
            <p className="text-text-tertiary text-sm">Full-Stack & iOS Development</p>
          </div>
          <div className="bg-dark-lighter border border-neutral-800 rounded-lg p-4">
            <div className="text-3xl mb-2">💻</div>
            <p className="text-text-primary font-semibold mb-1">Interactive Code</p>
            <p className="text-text-tertiary text-sm">Real-time feedback & debugging</p>
          </div>
          <div className="bg-dark-lighter border border-neutral-800 rounded-lg p-4">
            <div className="text-3xl mb-2">📈</div>
            <p className="text-text-primary font-semibold mb-1">Track Progress</p>
            <p className="text-text-tertiary text-sm">Monitor your learning journey</p>
          </div>
        </div>
        
        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-6">
          <Button
            onClick={() => router.push('/pricing')}
            size="large"
            className="bg-purple-600 hover:bg-purple-700 text-white font-semibold px-8"
          >
            Upgrade Now - $50/month
          </Button>
          <Link href="/dashboard">
            <Button
              size="large"
              variant="secondary"
              className="w-full sm:w-auto"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
        
        {/* Trust Message */}
        <p className="text-sm text-text-tertiary">
          Cancel anytime • Secure payment via Stripe • Join 500+ developers
        </p>
      </div>
    </div>
  )
}
