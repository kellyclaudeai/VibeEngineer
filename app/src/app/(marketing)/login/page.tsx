import { LoginForm } from '@/components/auth/LoginForm'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Log In - VibeEngineer',
  description: 'Log in to your VibeEngineer account to continue your learning journey.',
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a0a14] to-[#16213e] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <a href="/" className="inline-block">
            <h1 className="text-3xl font-extrabold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
              VibeEngineer
            </h1>
          </a>
        </div>

        {/* Login Card */}
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 shadow-2xl">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-white mb-2">
              Welcome Back
            </h2>
            <p className="text-gray-400 text-sm">
              Log in to continue your learning journey
            </p>
          </div>

          <LoginForm />
        </div>

        {/* Help Text */}
        <div className="text-center mt-6 text-xs text-gray-500">
          Having trouble logging in?{' '}
          <a href="/support" className="text-purple-400 hover:text-purple-300 transition-colors">
            Contact support
          </a>
        </div>
      </div>
    </div>
  )
}
