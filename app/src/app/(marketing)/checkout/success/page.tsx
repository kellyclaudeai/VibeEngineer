'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'

function SuccessPageContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const sessionId = searchParams.get('session_id')
  const [countdown, setCountdown] = useState(10)
  
  useEffect(() => {
    // Auto-redirect to dashboard after 10 seconds
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          router.push('/dashboard')
          return 0
        }
        return prev - 1
      })
    }, 1000)
    
    return () => clearInterval(timer)
  }, [router])
  
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center py-16 px-4">
      <Card className="max-w-2xl w-full p-8 md:p-12 text-center">
        {/* Success Icon */}
        <div className="mb-8">
          <div className="w-24 h-24 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto">
            <svg 
              className="w-12 h-12 text-green-600 dark:text-green-400" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M5 13l4 4L19 7" 
              />
            </svg>
          </div>
        </div>
        
        {/* Success Message */}
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
          🎉 Welcome to VibeEngineer Premium!
        </h1>
        
        <p className="text-lg text-gray-600 dark:text-gray-400 mb-6">
          Your payment was successful. You now have unlimited access to all premium lessons.
        </p>
        
        {/* Activation Notice */}
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6 mb-8">
          <p className="text-sm text-blue-900 dark:text-blue-300">
            <strong>⏱️ Subscription Activating...</strong>
          </p>
          <p className="text-sm text-blue-800 dark:text-blue-400 mt-2">
            Your subscription will be fully activated within the next minute. 
            If you don't see premium access immediately, please refresh the page.
          </p>
        </div>
        
        {/* Session ID (for debugging) */}
        {sessionId && process.env.NODE_ENV === 'development' && (
          <div className="mb-6 p-4 bg-gray-100 dark:bg-gray-800 rounded text-left">
            <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">
              Session ID: {sessionId}
            </p>
          </div>
        )}
        
        {/* What's Next */}
        <div className="text-left mb-8 bg-gray-50 dark:bg-gray-800/50 rounded-lg p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
            What's next?
          </h3>
          <ul className="space-y-3 text-sm text-gray-700 dark:text-gray-300">
            <li className="flex items-start gap-3">
              <span className="text-blue-600 dark:text-blue-400 font-bold">1.</span>
              <span>Explore all 75+ lessons across Full-Stack and iOS tracks</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-blue-600 dark:text-blue-400 font-bold">2.</span>
              <span>Build real-world projects with interactive code exercises</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-blue-600 dark:text-blue-400 font-bold">3.</span>
              <span>Earn completion certificates as you progress</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-blue-600 dark:text-blue-400 font-bold">4.</span>
              <span>Join the community forum to ask questions and share progress</span>
            </li>
          </ul>
        </div>
        
        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button 
            onClick={() => router.push('/dashboard')}
            variant="primary"
            size="large"
            className="bg-blue-600 hover:bg-blue-700"
          >
            Go to Dashboard
          </Button>
          <Button 
            onClick={() => router.push('/curriculum')}
            variant="secondary"
            size="large"
          >
            Browse Lessons
          </Button>
        </div>
        
        {/* Auto-redirect notice */}
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-6">
          Redirecting to dashboard in {countdown} seconds...
        </p>
      </Card>
    </div>
  )
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    }>
      <SuccessPageContent />
    </Suspense>
  )
}
