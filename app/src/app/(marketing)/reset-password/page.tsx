import { ResetPasswordForm } from '@/components/auth/ResetPasswordForm'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Reset Password - VibeEngineer',
  description: 'Reset your VibeEngineer account password.',
}

export default function ResetPasswordPage() {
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

        {/* Reset Password Card */}
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 shadow-2xl">
          <div className="text-center mb-8">
            <div className="text-4xl mb-4">🔑</div>
            <h2 className="text-2xl font-bold text-white mb-2">
              Reset Your Password
            </h2>
          </div>

          <ResetPasswordForm />
        </div>
      </div>
    </div>
  )
}
