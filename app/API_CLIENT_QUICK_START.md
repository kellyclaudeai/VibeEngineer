# API Client Quick Start

**🎉 React Query is now integrated!**

## What's New

✅ React Query installed and configured  
✅ QueryClientProvider wraps entire app  
✅ Query hooks for all resources (lessons, tracks, modules, user, progress)  
✅ Mutation hooks for write operations (progress, bookmarks, notes)  
✅ Automatic caching with 5-min stale time, 10-min garbage collection  
✅ Optimistic updates for instant UI feedback  
✅ Request interceptors automatically add auth tokens  
✅ Response interceptors handle errors globally  
✅ React Query Devtools (development only)  
✅ Comprehensive documentation  

## Quick Examples

### Fetch a Lesson

```tsx
import { useLesson } from '@/lib/api/hooks'

function LessonPage({ slug }: { slug: string }) {
  const { data: lesson, isLoading, error } = useLesson(slug)
  
  if (isLoading) return <div>Loading...</div>
  if (error) return <div>Error</div>
  
  return <h1>{lesson.title}</h1>
}
```

### Update Progress

```tsx
import { useUpdateVideoProgress } from '@/lib/api/hooks'

function VideoPlayer({ lessonId }: { lessonId: string }) {
  const updateProgress = useUpdateVideoProgress()
  
  const handleProgress = (timestamp: number, progress: number) => {
    updateProgress.mutate({ lessonId, timestamp, progressPercent: progress })
  }
  
  return <video onTimeUpdate={handleProgress} />
}
```

### Toggle Bookmark (Optimistic Update)

```tsx
import { useAddBookmark, useRemoveBookmark, useBookmarks } from '@/lib/api/hooks'

function BookmarkButton({ lessonId }: { lessonId: string }) {
  const { data: bookmarks } = useBookmarks()
  const addBookmark = useAddBookmark()
  const removeBookmark = useRemoveBookmark()
  
  const isBookmarked = bookmarks?.some(b => b.lesson.id === lessonId)
  
  return (
    <button onClick={() => isBookmarked ? removeBookmark.mutate(lessonId) : addBookmark.mutate(lessonId)}>
      {isBookmarked ? '★' : '☆'}
    </button>
  )
}
```

## Available Hooks

### Query Hooks (Read Operations)

- `useLesson(slug)` - Single lesson by slug
- `useLessons()` - All lessons
- `useLessonAccess(slug)` - Check access to lesson
- `useTracks()` - All tracks
- `useTrack(slug)` - Single track with modules
- `useModules(trackId)` - Modules for track
- `useModule(moduleId)` - Single module with lessons
- `useUser()` - Current user profile
- `useSubscription()` - User's subscription details
- `useUserProgress()` - Overall progress across tracks
- `useLessonProgress(lessonId)` - Progress for specific lesson
- `useBookmarks()` - User's bookmarked lessons
- `useLessonNotes(lessonId)` - Notes for specific lesson
- `useSearchNotes(query)` - Search all notes

### Mutation Hooks (Write Operations)

- `useUpdateVideoProgress()` - Update video watch progress
- `useSubmitExercise()` - Submit exercise answer
- `useCompleteLesson()` - Mark lesson as completed
- `useSaveCodeSnapshot()` - Save code for history
- `useAddBookmark()` - Add bookmark
- `useRemoveBookmark()` - Remove bookmark
- `useUpdateNotes()` - Update/create notes
- `useDeleteNotes()` - Delete notes

## Optimistic Updates

These mutations update UI instantly before server responds:

✅ Video progress updates  
✅ Bookmarks add/remove  
✅ Notes create/update  
✅ Lesson completion  

## Caching

Data is cached automatically:

- **Lessons/Tracks/Modules:** 5-15 minutes
- **User Profile:** 5 minutes
- **Progress:** 1-2 minutes (frequent updates)

## React Query Devtools

In development, open the floating icon in the bottom-right corner to:

- View all cached queries
- See query status (fresh, stale, fetching)
- Manually refetch or invalidate queries
- Debug cache behavior

## Full Documentation

See `docs/API_CLIENT.md` for:

- Complete API reference
- Caching strategy details
- Error handling guide
- Troubleshooting tips
- Advanced usage examples

## Next Steps

1. Refactor existing data fetching to use React Query hooks
2. Replace manual API calls with mutation hooks
3. Remove old loading/error state management (React Query handles it)
4. Test optimistic updates in user flows
5. Monitor React Query Devtools to optimize cache behavior

**Happy coding! 🚀**
