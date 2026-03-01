'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { UserMenu } from './UserMenu'
import { MobileNav } from './MobileNav'

interface TopNavProps {
  user?: {
    email: string
    full_name?: string | null
    role: string
  } | null
}

export function TopNav({ user }: TopNavProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const pathname = usePathname()

  const navLinks = [
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/tracks', label: 'Tracks' },
    { href: '/curriculum', label: 'Curriculum' },
    { href: '/progress', label: 'Progress' },
    { href: '/community', label: 'Community' },
  ]

  const isActiveLink = (href: string) => pathname === href || pathname.startsWith(href + '/')

  return (
    <nav className="bg-[#1a1a2e] border-b border-white/10 sticky top-0 z-50" role="navigation" aria-label="Main navigation">
      <div className="container mx-auto px-6 py-4 flex items-center justify-between max-w-7xl">
        {/* Logo */}
        <Link 
          href={user ? '/dashboard' : '/'} 
          className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent"
        >
          VibeEngineer
        </Link>

        {/* Desktop nav links */}
        {user && (
          <div className="hidden md:flex gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors ${
                  isActiveLink(link.href)
                    ? 'text-purple-400'
                    : 'text-gray-300 hover:text-white'
                }`}
                aria-current={isActiveLink(link.href) ? 'page' : undefined}
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}

        {/* Right side: User menu or Mobile hamburger */}
        <div className="flex items-center gap-4">
          {user && (
            <>
              {/* Desktop user menu */}
              <div className="hidden md:block">
                <UserMenu user={user} />
              </div>

              {/* Mobile hamburger */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden w-10 h-10 flex items-center justify-center rounded-lg hover:bg-white/5 transition-colors"
                aria-label="Toggle menu"
                aria-expanded={mobileMenuOpen}
              >
                <svg className="w-6 h-6 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </>
          )}

          {!user && (
            <div className="flex gap-4">
              <Link 
                href="/login"
                className="text-sm font-medium text-gray-300 hover:text-white transition-colors"
              >
                Login
              </Link>
              <Link 
                href="/signup"
                className="text-sm font-medium px-4 py-2 rounded-lg bg-gradient-to-r from-purple-400 to-purple-600 text-white hover:-translate-y-0.5 hover:shadow-xl transition-all"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile drawer */}
      {user && (
        <MobileNav 
          isOpen={mobileMenuOpen} 
          onClose={() => setMobileMenuOpen(false)}
          navLinks={navLinks}
          user={user}
        />
      )}
    </nav>
  )
}
