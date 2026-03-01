'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { LogoutButton } from '@/components/auth/LogoutButton'

interface UserMenuProps {
  user: {
    email: string
    full_name?: string | null
    role: string
  }
}

export function UserMenu({ user }: UserMenuProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false)
      }
    }

    if (dropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [dropdownOpen])

  // Close dropdown on Escape key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDropdownOpen(false)
      }
    }

    if (dropdownOpen) {
      document.addEventListener('keydown', handleEscape)
    }

    return () => {
      document.removeEventListener('keydown', handleEscape)
    }
  }, [dropdownOpen])

  const initials = (user.full_name || user.email || 'U')
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setDropdownOpen(!dropdownOpen)}
        className="w-9 h-9 rounded-full bg-gradient-to-r from-purple-400 to-blue-400 text-white font-semibold flex items-center justify-center hover:scale-105 transition-transform focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-400 focus-visible:outline-offset-2"
        aria-expanded={dropdownOpen}
        aria-haspopup="true"
        aria-label="User menu"
      >
        {initials}
      </button>

      {dropdownOpen && (
        <div className="absolute right-0 mt-2 w-56 bg-[#1a1a2e] border border-white/10 rounded-lg shadow-xl z-50">
          {/* User info section */}
          <div className="px-4 py-3 border-b border-white/10">
            <p className="text-sm font-semibold text-white truncate">
              {user.full_name || 'User'}
            </p>
            <p className="text-xs text-gray-400 truncate">{user.email}</p>
            <p className="text-xs text-purple-400 font-medium mt-1 capitalize">{user.role}</p>
          </div>

          {/* Menu items */}
          <div className="py-1">
            <Link
              href="/account/profile"
              className="block px-4 py-2 text-sm text-gray-300 hover:bg-white/5 hover:text-white transition-colors"
              onClick={() => setDropdownOpen(false)}
            >
              Profile
            </Link>
            <Link
              href="/account/settings"
              className="block px-4 py-2 text-sm text-gray-300 hover:bg-white/5 hover:text-white transition-colors"
              onClick={() => setDropdownOpen(false)}
            >
              Account Settings
            </Link>
            <Link
              href="/account/subscription"
              className="block px-4 py-2 text-sm text-gray-300 hover:bg-white/5 hover:text-white transition-colors"
              onClick={() => setDropdownOpen(false)}
            >
              Subscription
            </Link>
          </div>

          {/* Divider */}
          <div className="border-t border-white/10" />

          {/* Help & Logout */}
          <div className="py-1">
            <Link
              href="/help"
              className="block px-4 py-2 text-sm text-gray-300 hover:bg-white/5 hover:text-white transition-colors"
              onClick={() => setDropdownOpen(false)}
            >
              Help & Support
            </Link>
            <div className="px-4 py-2">
              <LogoutButton className="w-full text-left text-sm text-red-400 hover:text-red-300 transition-colors" />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
