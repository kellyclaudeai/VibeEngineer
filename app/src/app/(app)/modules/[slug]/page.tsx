import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getModuleBySlug } from '@/lib/api/modules'
import { getTrackById } from '@/lib/api/tracks'
import { getLessonsByModuleId } from '@/lib/api/lessons'
import { Card } from '@/components/ui'

interface ModulePageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: ModulePageProps): Promise<Metadata> {
  const { slug } = await params
  const module = await getModuleBySlug(slug)
  
  if (!module) {
    return {
      title: 'Module Not Found | VibeEngineer',
    }
  }
  
  return {
    title: `${module.title} | VibeEngineer`,
    description: module.description || `Learn ${module.title}`,
    openGraph: {
      title: module.title,
      description: module.description || `Learn ${module.title}`,
      type: 'website',
    },
  }
}

export default async function ModulePage({ params }: ModulePageProps) {
  const { slug } = await params
  const module = await getModuleBySlug(slug)
  
  if (!module) {
    notFound()
  }
  
  // Fetch track and lessons
  const track = await getTrackById(module.track_id)
  const lessons = await getLessonsByModuleId(module.id)
  
  const completedLessons = 0 // TODO: Get from user progress in future stories
  const percentComplete = lessons.length > 0 
    ? Math.round((completedLessons / lessons.length) * 100)
    : 0
  
  return (
    <div className="min-h-screen bg-dark">
      {/* Breadcrumbs */}
      <div className="border-b border-neutral-800 bg-dark-lighter">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <nav className="flex items-center gap-2 text-sm text-text-tertiary">
            <Link href="/dashboard" className="hover:text-purple-400 transition-colors">
              Home
            </Link>
            <span>›</span>
            {track && (
              <>
                <Link href={`/tracks/${track.slug}`} className="hover:text-purple-400 transition-colors">
                  {track.title}
                </Link>
                <span>›</span>
              </>
            )}
            <span className="text-text-primary">{module.title}</span>
          </nav>
        </div>
      </div>
      
      {/* Module Header */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-sm font-medium text-purple-400">
              Module {module.sequence}
            </span>
            {track && (
              <span className="text-sm text-text-tertiary">
                from {track.title} Track
              </span>
            )}
          </div>
          <h1 className="text-5xl font-bold text-text-primary mb-6">
            {module.title}
          </h1>
          {module.description && (
            <p className="text-xl text-text-secondary max-w-3xl">
              {module.description}
            </p>
          )}
          
          {/* Module Stats */}
          <div className="flex items-center gap-6 mt-8">
            <div className="flex items-center gap-2">
              <span className="text-3xl font-bold text-purple-400">{module.total_lessons}</span>
              <span className="text-text-tertiary">lessons</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-3xl font-bold text-purple-400">{module.total_duration_minutes}</span>
              <span className="text-text-tertiary">minutes</span>
            </div>
          </div>
        </div>
        
        {/* Progress Card */}
        <Card className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-text-primary">
              Your Progress
            </h2>
            <span className="text-2xl font-bold text-purple-400">
              {percentComplete}%
            </span>
          </div>
          <div className="w-full bg-neutral-800 rounded-full h-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-purple-500 to-pink-500 h-full transition-all duration-300"
              style={{ width: `${percentComplete}%` }}
            />
          </div>
          <p className="text-sm text-text-tertiary mt-2">
            {completedLessons} of {lessons.length} lessons completed
          </p>
        </Card>
        
        {/* Lessons List */}
        <div className="space-y-6">
          <h2 className="text-3xl font-bold text-text-primary">
            Lessons
          </h2>
          
          <div className="space-y-3">
            {lessons.map((lesson, index) => (
              <Link
                key={lesson.id}
                href={`/lessons/${lesson.slug}`}
                className="block group"
              >
                <Card className="transition-all hover:border-purple-500/50 hover:shadow-lg hover:shadow-purple-500/10">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-6 flex-1">
                      <div className="flex-shrink-0">
                        <div className="w-12 h-12 bg-neutral-800 group-hover:bg-purple-600/20 rounded-lg flex items-center justify-center text-text-tertiary group-hover:text-purple-400 font-mono font-semibold transition-all">
                          {String(index + 1).padStart(2, '0')}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-semibold text-text-primary group-hover:text-purple-400 transition-colors mb-1">
                          {lesson.title}
                        </h3>
                        {lesson.description && (
                          <p className="text-sm text-text-tertiary line-clamp-1">
                            {lesson.description}
                          </p>
                        )}
                        {lesson.learning_objectives && lesson.learning_objectives.length > 0 && (
                          <div className="flex flex-wrap gap-2 mt-2">
                            {lesson.learning_objectives.slice(0, 2).map((objective, i) => (
                              <span key={i} className="text-xs text-text-tertiary bg-neutral-800 px-2 py-1 rounded">
                                {objective.length > 40 ? objective.substring(0, 40) + '...' : objective}
                              </span>
                            ))}
                            {lesson.learning_objectives.length > 2 && (
                              <span className="text-xs text-text-tertiary">
                                +{lesson.learning_objectives.length - 2} more
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-6 flex-shrink-0">
                      <div className="text-right">
                        <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                          lesson.difficulty === 'beginner' ? 'bg-green-500/20 text-green-400' :
                          lesson.difficulty === 'intermediate' ? 'bg-yellow-500/20 text-yellow-400' :
                          'bg-red-500/20 text-red-400'
                        }`}>
                          {lesson.difficulty}
                        </div>
                        <p className="text-sm text-text-tertiary mt-1">
                          {lesson.estimated_duration_minutes} min
                        </p>
                      </div>
                      <div className="text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity">
                        →
                      </div>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
          
          {lessons.length === 0 && (
            <Card className="text-center py-12">
              <p className="text-text-tertiary">
                No lessons available in this module yet.
              </p>
            </Card>
          )}
        </div>
        
        {/* Back to Track Button */}
        {track && (
          <div className="mt-12 pt-8 border-t border-neutral-800">
            <Link
              href={`/tracks/${track.slug}`}
              className="inline-flex items-center gap-2 px-6 py-3 bg-neutral-800 hover:bg-neutral-700 rounded-lg transition-colors text-text-primary"
            >
              <span>←</span>
              <span>Back to {track.title} Track</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
