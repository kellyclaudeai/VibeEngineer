'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { toast } from '@/lib/toast/toastManager'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

interface SecuritySettingsProps {
  emailVerified: boolean
}

export function SecuritySettings({ emailVerified }: SecuritySettingsProps) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showPasswordForm, setShowPasswordForm] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const validatePassword = () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error('All password fields are required')
      return false
    }

    if (newPassword.length < 8) {
      toast.error('New password must be at least 8 characters')
      return false
    }

    if (newPassword === currentPassword) {
      toast.error('New password must be different from current password')
      return false
    }

    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match')
      return false
    }

    return true
  }

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validatePassword()) {
      return
    }

    setIsLoading(true)

    try {
      // Supabase requires re-authentication before password change
      // First, get the current user's email
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user?.email) {
        throw new Error('User not found')
      }

      // Sign in with current password to verify it
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword,
      })

      if (signInError) {
        toast.error('Current password is incorrect')
        return
      }

      // Update to new password
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      })

      if (updateError) {
        throw updateError
      }

      toast.success('Password changed successfully')
      
      // Reset form
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setShowPasswordForm(false)
    } catch (error) {
      console.error('Password change error:', error)
      toast.error('Failed to change password')
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut()
      
      if (error) {
        toast.error('Failed to logout')
        return
      }

      toast.success('Logged out successfully')
      router.push('/')
      router.refresh()
    } catch (error) {
      console.error('Logout error:', error)
      toast.error('Failed to logout')
    }
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-6">
      <h2 className="text-2xl font-bold text-white mb-4">Security</h2>
      <p className="text-gray-400 mb-6">
        Manage your account security and authentication
      </p>

      <div className="space-y-6">
        {/* Email Verification Status */}
        <div className="py-4 border-b border-white/5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white mb-1">Email Verification</h3>
              <p className="text-xs text-gray-400">
                {emailVerified
                  ? 'Your email address has been verified'
                  : 'Please verify your email address'}
              </p>
            </div>
            <Badge variant={emailVerified ? 'success' : 'warning'}>
              {emailVerified ? 'Verified' : 'Unverified'}
            </Badge>
          </div>
        </div>

        {/* Password Change */}
        <div className="py-4 border-b border-white/5">
          <h3 className="text-sm font-semibold text-white mb-1">Password</h3>
          <p className="text-xs text-gray-400 mb-4">
            Change your password to keep your account secure
          </p>

          {!showPasswordForm ? (
            <Button
              variant="secondary"
              size="small"
              onClick={() => setShowPasswordForm(true)}
            >
              Change Password
            </Button>
          ) : (
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <Input
                type="password"
                label="Current Password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                isRequired
              />
              
              <Input
                type="password"
                label="New Password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password (min 8 characters)"
                helperText="Must be at least 8 characters"
                isRequired
              />
              
              <Input
                type="password"
                label="Confirm New Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                isRequired
              />

              <div className="flex gap-3 pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="small"
                  isLoading={isLoading}
                  disabled={isLoading}
                >
                  Update Password
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="small"
                  onClick={() => {
                    setShowPasswordForm(false)
                    setCurrentPassword('')
                    setNewPassword('')
                    setConfirmPassword('')
                  }}
                  disabled={isLoading}
                >
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </div>

        {/* Two-Factor Authentication (Future P1) */}
        <div className="py-4 border-b border-white/5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white mb-1">
                Two-Factor Authentication
              </h3>
              <p className="text-xs text-gray-400">
                Add an extra layer of security to your account
              </p>
            </div>
            <Badge variant="secondary">Coming Soon</Badge>
          </div>
        </div>

        {/* Logout */}
        <div className="pt-4">
          <h3 className="text-sm font-semibold text-white mb-1">Logout</h3>
          <p className="text-xs text-gray-400 mb-4">
            Sign out from your account on this device
          </p>
          <Button
            variant="danger"
            size="small"
            onClick={handleLogout}
          >
            Logout
          </Button>
        </div>
      </div>
    </div>
  )
}
