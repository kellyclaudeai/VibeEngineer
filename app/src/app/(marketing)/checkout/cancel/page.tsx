'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'

export default function CheckoutCancelPage() {
  const router = useRouter()
  
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center py-16 px-4">
      <Card className="max-w-2xl w-full p-8 md:p-12 text-center">
        {/* Cancel Icon */}
        <div className="mb-8">
          <div className="w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto">
            <svg 
              className="w-12 h-12 text-gray-400 dark:text-gray-500" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M6 18L18 6M6 6l12 12" 
              />
            </svg>
          </div>
        </div>
        
        {/* Cancel Message */}
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
          Checkout Canceled
        </h1>
        
        <p className="text-lg text-gray-600 dark:text-gray-400 mb-6">
          No worries! Your payment was canceled and no charges were made.
        </p>
        
        {/* Reassurance */}
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6 mb-8">
          <p className="text-sm text-blue-900 dark:text-blue-300">
            <strong>Still want to learn?</strong>
          </p>
          <p className="text-sm text-blue-800 dark:text-blue-400 mt-2">
            You can still access the free lesson and explore the curriculum. 
            Subscribe anytime when you're ready to unlock all premium content.
          </p>
        </div>
        
        {/* What You're Missing */}
        <div className="text-left mb-8 bg-gray-50 dark:bg-gray-800/50 rounded-lg p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
            With a subscription, you get:
          </h3>
          <ul className="space-y-3 text-sm text-gray-700 dark:text-gray-300">
            <li className="flex items-start gap-3">
              <svg className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>75+ lessons covering Full-Stack and iOS development</span>
            </li>
            <li className="flex items-start gap-3">
              <svg className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>Interactive code exercises with instant feedback</span>
            </li>
            <li className="flex items-start gap-3">
              <svg className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>System design modules and real-world projects</span>
            </li>
            <li className="flex items-start gap-3">
              <svg className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>Completion certificates for your portfolio</span>
            </li>
          </ul>
        </div>
        
        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button 
            onClick={() => router.push('/pricing')}
            variant="primary"
            size="large"
            className="bg-blue-600 hover:bg-blue-700"
          >
            Try Again
          </Button>
          <Button 
            onClick={() => router.push('/dashboard')}
            variant="secondary"
            size="large"
          >
            Continue Browsing
          </Button>
        </div>
        
        {/* Support */}
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-8">
          Questions? <a href="mailto:support@vibeengineer.com" className="text-blue-600 dark:text-blue-400 hover:underline">Contact support</a>
        </p>
      </Card>
    </div>
  )
}
