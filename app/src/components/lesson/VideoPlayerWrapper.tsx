'use client'

/**
 * VideoPlayerWrapper Component
 * 
 * Wrapper that handles:
 * - Fetching video URL from API
 * - Loading lesson progress (resume position)
 * - Error boundaries
 * - Loading states
 * 
 * Then renders the VideoPlayer component with the data.
 */

import { useEffect, useState } from 'react'
import { VideoPlayer } from './VideoPlayer'
import { useLessonProgress } from '@/lib/api/hooks/useProgress'
import { Skeleton } from '@/components/ui'
import { get } from '@/lib/api/client'

interface VideoPlayerWrapperProps {
  lessonId: string
  lessonSlug: string
}

export function VideoPlayerWrapper({ lessonId, lessonSlug }: VideoPlayerWrapperProps) {
  const [videoUrl, setVideoUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // Fetch lesson progress for resume position
  const { data: progressData, isLoading: progressLoading } = useLessonProgress(lessonId)
  
  // Fetch video URL from API
  useEffect(() => {
    async function fetchVideoUrl() {
      try {
        setLoading(true)
        setError(null)
        
        const response = await get<{ videoUrl: string; lessonId: string }>(
          `/api/lessons/${lessonSlug}/video-url`
        )
        
        setVideoUrl(response.videoUrl)
      } catch (err: any) {
        console.error('Failed to fetch video URL:', err)
        
        if (err.status === 403) {
          setError('Premium subscription required to access this video')
        } else if (err.status === 401) {
          setError('Please log in to watch this video')
        } else {
          setError('Unable to load video. Please try again.')
        }
      } finally {
        setLoading(false)
      }
    }
    
    fetchVideoUrl()
  }, [lessonSlug])
  
  // Loading state
  if (loading || progressLoading) {
    return (
      <div className="aspect-video bg-neutral-900 rounded-lg relative overflow-hidden">
        <Skeleton className="w-full h-full" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-400 mx-auto mb-4"></div>
            <p className="text-text-secondary">Loading video...</p>
          </div>
        </div>
      </div>
    )
  }
  
  // Error state
  if (error || !videoUrl) {
    return (
      <div className="aspect-video bg-neutral-900 rounded-lg flex flex-col items-center justify-center p-8">
        <div className="text-center max-w-md">
          <div className="text-red-400 text-5xl mb-4">🔒</div>
          <h3 className="text-xl font-semibold text-text-primary mb-2">
            {error || 'Video not available'}
          </h3>
          <p className="text-text-secondary mb-6">
            {error === 'Premium subscription required to access this video' ? (
              'Upgrade to premium to access all lessons and features.'
            ) : error === 'Please log in to watch this video' ? (
              'You need to be logged in to watch lesson videos.'
            ) : (
              'This video could not be loaded. Please contact support if the problem persists.'
            )}
          </p>
          {error === 'Premium subscription required to access this video' && (
            <a
              href="/pricing"
              className="inline-block px-6 py-3 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors text-white font-medium"
            >
              Upgrade to Premium
            </a>
          )}
          {error === 'Please log in to watch this video' && (
            <a
              href="/login"
              className="inline-block px-6 py-3 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors text-white font-medium"
            >
              Log In
            </a>
          )}
        </div>
      </div>
    )
  }
  
  // Render video player with fetched data
  return (
    <VideoPlayer
      videoUrl={videoUrl}
      lessonId={lessonId}
      initialProgress={progressData?.lastVideoTimestamp || 0}
    />
  )
}
