import { Card, Button } from '@/components/ui'
import Link from 'next/link'

export default function ModuleNotFound() {
  return (
    <div className="min-h-screen bg-dark flex items-center justify-center px-6">
      <Card className="max-w-2xl w-full text-center">
        <div className="mb-6">
          <div className="text-6xl font-bold text-purple-400 mb-4">
            404
          </div>
          <h1 className="text-2xl font-bold text-text-primary mb-2">
            Module Not Found
          </h1>
          <p className="text-text-secondary">
            This module doesn't exist. You can browse the curriculum to find available modules.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/curriculum">
            <Button variant="primary">
              View Curriculum
            </Button>
          </Link>
          <Link href="/dashboard">
            <Button variant="secondary">
              Go to Dashboard
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  )
}
