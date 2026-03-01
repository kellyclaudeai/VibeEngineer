'use client'

/**
 * ProgressSidebarDrawer Component
 * 
 * Responsive wrapper for ProgressSidebar:
 * - Desktop (≥1024px): Fixed sidebar on right
 * - Tablet (768-1023px): Collapsible sidebar with toggle button
 * - Mobile (<768px): Bottom drawer (slides up from bottom)
 */

import { useState } from 'react'
import { ProgressSidebar, ProgressSidebarProps } from './ProgressSidebar'
import { Button } from '@/components/ui'

// Icon components (inline SVGs)
const Menu = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
  </svg>
)

const X = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
)

export function ProgressSidebarDrawer(props: ProgressSidebarProps) {
  const [isOpen, setIsOpen] = useState(false)
  
  return (
    <>
      {/* Mobile: Floating Toggle Button */}
      <button
        className="lg:hidden fixed bottom-6 right-6 z-50 w-14 h-14 bg-purple-600 hover:bg-purple-700 rounded-full shadow-lg flex items-center justify-center transition-colors"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? 'Close progress sidebar' : 'Open progress sidebar'}
      >
        {isOpen ? (
          <X className="w-6 h-6 text-white" />
        ) : (
          <Menu className="w-6 h-6 text-white" />
        )}
      </button>
      
      {/* Mobile: Bottom Drawer */}
      <div
        className={`
          lg:hidden fixed inset-x-0 bottom-0 z-40 bg-dark-lighter border-t border-neutral-800 rounded-t-2xl
          transform transition-transform duration-300 ease-out
          ${isOpen ? 'translate-y-0' : 'translate-y-full'}
          max-h-[80vh] overflow-hidden
        `}
      >
        {/* Drawer Handle */}
        <div className="flex justify-center py-3 border-b border-neutral-800">
          <div className="w-12 h-1 bg-neutral-700 rounded-full" />
        </div>
        
        {/* Sidebar Content */}
        <div className="h-[calc(80vh-52px)] overflow-y-auto">
          <ProgressSidebar {...props} />
        </div>
      </div>
      
      {/* Mobile: Overlay */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 z-30 bg-black/50 backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}
      
      {/* Desktop: Fixed Sidebar */}
      <div className="hidden lg:block w-80 h-full overflow-hidden flex-shrink-0">
        <ProgressSidebar {...props} />
      </div>
    </>
  )
}
