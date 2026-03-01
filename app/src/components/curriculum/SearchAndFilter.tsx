'use client'

import { useState, useEffect } from 'react'
import { Input, Select } from '@/components/ui'
import { Search } from 'lucide-react'

interface SearchAndFilterProps {
  onSearchChange: (query: string) => void
  onDifficultyChange: (difficulty: string) => void
  className?: string
}

export function SearchAndFilter({
  onSearchChange,
  onDifficultyChange,
  className = '',
}: SearchAndFilterProps) {
  const [searchQuery, setSearchQuery] = useState('')

  // Debounced search (300ms delay)
  useEffect(() => {
    const timer = setTimeout(() => {
      onSearchChange(searchQuery)
    }, 300)

    return () => clearTimeout(timer)
  }, [searchQuery, onSearchChange])

  return (
    <div className={`flex flex-col sm:flex-row gap-4 ${className}`}>
      {/* Search Input */}
      <div className="flex-1 relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-tertiary pointer-events-none" />
        <Input
          type="search"
          placeholder="Search lessons by title or topic..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 bg-neutral-900 border-neutral-800 text-text-primary placeholder:text-text-tertiary"
        />
      </div>

      {/* Difficulty Filter */}
      <Select
        options={[
          { value: 'all', label: 'All Difficulties' },
          { value: 'beginner', label: 'Beginner' },
          { value: 'intermediate', label: 'Intermediate' },
          { value: 'advanced', label: 'Advanced' },
        ]}
        onChange={(e) => onDifficultyChange(e.target.value)}
        className="sm:w-48 bg-neutral-900 border-neutral-800 text-text-primary"
      />
    </div>
  )
}
