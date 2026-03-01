'use client'

import { useState, useEffect } from 'react'
import { Switch } from '@/components/ui/Switch'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import { toast } from '@/lib/toast/toastManager'

interface AccountSettingsProps {
  initialSettings: {
    emailNotifications: boolean
    darkMode: boolean
  }
}

export function AccountSettings({ initialSettings }: AccountSettingsProps) {
  const [emailNotifications, setEmailNotifications] = useState(initialSettings.emailNotifications)
  const [darkMode, setDarkMode] = useState(initialSettings.darkMode)
  const [hasChanges, setHasChanges] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  // Load settings from localStorage on mount
  useEffect(() => {
    const storedEmailNotif = localStorage.getItem('emailNotifications')
    const storedDarkMode = localStorage.getItem('darkMode')
    
    if (storedEmailNotif !== null) {
      setEmailNotifications(storedEmailNotif === 'true')
    }
    
    if (storedDarkMode !== null) {
      setDarkMode(storedDarkMode === 'true')
    }
  }, [])

  useEffect(() => {
    const changed =
      emailNotifications !== initialSettings.emailNotifications ||
      darkMode !== initialSettings.darkMode
    setHasChanges(changed)
  }, [emailNotifications, darkMode, initialSettings])

  // Apply dark mode immediately to the HTML element
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  const handleSave = async () => {
    setIsLoading(true)

    try {
      // Persist to localStorage immediately
      localStorage.setItem('emailNotifications', String(emailNotifications))
      localStorage.setItem('darkMode', String(darkMode))

      const response = await fetch('/api/account/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email_notifications: emailNotifications,
          dark_mode: darkMode,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to update settings')
      }

      toast.success('Settings saved successfully')
      setHasChanges(false)
    } catch (error) {
      console.error('Settings update error:', error)
      toast.error('Failed to save settings')
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    setEmailNotifications(initialSettings.emailNotifications)
    setDarkMode(initialSettings.darkMode)
    setHasChanges(false)
  }

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-6 mb-6">
      <h2 className="text-2xl font-bold text-white mb-4">Account Settings</h2>
      <p className="text-gray-400 mb-6">
        Manage your preferences and customize your learning experience
      </p>

      <div className="space-y-6">
        {/* Email Notifications Toggle */}
        <div className="flex items-start justify-between py-4 border-b border-white/5">
          <div className="flex-1 pr-4">
            <label htmlFor="email-notifications" className="block text-sm font-semibold text-white mb-1">
              Email Notifications
            </label>
            <p className="text-xs text-gray-400">
              Receive updates about new lessons, features, and your learning progress
            </p>
          </div>
          <Switch
            id="email-notifications"
            checked={emailNotifications}
            onChange={(e) => setEmailNotifications(e.target.checked)}
          />
        </div>

        {/* Dark Mode Toggle */}
        <div className="flex items-start justify-between py-4 border-b border-white/5">
          <div className="flex-1 pr-4">
            <label htmlFor="dark-mode" className="block text-sm font-semibold text-white mb-1">
              Dark Mode
            </label>
            <p className="text-xs text-gray-400">
              Use dark theme across the platform (easier on the eyes)
            </p>
          </div>
          <Switch
            id="dark-mode"
            checked={darkMode}
            onChange={(e) => setDarkMode(e.target.checked)}
          />
        </div>

        {/* Language Selector (MVP: English only, UI ready for expansion) */}
        <div className="py-4">
          <label htmlFor="language" className="block text-sm font-semibold text-white mb-2">
            Language
          </label>
          <Select
            id="language"
            value="en"
            disabled
            className="opacity-60"
            options={[
              { value: 'en', label: 'English' }
            ]}
          />
          <p className="text-xs text-gray-400 mt-1">
            More languages coming soon
          </p>
        </div>
      </div>

      {/* Save/Reset Buttons */}
      {hasChanges && (
        <div className="mt-6 flex gap-3 pt-4 border-t border-white/10">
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
            onClick={handleReset}
            disabled={isLoading}
          >
            Reset
          </Button>
        </div>
      )}
    </div>
  )
}
