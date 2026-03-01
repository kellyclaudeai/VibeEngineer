import Link from 'next/link'

interface Track {
  id: string
  slug: string
  title: string
  description: string | null
  prerequisites: string | null
  learning_outcomes: string[] | null
  total_lessons: number
  total_duration_minutes: number
  icon_url: string | null
}

interface TrackHeaderProps {
  track: Track
  overallProgress?: number
}

export function TrackHeader({ track, overallProgress = 0 }: TrackHeaderProps) {
  return (
    <div className="mb-12">
      {/* Breadcrumbs */}
      <div className="border-b border-neutral-800 bg-dark-lighter -mx-6 px-6 mb-8">
        <nav className="flex items-center gap-2 text-sm text-text-tertiary py-4">
          <Link
            href="/dashboard"
            className="hover:text-purple-400 transition-colors"
          >
            Home
          </Link>
          <span>›</span>
          <Link
            href="/tracks"
            className="hover:text-purple-400 transition-colors"
          >
            Tracks
          </Link>
          <span>›</span>
          <span className="text-text-primary">{track.title}</span>
        </nav>
      </div>

      {/* Track Info */}
      <div>
        {track.icon_url && (
          <div className="w-16 h-16 mb-6">
            <img src={track.icon_url} alt={track.title} className="w-full h-full" />
          </div>
        )}
        <h1 className="text-5xl font-bold text-text-primary mb-6">
          {track.title} Track
        </h1>
        {track.description && (
          <p className="text-xl text-text-secondary max-w-3xl mb-8">
            {track.description}
          </p>
        )}

        {/* Track Stats */}
        <div className="flex items-center gap-8 mb-8">
          <div className="flex items-center gap-2">
            <span className="text-3xl font-bold text-purple-400">
              {track.total_lessons}
            </span>
            <span className="text-text-tertiary">lessons</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-3xl font-bold text-purple-400">
              {Math.floor(track.total_duration_minutes / 60)}h
            </span>
            <span className="text-text-tertiary">total</span>
          </div>
          {overallProgress > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-3xl font-bold text-green-400">
                {overallProgress}%
              </span>
              <span className="text-text-tertiary">complete</span>
            </div>
          )}
        </div>

        {/* Overall Progress Bar */}
        {overallProgress > 0 && (
          <div className="mb-8">
            <div className="w-full max-w-md bg-neutral-800 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-purple-500 to-green-500 h-3 rounded-full transition-all duration-300"
                style={{ width: `${overallProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Learning Outcomes */}
        {track.learning_outcomes && track.learning_outcomes.length > 0 && (
          <div className="bg-neutral-900/50 border border-neutral-800 rounded-lg p-6 mb-8">
            <h2 className="text-2xl font-semibold text-text-primary mb-4">
              What You'll Learn
            </h2>
            <div className="grid md:grid-cols-2 gap-3">
              {track.learning_outcomes.map((outcome, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 text-text-secondary"
                >
                  <span className="text-purple-400 mt-1 text-lg">✓</span>
                  <span>{outcome}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Prerequisites */}
        {track.prerequisites && (
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-6 mb-8">
            <h2 className="text-xl font-semibold text-yellow-400 mb-3">
              Prerequisites
            </h2>
            <p className="text-text-secondary">{track.prerequisites}</p>
          </div>
        )}
      </div>
    </div>
  )
}
