import Link from 'next/link'

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <main className="max-w-4xl mx-auto px-6 text-center">
        <h1 className="text-6xl font-bold text-gray-900 mb-6">
          Welcome to <span className="text-indigo-600">VibeEngineer</span>
        </h1>
        
        <p className="text-xl text-gray-700 mb-8 max-w-2xl mx-auto">
          Master Full-Stack and iOS Development through hands-on learning. 
          Build real projects, solve challenges, and become a professional engineer.
        </p>
        
        <div className="flex gap-4 justify-center">
          <Link 
            href="/dashboard" 
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
          >
            Get Started
          </Link>
          <Link 
            href="/about" 
            className="bg-white hover:bg-gray-50 text-indigo-600 px-8 py-3 rounded-lg font-semibold border-2 border-indigo-600 transition-colors"
          >
            Learn More
          </Link>
        </div>
        
        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-2xl font-bold text-gray-900 mb-3">Full-Stack Track</h3>
            <p className="text-gray-600">
              Master modern web development with React, Next.js, Node.js, and system design.
              40 comprehensive lessons from foundations to production.
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-2xl font-bold text-gray-900 mb-3">iOS Track</h3>
            <p className="text-gray-600">
              Build professional iOS apps with Swift and SwiftUI. 
              35 lessons covering iOS fundamentals to App Store deployment.
            </p>
          </div>
        </div>
        
        <div className="mt-12 text-sm text-gray-500">
          <p>Environment: {process.env.NODE_ENV}</p>
          <p className="mt-1">
            Supabase: {process.env.NEXT_PUBLIC_SUPABASE_URL ? '✅ Configured' : '❌ Not configured'}
          </p>
        </div>
      </main>
    </div>
  )
}
