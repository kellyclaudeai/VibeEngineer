'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Avatar } from '@/components/ui/Avatar'
import { toast } from '@/lib/toast/toastManager'

interface ProfileCardProps {
  user: {
    id: string
    email: string
    full_name: string | null
    avatar_url: string | null
  }
}

export function ProfileCard({ user }: ProfileCardProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [fullName, setFullName] = useState(user.full_name || '')
  const [isLoading, setIsLoading] = useState(false)

  const handleSave = async () => {
    if (!fullName.trim()) {
      toast.error('Name cannot be empty')
      return
    }

    if (fullName.length < 2) {
      toast.error('Name must be at least 2 characters')
      return
    }

    setIsLoading(true)

    try {
      const response = await fetch('/api/account/profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          full_name: fullName,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to update profile')
      }

      toast.success('Profile updated successfully')
      setIsEditing(false)
      
      // Refresh the page to show updated data
      window.location.reload()
    } catch (error) {
      console.error('Profile update error:', error)
      toast.error('Failed to update profile')
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancel = () => {
    setFullName(user.full_name || '')
    setIsEditing(false)
  }

  const getInitials = (name: string | null) => {
    if (!name) return user.email.substring(0, 2).toUpperCase()
    
    const parts = name.split(' ')
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    }
    return name.substring(0, 2).toUpperCase()
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-6 mb-6">
      <div className="flex items-start gap-6">
        {/* Avatar */}
        <div className="flex-shrink-0">
          {user.avatar_url ? (
            <img
              src={user.avatar_url}
              alt={user.full_name || 'User avatar'}
              className="w-20 h-20 rounded-full object-cover border-2 border-purple-500/30"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white text-2xl font-bold border-2 border-purple-500/30">
              {getInitials(user.full_name)}
            </div>
          )}
        </div>

        {/* Profile Info */}
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-white mb-4">Profile Information</h2>
          
          <div className="space-y-4">
            {/* Email (Read-only) */}
            <div>
              <label className="block text-sm font-semibold text-gray-400 mb-1">
                Email
              </label>
              <Input
                type="email"
                value={user.email}
                disabled
                className="opacity-60"
              />
              <p className="text-xs text-gray-500 mt-1">
                Email cannot be changed. Contact support if needed.
              </p>
            </div>

            {/* Full Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-400 mb-1">
                Full Name
              </label>
              {isEditing ? (
                <Input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  autoFocus
                />
              ) : (
                <p className="text-white py-2.5">{user.full_name || 'Not set'}</p>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex gap-3">
            {isEditing ? (
              <>
                <Button
                  variant="primary"
                  size="small"
                  onClick={handleSave}
                  isLoading={isLoading}
                  disabled={isLoading}
                >
                  Save Changes
                </Button>
                <Button
                  variant="secondary"
                  size="small"
                  onClick={handleCancel}
                  disabled={isLoading}
                >
                  Cancel
                </Button>
              </>
            ) : (
              <Button
                variant="secondary"
                size="small"
                onClick={() => setIsEditing(true)}
              >
                Edit Profile
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
