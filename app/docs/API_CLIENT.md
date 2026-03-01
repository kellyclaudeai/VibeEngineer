# API Client Documentation

**Version:** 1.0  
**Last Updated:** 2026-02-28  
**Author:** Development Team  

## Overview

The VibeEngineer API client provides a comprehensive, type-safe interface for interacting with the backend API. Built on React Query, it offers automatic caching, optimistic updates, and global error handling.

## Table of Contents

1. [Architecture](#architecture)
2. [Installation](#installation)
3. [Core Concepts](#core-concepts)
4. [Query Hooks](#query-hooks)
5. [Mutation Hooks](#mutation-hooks)
6. [Caching Strategy](#caching-strategy)
7. [Optimistic Updates](#optimistic-updates)
8. [Error Handling](#error-handling)
9. [Usage Examples](#usage-examples)
10. [Troubleshooting](#troubleshooting)

---

## Architecture

### Components

```
lib/api/
├── queryClient.ts          # React Query configuration
├── client.ts               # API request wrapper (fetch + auth)
├── cacheInvalidation.ts    # Cache invalidation rules
├── errorHandler.ts         # Global error handling
└── hooks/
    ├── useLessons.ts       # Lesson query hooks
    ├── useTracks.ts        # Track query hooks
    ├── useModules.ts       # Module query hooks
    ├── useUser.ts          # User profile hooks
    ├── useProgress.ts      # Progress query hooks
    ├── useProgressMutations.ts    # Progress mutation hooks
    ├── useBookmarkMutations.ts    # Bookmark mutation hooks
    └── useNoteMutations.ts        # Note mutation hooks
```

### Data Flow

```
Component → Query Hook → API Client → Supabase Auth → Backend API
                ↓
         React Query Cache
                ↓
          Component Re-renders
```

---

## Installation

React Query is already installed and configured. To use the API client:

```tsx
import { useLesson } from '@/lib/api/hooks/useLessons'

function MyComponent() {
  const { data, isLoading, error } = useLesson('react-state-management')
  // ...
}
```

---

## Core Concepts

### 1. Query Keys

React Query uses query keys to identify cached data. Our conventions:

```typescript
// Single resource
['lesson', slug]           // Lesson by slug
['user']                   // Current user
['subscription']           // User's subscription

// Collection
['lessons']                // All lessons
['tracks']                 // All tracks
['bookmarks']              // User's bookmarks

// Related resources
['lessonProgress', lessonId]   // Progress for specific lesson
['modules', trackId]           // Modules for specific track
```

### 2. Stale Time

How long data is considered "fresh" before refetching:

| Resource | Stale Time | Reason |
|----------|-----------|--------|
| Lessons, Tracks, Modules | 5-15 min | Rarely changes |
| User Profile | 5 min | Infrequent updates |
| Progress | 1-2 min | Frequent updates during learning |
| Lesson Access | 2 min | Subscription status may change |

### 3. Automatic Retries

- **Queries:** Retry 3 times on 5xx errors and network failures
- **Mutations:** Retry 1 time (safer for write operations)
- **No retry:** 4xx errors (client errors like 401, 403)

---

## Query Hooks

### Lessons

#### `useLesson(slug: string)`

Fetch a single lesson by slug.

```tsx
import { useLesson } from '@/lib/api/hooks/useLessons'

function LessonPage({ slug }: { slug: string }) {
  const { data: lesson, isLoading, error } = useLesson(slug)
  
  if (isLoading) return <div>Loading...</div>
  if (error) return <div>Error loading lesson</div>
  
  return <h1>{lesson.title}</h1>
}
```

**Returns:**
- `data`: Lesson object (or `undefined` if loading/error)
- `isLoading`: Boolean indicating loading state
- `error`: Error object if request failed
- `isFetching`: True if background refetch in progress

#### `useLessons()`

Fetch all lessons (summary view).

```tsx
const { data: lessons } = useLessons()
```

#### `useLessonAccess(slug: string)`

Check if user has access to a lesson.

```tsx
const { data: access } = useLessonAccess('react-hooks')
// access.hasAccess: boolean
// access.reason: 'free_lesson' | 'premium_subscription' | 'locked'
```

### Tracks

#### `useTracks()`

Fetch all tracks.

```tsx
import { useTracks } from '@/lib/api/hooks/useTracks'

const { data: tracks } = useTracks()
// tracks: Track[]
```

#### `useTrack(slug: string)`

Fetch single track with modules and lessons.

```tsx
const { data: track } = useTrack('full-stack')
// track: TrackWithModules (includes modules, user progress)
```

### Modules

#### `useModules(trackId: string)`

Fetch all modules for a track.

```tsx
const { data: modules } = useModules('full-stack')
```

#### `useModule(moduleId: string)`

Fetch single module with lessons.

```tsx
const { data: module } = useModule(moduleId)
```

### User

#### `useUser()`

Fetch current user profile.

```tsx
import { useUser } from '@/lib/api/hooks/useUser'

const { data: user } = useUser()
// user.role: 'free' | 'premium' | 'admin'
// user.subscriptionStatus: 'active' | 'canceled' | ...
```

#### `useSubscription()`

Fetch user's subscription details.

```tsx
const { data: subscription } = useSubscription()
// subscription.status: 'active' | 'canceled' | null
// subscription.plan: 'monthly' | 'annual' | null
```

### Progress

#### `useUserProgress()`

Fetch user's overall progress across all tracks.

```tsx
import { useUserProgress } from '@/lib/api/hooks/useProgress'

const { data: progress } = useUserProgress()
// progress.tracks: Array<{ trackId, lessonsCompleted, percentComplete }>
// progress.streak: { current, longest, lastActivityDate }
```

#### `useLessonProgress(lessonId: string)`

Fetch progress for a specific lesson.

```tsx
const { data: progress } = useLessonProgress(lessonId)
// progress.status: 'not_started' | 'in_progress' | 'completed'
// progress.videoProgress: number (0-100)
// progress.exercisesCompleted: number
```

---

## Mutation Hooks

### Progress Mutations

#### `useUpdateVideoProgress()`

Update video watch progress (with optimistic updates).

```tsx
import { useUpdateVideoProgress } from '@/lib/api/hooks/useProgressMutations'

function VideoPlayer({ lessonId }: { lessonId: string }) {
  const updateProgress = useUpdateVideoProgress()
  
  const handleProgress = (timestamp: number, progress: number) => {
    updateProgress.mutate({
      lessonId,
      timestamp,
      progressPercent: progress,
    })
  }
  
  // ...
}
```

**Features:**
- ✅ Optimistic UI update (instant feedback)
- ✅ Automatic rollback on error
- ✅ Cache invalidation after success

#### `useSubmitExercise()`

Submit exercise answer and get grading result.

```tsx
const submitExercise = useSubmitExercise()

const handleSubmit = (answer: string) => {
  submitExercise.mutate(
    {
      lessonId,
      exerciseId,
      answer,
      language: 'javascript',
    },
    {
      onSuccess: (result) => {
        if (result.passed) {
          console.log('Exercise passed!', result.score)
        } else {
          console.log('Try again:', result.feedback)
        }
      },
    }
  )
}
```

#### `useCompleteLesson()`

Mark lesson as completed.

```tsx
const completeLesson = useCompleteLesson()

completeLesson.mutate(lessonId, {
  onSuccess: (result) => {
    // result.achievements: Array<Achievement> (if any unlocked)
  },
})
```

#### `useSaveCodeSnapshot()`

Save code snapshot for history.

```tsx
const saveCode = useSaveCodeSnapshot()

saveCode.mutate({
  lessonId,
  code: editorContent,
  language: 'typescript',
  filename: 'index.ts',
})
```

### Bookmark Mutations

#### `useAddBookmark()`

Add bookmark with optimistic update.

```tsx
import { useAddBookmark } from '@/lib/api/hooks/useBookmarkMutations'

const addBookmark = useAddBookmark()

addBookmark.mutate(lessonId)
```

#### `useRemoveBookmark()`

Remove bookmark with optimistic update.

```tsx
const removeBookmark = useRemoveBookmark()

removeBookmark.mutate(lessonId)
```

#### `useBookmarks()`

Fetch all user bookmarks.

```tsx
const { data: bookmarks } = useBookmarks()
// bookmarks: Array<{ lesson: LessonSummary, bookmarkedAt: string }>
```

### Note Mutations

#### `useUpdateNotes()`

Update/create notes for a lesson.

```tsx
import { useUpdateNotes } from '@/lib/api/hooks/useNoteMutations'

const updateNotes = useUpdateNotes()

updateNotes.mutate({
  lessonId,
  content: noteContent,
})
```

#### `useDeleteNotes()`

Delete notes for a lesson.

```tsx
const deleteNotes = useDeleteNotes()

deleteNotes.mutate(lessonId)
```

#### `useLessonNotes(lessonId: string)`

Fetch notes for a specific lesson.

```tsx
const { data: notes } = useLessonNotes(lessonId)
// notes: { content: string, updatedAt: string } | null
```

#### `useSearchNotes(query: string)`

Search all notes (only searches if query >= 3 chars).

```tsx
const { data: results } = useSearchNotes(searchQuery)
// results: Array<{ lesson, noteContent, matchedSnippet }>
```

---

## Caching Strategy

### Automatic Caching

React Query automatically caches all query results. Cache is shared across components:

```tsx
// Component A
const { data } = useLesson('react-hooks') // Fetches from API

// Component B (mounted later)
const { data } = useLesson('react-hooks') // Returns from cache (no API call)
```

### Cache Invalidation

After mutations, React Query automatically invalidates related queries:

```typescript
// Example: When video progress updates
useUpdateVideoProgress() → Invalidates:
  - ['lessonProgress', lessonId]
  - ['userProgress']

// Example: When lesson completed
useCompleteLesson() → Invalidates:
  - ['lessonProgress', lessonId]
  - ['userProgress']
  - ['tracks']
  - ['modules']
```

### Manual Cache Invalidation

If needed, you can manually invalidate queries:

```tsx
import { useQueryClient } from '@tanstack/react-query'

const queryClient = useQueryClient()

// Invalidate specific query
queryClient.invalidateQueries({ queryKey: ['lesson', slug] })

// Invalidate all lesson queries
queryClient.invalidateQueries({ queryKey: ['lesson'] })

// Refetch all active queries
queryClient.refetchQueries()
```

### Cache Persistence

Cache is memory-only (not persisted to localStorage by default). Cache is reset on:
- Page refresh
- App restart
- Garbage collection (after 10 minutes of inactivity)

---

## Optimistic Updates

Optimistic updates provide instant UI feedback by updating the cache before the server responds.

### How It Works

```typescript
1. User clicks "Add Bookmark"
2. Cache immediately updated (bookmark appears in UI)
3. API request sent to server
4. If successful: Cache stays updated
5. If error: Cache rolled back to previous state
```

### Example: Bookmark Toggle

```tsx
function BookmarkButton({ lessonId }: { lessonId: string }) {
  const { data: bookmarks } = useBookmarks()
  const addBookmark = useAddBookmark()
  const removeBookmark = useRemoveBookmark()
  
  const isBookmarked = bookmarks?.some(b => b.lesson.id === lessonId)
  
  const handleToggle = () => {
    if (isBookmarked) {
      removeBookmark.mutate(lessonId)
    } else {
      addBookmark.mutate(lessonId)
    }
  }
  
  return (
    <button onClick={handleToggle}>
      {isBookmarked ? '★' : '☆'} Bookmark
    </button>
  )
}
```

**Result:** Bookmark icon toggles instantly, no loading spinner needed.

### Which Mutations Use Optimistic Updates?

| Mutation | Optimistic? | Reason |
|----------|-------------|--------|
| `useUpdateVideoProgress()` | ✅ Yes | Frequent updates, low risk |
| `useAddBookmark()` | ✅ Yes | Instant feedback expected |
| `useRemoveBookmark()` | ✅ Yes | Instant feedback expected |
| `useUpdateNotes()` | ✅ Yes | Notes should save instantly |
| `useCompleteLesson()` | ✅ Yes | Immediate completion feedback |
| `useSubmitExercise()` | ❌ No | Requires server validation |

---

## Error Handling

### Automatic Error Handling

All API errors are automatically handled:

```typescript
// Error interceptor in client.ts
apiRequest() → Error → handleApiError() → Toast notification + Logging
```

### Error Types

| Status | Code | User Message | Action |
|--------|------|--------------|--------|
| 401 | UNAUTHORIZED | "Session expired" | Redirect to /login |
| 403 | FORBIDDEN | "Access denied" | Show paywall modal |
| 404 | NOT_FOUND | "Not found" | Show error message |
| 422 | VALIDATION_ERROR | "Invalid input" | Show validation errors |
| 429 | RATE_LIMIT | "Too many requests" | Retry with backoff |
| 5xx | SERVER_ERROR | "Server error" | Retry automatically |

### Custom Error Handling

Override default error handling with `onError` callback:

```tsx
const updateProgress = useUpdateVideoProgress()

updateProgress.mutate(
  { lessonId, timestamp, progressPercent },
  {
    onError: (error) => {
      // Custom error handling
      console.error('Failed to update progress:', error)
      // Don't show toast, handle silently
    },
  }
)
```

### Network Errors

Network errors are automatically detected and handled:

```typescript
// Offline detection
if (navigator.onLine === false) {
  toast.error('You are offline', 'Please check your connection')
}

// Automatic retry on reconnect
window.addEventListener('online', () => {
  queryClient.refetchQueries()
})
```

---

## Usage Examples

### Example 1: Lesson Page with Progress Tracking

```tsx
'use client'

import { useLesson } from '@/lib/api/hooks/useLessons'
import { useLessonProgress, useUpdateVideoProgress } from '@/lib/api/hooks/useProgress'

export default function LessonPage({ params }: { params: { slug: string } }) {
  const { data: lesson, isLoading } = useLesson(params.slug)
  const { data: progress } = useLessonProgress(lesson?.id || '')
  const updateProgress = useUpdateVideoProgress()
  
  const handleVideoProgress = (timestamp: number, percent: number) => {
    if (!lesson) return
    
    updateProgress.mutate({
      lessonId: lesson.id,
      timestamp,
      progressPercent: percent,
    })
  }
  
  if (isLoading) return <div>Loading...</div>
  if (!lesson) return <div>Lesson not found</div>
  
  return (
    <div>
      <h1>{lesson.title}</h1>
      <p>Progress: {progress?.videoProgress || 0}%</p>
      <VideoPlayer
        videoUrl={lesson.videoUrl}
        onProgress={handleVideoProgress}
      />
    </div>
  )
}
```

### Example 2: Dashboard with User Progress

```tsx
'use client'

import { useUserProgress } from '@/lib/api/hooks/useProgress'
import { useTracks } from '@/lib/api/hooks/useTracks'

export default function Dashboard() {
  const { data: progress } = useUserProgress()
  const { data: tracks } = useTracks()
  
  return (
    <div>
      <h1>Your Learning Journey</h1>
      
      <div className="streak">
        Current Streak: {progress?.streak.current} days 🔥
      </div>
      
      <div className="tracks">
        {progress?.tracks.map(track => (
          <div key={track.trackId}>
            <h2>{track.trackTitle}</h2>
            <progress value={track.percentComplete} max={100} />
            <p>{track.lessonsCompleted} / {track.totalLessons} lessons</p>
          </div>
        ))}
      </div>
    </div>
  )
}
```

### Example 3: Exercise Submission

```tsx
'use client'

import { useState } from 'react'
import { useSubmitExercise } from '@/lib/api/hooks/useProgressMutations'
import { CodeEditor } from '@/components/CodeEditor'

export default function ExerciseInterface({ lessonId, exercise }: Props) {
  const [code, setCode] = useState(exercise.starterCode)
  const submitExercise = useSubmitExercise()
  
  const handleSubmit = () => {
    submitExercise.mutate(
      {
        lessonId,
        exerciseId: exercise.id,
        answer: code,
        language: exercise.language,
      },
      {
        onSuccess: (result) => {
          if (result.passed) {
            // Show celebration animation
            confetti()
          }
        },
      }
    )
  }
  
  return (
    <div>
      <h2>{exercise.title}</h2>
      <CodeEditor value={code} onChange={setCode} />
      
      <button onClick={handleSubmit} disabled={submitExercise.isPending}>
        {submitExercise.isPending ? 'Submitting...' : 'Submit'}
      </button>
      
      {submitExercise.data && (
        <div className={submitExercise.data.passed ? 'success' : 'error'}>
          <p>{submitExercise.data.feedback}</p>
          <p>Score: {submitExercise.data.score}%</p>
        </div>
      )}
    </div>
  )
}
```

### Example 4: Bookmarks with Optimistic Updates

```tsx
'use client'

import { useBookmarks, useAddBookmark, useRemoveBookmark } from '@/lib/api/hooks/useBookmarkMutations'

export default function BookmarksPage() {
  const { data: bookmarks, isLoading } = useBookmarks()
  const removeBookmark = useRemoveBookmark()
  
  if (isLoading) return <div>Loading bookmarks...</div>
  
  return (
    <div>
      <h1>Your Bookmarks</h1>
      {bookmarks?.map(bookmark => (
        <div key={bookmark.lesson.id}>
          <h2>{bookmark.lesson.title}</h2>
          <button onClick={() => removeBookmark.mutate(bookmark.lesson.id)}>
            Remove
          </button>
        </div>
      ))}
    </div>
  )
}
```

---

## Troubleshooting

### Issue: Data not updating after mutation

**Cause:** Cache not being invalidated.

**Solution:** Check mutation's `onSettled` callback invalidates correct queries:

```tsx
onSettled: (data, error, variables) => {
  queryClient.invalidateQueries({ queryKey: ['lesson', variables.lessonId] })
}
```

### Issue: Stale data showing after refresh

**Cause:** Stale time too high, data not refetching.

**Solution:** Lower stale time or manually refetch:

```tsx
const { data, refetch } = useLesson(slug)

useEffect(() => {
  refetch() // Force refetch on mount
}, [])
```

### Issue: Too many API calls

**Cause:** Multiple components using same hook with low stale time.

**Solution:** Increase stale time in query configuration:

```tsx
useQuery({
  queryKey: ['lesson', slug],
  queryFn: () => fetchLesson(slug),
  staleTime: 10 * 60 * 1000, // 10 minutes instead of 5
})
```

### Issue: Optimistic update not working

**Cause:** Query key mismatch or mutation not returning context.

**Solution:** Ensure `onMutate` returns context object:

```tsx
onMutate: async (variables) => {
  await queryClient.cancelQueries({ queryKey: ['data'] })
  const previousData = queryClient.getQueryData(['data'])
  
  queryClient.setQueryData(['data'], newData)
  
  return { previousData } // Must return context for rollback
}
```

### Issue: "Query data cannot be undefined"

**Cause:** Using query data before it's loaded.

**Solution:** Check `isLoading` or use optional chaining:

```tsx
const { data, isLoading } = useLesson(slug)

if (isLoading) return <Loading />
if (!data) return <NotFound />

// Safe to use data here
return <h1>{data.title}</h1>
```

### Debugging with React Query Devtools

Open React Query Devtools (bottom-right corner in development):

- View all cached queries
- See query status (fresh, stale, fetching)
- Inspect query data
- Manually refetch or invalidate queries
- Track mutation history

---

## Best Practices

### 1. Always handle loading and error states

```tsx
const { data, isLoading, error } = useLesson(slug)

if (isLoading) return <Loading />
if (error) return <Error message={error.message} />
if (!data) return <NotFound />

return <Lesson data={data} />
```

### 2. Use enabled option to prevent unnecessary fetches

```tsx
const { data } = useLesson(slug, { enabled: !!slug && isAuthenticated })
```

### 3. Batch multiple mutations together

```tsx
const updateProgress = useUpdateVideoProgress()
const saveCode = useSaveCodeSnapshot()

// Instead of calling separately, batch with Promise.all
await Promise.all([
  updateProgress.mutateAsync({ ... }),
  saveCode.mutateAsync({ ... }),
])
```

### 4. Prefetch data for faster navigation

```tsx
const queryClient = useQueryClient()

const prefetchLesson = (slug: string) => {
  queryClient.prefetchQuery({
    queryKey: ['lesson', slug],
    queryFn: () => fetchLesson(slug),
  })
}

// On hover or before navigation
<Link href={`/lessons/${slug}`} onMouseEnter={() => prefetchLesson(slug)}>
  {lesson.title}
</Link>
```

### 5. Use mutation callbacks for complex workflows

```tsx
const completeLesson = useCompleteLesson()

completeLesson.mutate(lessonId, {
  onSuccess: (data) => {
    // Show achievements
    data.achievements?.forEach(showAchievement)
    
    // Navigate to next lesson
    router.push(`/lessons/${nextLessonSlug}`)
  },
  onError: (error) => {
    // Handle error
    console.error(error)
  },
  onSettled: () => {
    // Always runs (success or error)
    analytics.track('lesson_completion_attempted')
  },
})
```

---

## Additional Resources

- [React Query Documentation](https://tanstack.com/query/latest)
- [Architecture Document](../planning-artifacts/architecture.md)
- [Error Handling Guide](../ERROR_HANDLING_QUICK_START.md)
- [API Routes Documentation](./API_ROUTES.md)

---

**Questions?** Contact the development team or check the GitHub issues.
