import { Metadata } from 'next'
import Link from 'next/link'
import { getAllTracks } from '@/lib/api/tracks'
import { Card } from '@/components/ui'

export const metadata: Metadata = {
  title: 'Learning Tracks | VibeEngineer',
  description: 'Choose your learning path: Full-Stack Development or iOS Development',
}

export default async function TracksPage() {
  const tracks = await getAllTracks()
  
  return (
    <div className="min-h-screen bg-dark">
      {/* Header */}
      <div className="border-b border-neutral-800 bg-dark-lighter">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <h1 className="text-5xl font-bold text-text-primary mb-4">
            Choose Your Track
          </h1>
          <p className="text-xl text-text-secondary max-w-3xl">
            Select a learning path that matches your goals. Each track is designed to take you from fundamentals to professional-level skills.
          </p>
        </div>
      </div>
      
      {/* Tracks Grid */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid md:grid-cols-2 gap-8">
          {tracks.map((track) => (
            <Link
              key={track.id}
              href={`/tracks/${track.slug}`}
              className="group"
            >
              <Card className="h-full transition-all hover:border-purple-500/50 hover:shadow-lg hover:shadow-purple-500/10">
                <div className="flex flex-col h-full">
                  {/* Track Icon */}
                  {track.icon_url && (
                    <div className="w-20 h-20 mb-6 group-hover:scale-110 transition-transform">
                      <img src={track.icon_url} alt={track.title} className="w-full h-full" />
                    </div>
                  )}
                  
                  {/* Track Info */}
                  <h2 className="text-3xl font-bold text-text-primary group-hover:text-purple-400 transition-colors mb-4">
                    {track.title}
                  </h2>
                  
                  {track.description && (
                    <p className="text-text-secondary mb-6 flex-1">
                      {track.description}
                    </p>
                  )}
                  
                  {/* Stats */}
                  <div className="flex items-center gap-6 mb-6 pb-6 border-b border-neutral-800">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-bold text-purple-400">
                        {track.total_lessons}
                      </span>
                      <span className="text-sm text-text-tertiary">lessons</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-bold text-purple-400">
                        {Math.floor(track.total_duration_minutes / 60)}h
                      </span>
                      <span className="text-sm text-text-tertiary">total</span>
                    </div>
                  </div>
                  
                  {/* Prerequisites */}
                  {track.prerequisites && (
                    <div className="mb-6">
                      <h3 className="text-sm font-semibold text-text-tertiary mb-2">
                        Prerequisites
                      </h3>
                      <p className="text-sm text-text-secondary">
                        {track.prerequisites}
                      </p>
                    </div>
                  )}
                  
                  {/* Learning Outcomes */}
                  {track.learning_outcomes && track.learning_outcomes.length > 0 && (
                    <div className="mb-6">
                      <h3 className="text-sm font-semibold text-text-tertiary mb-3">
                        What You'll Learn
                      </h3>
                      <ul className="space-y-2">
                        {track.learning_outcomes.slice(0, 3).map((outcome, index) => (
                          <li key={index} className="flex items-start gap-2 text-sm text-text-secondary">
                            <span className="text-purple-400 mt-0.5">✓</span>
                            <span>{outcome}</span>
                          </li>
                        ))}
                        {track.learning_outcomes.length > 3 && (
                          <li className="text-sm text-text-tertiary">
                            +{track.learning_outcomes.length - 3} more topics
                          </li>
                        )}
                      </ul>
                    </div>
                  )}
                  
                  {/* CTA */}
                  <div className="flex items-center justify-between mt-auto">
                    <span className="text-purple-400 font-semibold group-hover:underline">
                      Start Learning
                    </span>
                    <span className="text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity">
                      →
                    </span>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
        
        {tracks.length === 0 && (
          <Card className="text-center py-12">
            <p className="text-text-tertiary">
              No tracks available yet. Check back soon!
            </p>
          </Card>
        )}
      </div>
    </div>
  )
}
