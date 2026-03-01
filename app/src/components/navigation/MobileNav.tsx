'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LogoutButton } from '@/components/auth/LogoutButton'

interface MobileNavProps {
  isOpen: boolean
  onClose: () => void
  navLinks: Array<{ href: string; label: string }>
  user: {
    email: string
    full_name?: string | null
    role: string
  }
}

export function MobileNav({ isOpen, onClose, navLinks, user }: MobileNavProps) {
  const pathname = usePathname()

  // Prevent body scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }

    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  // Close on Escape key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleEscape)
    }

    return () => {
      document.removeEventListener('keydown', handleEscape)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const isActiveLink = (href: string) => pathname === href || pathname.startsWith(href + '/')

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 md:hidden"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div
        className="fixed top-0 left-0 h-full w-80 max-w-[85vw] bg-[#1a1a2e] border-r border-white/10 z-50 md:hidden overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <span className="text-xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
            VibeEngineer
          </span>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-400"
            aria-label="Close menu"
          >
            <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* User info */}
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-400 to-blue-400 flex items-center justify-center text-white font-bold text-lg">
              {(user.full_name || user.email || 'U').charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">
                {user.full_name || 'User'}
              </p>
              <p className="text-xs text-gray-400 truncate">{user.email}</p>
              <p className="text-xs text-purple-400 font-medium mt-0.5 capitalize">{user.role}</p>
            </div>
          </div>
        </div>

        {/* Nav links */}
        <nav className="py-4">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={onClose}
              className={`block px-6 py-3 text-base font-medium transition-colors ${
                isActiveLink(link.href)
                  ? 'text-purple-400 bg-purple-400/10 border-l-3 border-l-purple-400'
                  : 'text-gray-300 hover:text-white hover:bg-white/5'
              }`}
              aria-current={isActiveLink(link.href) ? 'page' : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Divider */}
        <div className="border-t border-white/10 mx-6" />

        {/* Account links */}
        <div className="py-4">
          <Link
            href="/account/profile"
            onClick={onClose}
            className="block px-6 py-3 text-base text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
          >
            Profile
          </Link>
          <Link
            href="/account/settings"
            onClick={onClose}
            className="block px-6 py-3 text-base text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
          >
            Account Settings
          </Link>
          <Link
            href="/account/subscription"
            onClick={onClose}
            className="block px-6 py-3 text-base text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
          >
            Subscription
          </Link>
          <Link
            href="/help"
            onClick={onClose}
            className="block px-6 py-3 text-base text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
          >
            Help & Support
          </Link>
        </div>

        {/* Divider */}
        <div className="border-t border-white/10 mx-6" />

        {/* Logout */}
        <div className="py-4 px-6">
          <LogoutButton className="w-full text-left text-base text-red-400 hover:text-red-300 transition-colors py-3" />
        </div>
      </div>
    </>
  )
}
