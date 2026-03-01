import { ReactNode } from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'

interface PricingCardProps {
  title: string
  price: string
  period: string
  description?: string
  features: string[]
  onSubscribe: () => void
  loading?: boolean
  highlighted?: boolean
  badge?: string
}

export function PricingCard({
  title,
  price,
  period,
  description,
  features,
  onSubscribe,
  loading = false,
  highlighted = false,
  badge,
}: PricingCardProps) {
  return (
    <Card 
      className={`p-8 flex flex-col relative ${
        highlighted ? 'border-2 border-blue-500' : ''
      }`}
    >
      {/* Badge */}
      {badge && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2">
          <span className="bg-green-500 text-white px-4 py-1 rounded-full text-sm font-semibold">
            {badge}
          </span>
        </div>
      )}
      
      {/* Header */}
      <div className="mb-6">
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          {title}
        </h3>
        <div className="flex items-baseline gap-2">
          <span className="text-5xl font-bold text-gray-900 dark:text-white">
            {price}
          </span>
          <span className="text-gray-600 dark:text-gray-400">
            {period}
          </span>
        </div>
        {description && (
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
            {description}
          </p>
        )}
      </div>
      
      {/* Features */}
      <ul className="space-y-4 mb-8 flex-grow">
        {features.map((feature, index) => (
          <li key={index} className="flex items-start gap-3">
            <svg 
              className="w-6 h-6 text-green-500 flex-shrink-0 mt-0.5" 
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
            <span className="text-gray-700 dark:text-gray-300">
              {feature}
            </span>
          </li>
        ))}
      </ul>
      
      {/* CTA Button */}
      <Button
        onClick={onSubscribe}
        disabled={loading}
        variant={highlighted ? 'primary' : 'secondary'}
        className={`w-full py-3 text-lg ${
          highlighted ? 'bg-blue-600 hover:bg-blue-700' : ''
        }`}
      >
        {loading ? 'Loading...' : `Subscribe ${title}`}
      </Button>
    </Card>
  )
}
