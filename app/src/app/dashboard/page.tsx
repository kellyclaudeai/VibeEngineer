import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

export default async function DashboardPage() {
  const supabase = await createClient()
  
  // Test Supabase connection
  const { data: { user }, error } = await supabase.auth.getUser()
  
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        </div>
      </header>
      
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Welcome to VibeEngineer</h2>
          
          <div className="space-y-2">
            <p className="text-gray-600">
              Authentication Status: {user ? '✅ Authenticated' : '❌ Not authenticated'}
            </p>
            {user && (
              <p className="text-gray-600">
                User Email: {user.email}
              </p>
            )}
            {error && (
              <p className="text-red-600">
                Error: {error.message}
              </p>
            )}
          </div>
          
          {!user && (
            <div className="mt-4">
              <p className="text-gray-600 mb-2">
                You need to sign up or log in to access your learning dashboard.
              </p>
              <Link 
                href="/login" 
                className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-semibold transition-colors"
              >
                Sign In
              </Link>
            </div>
          )}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-2">Full-Stack Track</h3>
            <p className="text-gray-600 mb-4">
              0 / 40 lessons completed
            </p>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-indigo-600 h-2 rounded-full" style={{ width: '0%' }}></div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-2">iOS Track</h3>
            <p className="text-gray-600 mb-4">
              0 / 35 lessons completed
            </p>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-indigo-600 h-2 rounded-full" style={{ width: '0%' }}></div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
