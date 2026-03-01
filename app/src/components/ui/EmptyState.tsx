import Link from 'next/link'

interface EmptyStateProps {
  icon?: string
  title: string
  description: string
  ctaLabel?: string
  ctaHref?: string
  onCtaClick?: () => void
}

export function EmptyState({
  icon = '📭',
  title,
  description,
  ctaLabel,
  ctaHref,
  onCtaClick,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
      {/* Icon */}
      <div className="text-6xl mb-4">{icon}</div>

      {/* Title */}
      <h3 className="text-xl font-bold text-white mb-2">{title}</h3>

      {/* Description */}
      <p className="text-gray-400 max-w-md mb-6">{description}</p>

      {/* CTA Button */}
      {(ctaLabel && (ctaHref || onCtaClick)) && (
        <div>
          {ctaHref ? (
            <Link
              href={ctaHref}
              className="inline-block px-6 py-3 rounded-lg bg-gradient-to-r from-purple-400 to-purple-600 text-white font-semibold hover:-translate-y-0.5 hover:shadow-xl transition-all"
            >
              {ctaLabel}
            </Link>
          ) : (
            <button
              onClick={onCtaClick}
              className="px-6 py-3 rounded-lg bg-gradient-to-r from-purple-400 to-purple-600 text-white font-semibold hover:-translate-y-0.5 hover:shadow-xl transition-all"
            >
              {ctaLabel}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

// Specific empty state variants
export function NoLessonsEmptyState() {
  return (
    <EmptyState
      icon="📚"
      title="No lessons yet"
      description="Start your learning journey by exploring the curriculum and selecting your first lesson."
      ctaLabel="Explore Curriculum"
      ctaHref="/curriculum"
    />
  )
}

export function NoProgressEmptyState() {
  return (
    <EmptyState
      icon="🎯"
      title="No progress to show"
      description="Complete your first lesson to start tracking your progress and achievements."
      ctaLabel="Start Learning"
      ctaHref="/curriculum"
    />
  )
}

export function NoBookmarksEmptyState() {
  return (
    <EmptyState
      icon="🔖"
      title="No bookmarks saved"
      description="Bookmark lessons as you learn to quickly return to them later."
      ctaLabel="Browse Lessons"
      ctaHref="/curriculum"
    />
  )
}

export function NoResultsEmptyState({ searchQuery }: { searchQuery?: string }) {
  return (
    <EmptyState
      icon="🔍"
      title="No results found"
      description={
        searchQuery
          ? `We couldn't find any lessons matching "${searchQuery}". Try a different search term.`
          : "No lessons match your current filters. Try adjusting your search criteria."
      }
    />
  )
}
