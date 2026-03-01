'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export function ResetPasswordForm() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  async function handleResetRequest(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSuccess(false)
    setLoading(true)

    try {
      const supabase = createClient()
      
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/reset-password/update`,
      })

      if (resetError) {
        setError(resetError.message)
        return
      }

      setSuccess(true)
    } catch (err) {
      setError('An unexpected error occurred. Please try again.')
      console.error('Password reset error:', err)
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="w-full max-w-md mx-auto">
        <div className="bg-green-500/10 border border-green-500/50 rounded-lg p-6 text-center">
          <div className="text-4xl mb-4">✓</div>
          <h3 className="text-xl font-bold text-green-400 mb-2">Check Your Email</h3>
          <p className="text-gray-300 text-sm">
            We've sent password reset instructions to <strong>{email}</strong>
          </p>
          <p className="text-gray-400 text-sm mt-4">
            Didn't receive the email? Check your spam folder or{' '}
            <button
              onClick={() => setSuccess(false)}
              className="text-purple-400 hover:text-purple-300 font-semibold"
            >
              try again
            </button>
          </p>
          <div className="mt-6">
            <a
              href="/login"
              className="inline-block text-purple-400 hover:text-purple-300 font-semibold transition-colors"
            >
              ← Back to login
            </a>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-md mx-auto">
      <form onSubmit={handleResetRequest} className="space-y-6">
        <div className="text-center mb-6">
          <p className="text-gray-300 text-sm">
            Enter your email address and we'll send you instructions to reset your password.
          </p>
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-semibold text-gray-200 mb-2">
            Email Address
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={loading}
            autoComplete="email"
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-gray-100 text-sm
                     focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20
                     disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            placeholder="you@example.com"
          />
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-4" role="alert">
            <p className="text-red-400 text-sm">⚠️ {error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-purple-400 to-purple-600 text-white font-semibold
                   py-3 px-6 rounded-lg transition-all duration-200
                   hover:-translate-y-0.5 hover:shadow-xl hover:shadow-purple-500/30
                   active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed
                   disabled:transform-none disabled:shadow-none"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Sending reset email...
            </span>
          ) : (
            'Send Reset Instructions'
          )}
        </button>

        <p className="text-center text-sm text-gray-400">
          Remember your password?{' '}
          <a href="/login" className="text-purple-400 hover:text-purple-300 font-semibold transition-colors">
            Log in
          </a>
        </p>
      </form>
    </div>
  )
}
