import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTrackBySlug } from '@/lib/api/tracks'
import { getModulesByTrackId } from '@/lib/api/modules'
import { getLessonsByModuleId } from '@/lib/api/lessons'
import { getTrackProgress } from '@/lib/api/progress'
import { getUser, hasActiveSubscription } from '@/lib/auth'
import { TrackHeader, CurriculumView } from '@/components/curriculum'

interface TrackPageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: TrackPageProps): Promise<Metadata> {
  const { slug } = await params
  const track = await getTrackBySlug(slug)
  
  if (!track) {
    return {
      title: 'Track Not Found | VibeEngineer',
    }
  }
  
  return {
    title: `${track.title} Track | VibeEngineer`,
    description: track.description || `Learn ${track.title} development`,
    openGraph: {
      title: `${track.title} Track`,
      description: track.description || `Learn ${track.title} development`,
      type: 'website',
    },
  }
}

export default async function TrackPage({ params }: TrackPageProps) {
  const { slug } = await params
  const track = await getTrackBySlug(slug)
  
  if (!track) {
    notFound()
  }
  
  // Fetch modules for this track
  const modules = await getModulesByTrackId(track.id)
  
  // Fetch lessons for each module
  const modulesWithLessons = await Promise.all(
    modules.map(async (module) => {
      const lessons = await getLessonsByModuleId(module.id)
      return {
        ...module,
        lessons,
      }
    })
  )
  
  // Get current user and their progress
  const user = await getUser()
  const userId = user?.id
  
  let userProgress = {}
  let overallProgress = 0
  let hasSubscription = false
  
  if (userId) {
    const progressData = await getTrackProgress(track.id, userId)
    userProgress = progressData.progressMap
    overallProgress = progressData.overallProgress
    hasSubscription = await hasActiveSubscription()
  }
  
  return (
    <div className="min-h-screen bg-dark">
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Track Header */}
        <TrackHeader track={track} overallProgress={overallProgress} />
        
        {/* Curriculum View with Search/Filter */}
        <CurriculumView
          modules={modulesWithLessons}
          userProgress={userProgress}
          hasSubscription={hasSubscription}
        />
      </div>
    </div>
  )
}
