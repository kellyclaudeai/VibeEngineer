'use client'

/**
 * VideoPlayer Component
 * 
 * Production-ready video player with:
 * - Cloudflare Stream integration (or placeholder video)
 * - Progress tracking (auto-saves every 5 seconds)
 * - Keyboard shortcuts (Space, arrows, F, M, 0-9)
 * - Responsive design (mobile, tablet, desktop)
 * - Loading states, error handling
 */

import { useRef, useState, useEffect, useCallback } from 'react'
import dynamic from 'next/dynamic'
import { useUpdateVideoProgress } from '@/lib/api/hooks/useProgressMutations'
import { Button, Skeleton } from '@/components/ui'
import { toast } from '@/lib/toast/toastManager'

// Dynamically import ReactPlayer to avoid SSR issues
const ReactPlayer = dynamic(() => import('react-player'), { ssr: false }) as any

interface VideoPlayerProps {
  videoUrl: string
  lessonId: string
  initialProgress?: number // Resume position in seconds
  className?: string
}

export function VideoPlayer({
  videoUrl,
  lessonId,
  initialProgress = 0,
  className = '',
}: VideoPlayerProps) {
  const playerRef = useRef<any>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  
  // Player state
  const [playing, setPlaying] = useState(false)
  const [volume, setVolume] = useState(0.8)
  const [muted, setMuted] = useState(false)
  const [played, setPlayed] = useState(0)
  const [playedSeconds, setPlayedSeconds] = useState(0)
  const [duration, setDuration] = useState(0)
  const [seeking, setSeeking] = useState(false)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [playbackRate, setPlaybackRate] = useState(1)
  const [fullscreen, setFullscreen] = useState(false)
  const [showControls, setShowControls] = useState(true)
  const [hasResumed, setHasResumed] = useState(false)
  
  // Mutation for saving progress
  const updateVideoProgress = useUpdateVideoProgress()
  
  // Auto-hide controls timer
  const controlsTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined)
  
  // Debounced progress save (every 5 seconds)
  const lastSaveTimeRef = useRef<number>(0)
  const SAVE_INTERVAL = 5000 // 5 seconds
  
  /**
   * Save progress to database (debounced)
   */
  const saveProgress = useCallback(
    (timestamp: number, progressPercent: number) => {
      const now = Date.now()
      
      // Only save if enough time has passed and video is playing
      if (now - lastSaveTimeRef.current >= SAVE_INTERVAL && playing && !seeking) {
        lastSaveTimeRef.current = now
        
        updateVideoProgress.mutate({
          lessonId,
          timestamp,
          progressPercent: Math.round(progressPercent * 100),
        })
      }
    },
    [lessonId, playing, seeking, updateVideoProgress]
  )
  
  /**
   * Resume from last saved position
   */
  useEffect(() => {
    if (ready && initialProgress > 0 && !hasResumed) {
      playerRef.current?.seekTo(initialProgress, 'seconds')
      setHasResumed(true)
      toast.success('Resuming where you left off', `Starting at ${formatTime(initialProgress)}`)
    }
  }, [ready, initialProgress, hasResumed])
  
  /**
   * Handle video progress (fires frequently during playback)
   */
  const handleProgress = (state: any) => {
    if (!seeking) {
      setPlayed(state.played)
      setPlayedSeconds(state.playedSeconds)
      
      // Save progress every 5 seconds
      saveProgress(state.playedSeconds, state.played)
    }
  }
  
  /**
   * Handle seeking (scrubbing timeline)
   */
  const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPlayed = parseFloat(e.target.value)
    setPlayed(newPlayed)
    setSeeking(true)
  }
  
  const handleSeekMouseUp = (e: React.MouseEvent<HTMLInputElement>) => {
    setSeeking(false)
    const newPlayed = parseFloat((e.target as HTMLInputElement).value)
    playerRef.current?.seekTo(newPlayed)
  }
  
  /**
   * Keyboard shortcuts
   */
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input
      if ((e.target as HTMLElement).tagName === 'INPUT' || 
          (e.target as HTMLElement).tagName === 'TEXTAREA') {
        return
      }
      
      switch (e.key.toLowerCase()) {
        case ' ':
        case 'k':
          e.preventDefault()
          setPlaying(p => !p)
          break
        
        case 'arrowleft':
          e.preventDefault()
          playerRef.current?.seekTo(playedSeconds - 5, 'seconds')
          break
        
        case 'arrowright':
          e.preventDefault()
          playerRef.current?.seekTo(playedSeconds + 5, 'seconds')
          break
        
        case 'arrowup':
          e.preventDefault()
          setVolume(v => Math.min(1, v + 0.1))
          setMuted(false)
          break
        
        case 'arrowdown':
          e.preventDefault()
          setVolume(v => Math.max(0, v - 0.1))
          break
        
        case 'f':
          e.preventDefault()
          toggleFullscreen()
          break
        
        case 'm':
          e.preventDefault()
          setMuted(m => !m)
          break
        
        case '0':
        case '1':
        case '2':
        case '3':
        case '4':
        case '5':
        case '6':
        case '7':
        case '8':
        case '9':
          e.preventDefault()
          const percent = parseInt(e.key) / 10
          playerRef.current?.seekTo(percent)
          break
      }
    }
    
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [playedSeconds])
  
  /**
   * Fullscreen toggle
   */
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen()
      setFullscreen(true)
    } else {
      document.exitFullscreen()
      setFullscreen(false)
    }
  }
  
  /**
   * Auto-hide controls after 3s of inactivity
   */
  const handleMouseMove = () => {
    setShowControls(true)
    
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current)
    }
    
    controlsTimeoutRef.current = setTimeout(() => {
      if (playing && !seeking) {
        setShowControls(false)
      }
    }, 3000)
  }
  
  useEffect(() => {
    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current)
      }
    }
  }, [])
  
  /**
   * Error handling
   */
  const handleError = (e: any) => {
    console.error('Video player error:', e)
    setError('Unable to load video. Please check your connection and try again.')
  }
  
  const retryLoad = () => {
    setError(null)
    setReady(false)
    playerRef.current?.seekTo(0)
  }
  
  /**
   * Format time (seconds to MM:SS)
   */
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }
  
  // Error state
  if (error) {
    return (
      <div className={`bg-neutral-900 rounded-lg aspect-video flex flex-col items-center justify-center p-8 ${className}`}>
        <div className="text-center max-w-md">
          <div className="text-red-400 text-5xl mb-4">⚠️</div>
          <h3 className="text-xl font-semibold text-text-primary mb-2">
            Unable to load video
          </h3>
          <p className="text-text-secondary mb-6">
            {error}
          </p>
          <div className="flex gap-3 justify-center">
            <Button variant="primary" onClick={retryLoad}>
              Retry
            </Button>
            <Button variant="secondary" onClick={() => window.location.reload()}>
              Refresh Page
            </Button>
          </div>
        </div>
      </div>
    )
  }
  
  // Loading state
  if (!ready) {
    return (
      <div className={`bg-neutral-900 rounded-lg aspect-video relative overflow-hidden ${className}`}>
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
  
  return (
    <div
      ref={containerRef}
      className={`bg-neutral-900 rounded-lg overflow-hidden relative group ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => playing && setShowControls(false)}
    >
      {/* Video Player */}
      <div className="aspect-video w-full">
        <ReactPlayer
            ref={playerRef}
            url={videoUrl}
            width="100%"
            height="100%"
            playing={playing}
            volume={volume}
            muted={muted}
            playbackRate={playbackRate}
            onReady={() => setReady(true)}
            onProgress={handleProgress}
            onDuration={setDuration}
            onError={handleError}
            onEnded={() => {
              setPlaying(false)
              saveProgress(duration, 1.0) // Save completion
              toast.success('Video complete!', 'Great job!')
            }}
            style={{ backgroundColor: '#000' }}
          />
      </div>
      
      {/* Custom Controls Overlay */}
      <div
        className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-4 transition-opacity duration-300 ${
          showControls || !playing ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {/* Progress Bar */}
        <input
          type="range"
          min={0}
          max={0.999999}
          step="any"
          value={played}
          onChange={handleSeekChange}
          onMouseUp={handleSeekMouseUp}
          className="w-full h-1 mb-4 bg-neutral-700 rounded-lg appearance-none cursor-pointer
            [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 
            [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-purple-400 
            [&::-webkit-slider-thumb]:cursor-pointer
            [&::-moz-range-thumb]:w-3 [&::-moz-range-thumb]:h-3 
            [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-purple-400 
            [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:cursor-pointer"
          style={{
            background: `linear-gradient(to right, #8B5CF6 0%, #8B5CF6 ${played * 100}%, #404040 ${played * 100}%, #404040 100%)`
          }}
        />
        
        <div className="flex items-center justify-between gap-4">
          {/* Left Controls */}
          <div className="flex items-center gap-3">
            {/* Play/Pause */}
            <button
              onClick={() => setPlaying(!playing)}
              className="w-10 h-10 flex items-center justify-center rounded-full bg-purple-600 hover:bg-purple-700 transition-colors"
              aria-label={playing ? 'Pause' : 'Play'}
            >
              {playing ? (
                <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                </svg>
              ) : (
                <svg className="w-5 h-5 text-white ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </button>
            
            {/* Volume */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setMuted(!muted)}
                className="text-white hover:text-purple-400 transition-colors"
                aria-label={muted ? 'Unmute' : 'Mute'}
              >
                {muted || volume === 0 ? (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z" />
                  </svg>
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.1}
                value={muted ? 0 : volume}
                onChange={(e) => {
                  setVolume(parseFloat(e.target.value))
                  setMuted(false)
                }}
                className="w-20 h-1 bg-neutral-700 rounded-lg appearance-none cursor-pointer hidden sm:block"
              />
            </div>
            
            {/* Time */}
            <span className="text-sm text-white font-mono">
              {formatTime(playedSeconds)} / {formatTime(duration)}
            </span>
          </div>
          
          {/* Right Controls */}
          <div className="flex items-center gap-3">
            {/* Playback Speed */}
            <select
              value={playbackRate}
              onChange={(e) => setPlaybackRate(parseFloat(e.target.value))}
              className="bg-neutral-800 text-white text-sm rounded px-2 py-1 cursor-pointer hover:bg-neutral-700 transition-colors hidden sm:block"
              aria-label="Playback speed"
            >
              <option value={0.5}>0.5x</option>
              <option value={0.75}>0.75x</option>
              <option value={1}>1x</option>
              <option value={1.25}>1.25x</option>
              <option value={1.5}>1.5x</option>
              <option value={2}>2x</option>
            </select>
            
            {/* Fullscreen */}
            <button
              onClick={toggleFullscreen}
              className="text-white hover:text-purple-400 transition-colors"
              aria-label={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            >
              {fullscreen ? (
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>
      
      {/* Keyboard Shortcuts Hint */}
      <div
        className={`absolute top-4 right-4 bg-black/75 text-white text-xs px-3 py-2 rounded-lg transition-opacity duration-300 ${
          showControls && !playing ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="font-semibold mb-1">Keyboard Shortcuts</div>
        <div className="space-y-0.5 text-text-tertiary">
          <div><kbd className="bg-neutral-700 px-1 rounded">Space</kbd> Play/Pause</div>
          <div><kbd className="bg-neutral-700 px-1 rounded">← →</kbd> Seek ±5s</div>
          <div><kbd className="bg-neutral-700 px-1 rounded">F</kbd> Fullscreen</div>
        </div>
      </div>
    </div>
  )
}
