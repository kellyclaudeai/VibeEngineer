'use client'

/**
 * LayoutToggle Component
 * 
 * Toggle between split view (side-by-side) and stacked view
 * Desktop only (≥1440px)
 */

import { useState } from 'react'

interface LayoutToggleProps {
  onToggle?: (isSplit: boolean) => void
}

export function LayoutToggle({ onToggle }: LayoutToggleProps) {
  const [isSplit, setIsSplit] = useState(true)
  
  const handleToggle = () => {
    const newValue = !isSplit
    setIsSplit(newValue)
    onToggle?.(newValue)
  }
  
  return (
    <button
      onClick={handleToggle}
      className="hidden xl:flex items-center gap-2 px-3 py-2 bg-neutral-800 hover:bg-neutral-700 
        rounded-lg transition-colors text-sm text-text-secondary hover:text-text-primary"
      aria-label={isSplit ? 'Switch to stacked view' : 'Switch to split view'}
      title={isSplit ? 'Switch to stacked view' : 'Switch to split view'}
    >
      {isSplit ? (
        <>
          {/* Split View Icon */}
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 4H5a1 1 0 00-1 1v14a1 1 0 001 1h4m0-16v16m0-16h6m-6 16h6m0-16h4a1 1 0 011 1v14a1 1 0 01-1 1h-4m0-16v16" />
          </svg>
          <span>Split View</span>
        </>
      ) : (
        <>
          {/* Stacked View Icon */}
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
          <span>Stacked View</span>
        </>
      )}
    </button>
  )
}
