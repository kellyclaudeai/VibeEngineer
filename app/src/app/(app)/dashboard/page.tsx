import { getDashboardData } from '@/lib/api/dashboard'
import { getUserProfile } from '@/lib/auth'
import { TrackCard } from '@/components/dashboard/TrackCard'
import { ContinueLearningCard } from '@/components/dashboard/ContinueLearningCard'
import { RecentLessonsList } from '@/components/dashboard/RecentLessonsList'
import { Breadcrumbs } from '@/components/navigation/Breadcrumbs'
import { EmptyState } from '@/components/ui/EmptyState'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'

export default async function DashboardPage() {
  const profile = await getUserProfile()
  const dashboardData = await getDashboardData()

  // This should not happen due to layout auth check, but add as safeguard
  if (!profile || !dashboardData) {
    return null
  }

  const {
    tracks,
    trackProgress,
    nextLesson,
    recentLessons,
    overallProgress,
  } = dashboardData

  const hasStartedLearning = overallProgress.completed_lessons > 0 || recentLessons.length > 0
  const userName = profile.full_name || 'Engineer'

  return (
    <>
      <Breadcrumbs />
      
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">
          Welcome back, {userName}! 👋
        </h1>
        <p className="text-gray-400 text-lg">
          {hasStartedLearning 
            ? `You've completed ${overallProgress.completed_lessons} of ${overallProgress.total_lessons} lessons (${overallProgress.percent_complete}%)`
            : 'Start your journey to mastering software engineering'
          }
        </p>
      </div>

      {/* Continue Learning Section */}
      {nextLesson && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-4">Continue Learning</h2>
          <ContinueLearningCard nextLesson={nextLesson} />
        </div>
      )}

      {/* Track Cards Section */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-white mb-4">Your Tracks</h2>
        {tracks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {tracks.map((track) => (
              <TrackCard
                key={track.id}
                track={track}
                progress={trackProgress[track.id]}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No tracks available"
            description="Check back soon for learning content!"
          />
        )}
      </div>

      {/* Recent Lessons Section */}
      {hasStartedLearning && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-4">Recent Lessons</h2>
          <RecentLessonsList lessons={recentLessons} />
        </div>
      )}

      {/* Empty State for New Users */}
      {!hasStartedLearning && tracks.length > 0 && (
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-12 text-center">
          <h3 className="text-2xl font-bold text-white mb-4">
            🚀 Start Your Learning Journey!
          </h3>
          <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
            Choose a track above to begin learning. Each track contains carefully crafted lessons
            that will take you from beginner to professional developer.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            {tracks.slice(0, 2).map((track) => (
              <Link key={track.id} href={`/tracks/${track.slug}`}>
                <Button
                  size="large"
                  className="bg-gradient-to-r from-purple-400 to-purple-600 hover:from-purple-500 hover:to-purple-700"
                >
                  Start {track.title}
                </Button>
              </Link>
            ))}
          </div>
        </div>
      )}
    </>
  )
}
