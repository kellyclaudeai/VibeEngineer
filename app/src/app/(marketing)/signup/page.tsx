import { SignUpForm } from '@/components/auth/SignUpForm'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Sign Up - VibeEngineer',
  description: 'Create your VibeEngineer account and start your journey to becoming a professional software engineer.',
}

export default function SignupPage() {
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

        {/* Signup Card */}
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 shadow-2xl">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-white mb-2">
              Create Your Account
            </h2>
            <p className="text-gray-400 text-sm">
              Start your journey to becoming a professional software engineer
            </p>
          </div>

          <SignUpForm />
        </div>

        {/* Footer Links */}
        <div className="text-center mt-6 text-xs text-gray-500">
          By signing up, you agree to our{' '}
          <a href="/terms" className="text-purple-400 hover:text-purple-300 transition-colors">
            Terms of Service
          </a>{' '}
          and{' '}
          <a href="/privacy" className="text-purple-400 hover:text-purple-300 transition-colors">
            Privacy Policy
          </a>
        </div>
      </div>
    </div>
  )
}
