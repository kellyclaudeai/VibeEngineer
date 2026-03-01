import { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { getLessonBySlug, getNextLesson, getPreviousLesson } from '@/lib/api/lessons'
import { getTrackById } from '@/lib/api/tracks'
import { getModuleById } from '@/lib/api/modules'
import { getLessonOutline } from '@/lib/api/progress'
import { LessonContent } from '@/components/lesson'
import { getUser } from '@/lib/auth'
import { PaywallGate } from '@/components/paywall'

interface LessonPageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: LessonPageProps): Promise<Metadata> {
  const { slug } = await params
  const lesson = await getLessonBySlug(slug)
  
  if (!lesson) {
    return {
      title: 'Lesson Not Found | VibeEngineer',
    }
  }
  
  return {
    title: lesson.meta_title || `${lesson.title} | VibeEngineer`,
    description: lesson.meta_description || lesson.description || `Learn ${lesson.title}`,
    openGraph: {
      title: lesson.title,
      description: lesson.description || `Learn ${lesson.title}`,
      type: 'article',
    },
  }
}

export default async function LessonPage({ params }: LessonPageProps) {
  const { slug } = await params
  const lesson = await getLessonBySlug(slug)
  
  if (!lesson) {
    notFound()
  }
  
  // Get current user for progress tracking
  const user = await getUser()
  
  // Redirect to login if not authenticated
  if (!user) {
    redirect('/auth/login?redirect=/lessons/' + slug)
  }
  
  const userId = user.id
  
  // Check if user can access this lesson
  const accessResponse = await fetch(
    `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/lessons/${slug}/access`,
    {
      headers: {
        'Content-Type': 'application/json',
      },
      cache: 'no-store', // Don't cache access checks
    }
  )
  
  const accessData = await accessResponse.json()
  
  // If user cannot access, show paywall gate
  if (!accessData.canAccess) {
    return (
      <PaywallGate
        lessonTitle={lesson.title}
        completedLessons={accessData.completedLessons || 1}
      />
    )
  }
  
  // Fetch track and module for breadcrumbs
  const track = await getTrackById(lesson.track_id)
  const module = await getModuleById(lesson.module_id)
  
  // Get lesson outline (sections) for progress sidebar
  const sections = await getLessonOutline(lesson.id, userId)
  
  // Get next and previous lessons
  const nextLesson = await getNextLesson(lesson)
  const prevLesson = await getPreviousLesson(lesson)
  
  return (
    <div className="min-h-screen bg-dark flex flex-col">
      {/* Breadcrumbs */}
      <div className="border-b border-neutral-800 bg-dark-lighter flex-shrink-0">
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
            {module && (
              <>
                <Link href={`/modules/${module.slug}`} className="hover:text-purple-400 transition-colors">
                  {module.title}
                </Link>
                <span>›</span>
              </>
            )}
            <span className="text-text-primary">{lesson.title}</span>
          </nav>
        </div>
      </div>
      
      {/* Main Content with Sidebar */}
      <LessonContent
        lesson={lesson}
        sections={sections}
        nextLesson={nextLesson}
        prevLesson={prevLesson}
      />
    </div>
  )
}
