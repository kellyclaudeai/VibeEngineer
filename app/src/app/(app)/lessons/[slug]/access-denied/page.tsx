import { Metadata } from 'next'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Lock, ArrowLeft, Check } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Premium Content | VibeEngineer',
  description: 'This lesson requires a Premium subscription',
}

export default function AccessDeniedPage() {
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
          This lesson is available to Premium members only. Subscribe to unlock this lesson and 75+ more.
        </p>
        
        {/* Features List */}
        <div className="bg-dark-lighter border border-neutral-800 rounded-lg p-8 mb-8 text-left">
          <h2 className="text-2xl font-bold text-text-primary mb-6 text-center">
            What's Included in Premium
          </h2>
          <ul className="space-y-4">
            <li className="flex items-start gap-3">
              <Check className="w-6 h-6 text-green-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-text-primary font-semibold">Unlimited Access to All Lessons</p>
                <p className="text-text-tertiary text-sm">
                  Full-Stack Development & iOS Development tracks
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Check className="w-6 h-6 text-green-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-text-primary font-semibold">Interactive Code Editor</p>
                <p className="text-text-tertiary text-sm">
                  Practice coding with real-time feedback and debugging tools
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Check className="w-6 h-6 text-green-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-text-primary font-semibold">Progress Tracking</p>
                <p className="text-text-tertiary text-sm">
                  Monitor your learning journey and see how far you've come
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Check className="w-6 h-6 text-green-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-text-primary font-semibold">Weekly New Content</p>
                <p className="text-text-tertiary text-sm">
                  Fresh lessons and exercises added regularly
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Check className="w-6 h-6 text-green-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-text-primary font-semibold">Certificate of Completion</p>
                <p className="text-text-tertiary text-sm">
                  Showcase your skills with a professional certificate
                </p>
              </div>
            </li>
          </ul>
        </div>
        
        {/* Pricing Info */}
        <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-6 mb-8">
          <div className="flex items-baseline justify-center gap-2 mb-2">
            <span className="text-4xl font-bold text-text-primary">$50</span>
            <span className="text-text-tertiary text-lg">/month</span>
          </div>
          <p className="text-text-secondary text-sm">
            Cancel anytime • No hidden fees • Secure payment via Stripe
          </p>
        </div>
        
        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-6">
          <Link href="/pricing">
            <Button
              size="large"
              className="w-full sm:w-auto bg-purple-600 hover:bg-purple-700 text-white font-semibold px-8"
            >
              Upgrade to Premium
            </Button>
          </Link>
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
        
        {/* Social Proof */}
        <p className="text-sm text-text-tertiary">
          Join <strong className="text-purple-400">500+</strong> developers already learning with VibeEngineer
        </p>
      </div>
    </div>
  )
}
