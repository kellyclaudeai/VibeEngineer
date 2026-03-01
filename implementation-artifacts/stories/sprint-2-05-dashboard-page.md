# Story 2-05: Dashboard Page

**Sprint:** 2  
**Story Points:** 5  
**Priority:** P0  
**Assignee:** Amelia (Dev)  
**Dependencies:** Sprint 1 complete (database schema, design system)  
**Status:** Ready (can run parallel to Story 2-04)  

---

## User Story

As a **VibeEngineer learner**,  
I want to **see all available tracks and my progress at a glance**,  
So that **I can choose what to learn next and track my overall completion**.

---

## Acceptance Criteria

### Functional Requirements

- [ ] **Track cards display** — Dashboard shows 2 track cards (Full-Stack, iOS)
- [ ] **Track metadata shown** — Each card shows title, description, lesson count, difficulty
- [ ] **Progress bars work** — Each card shows completion percentage (e.g., "3/10 lessons, 30%")
- [ ] **Recent lessons section** — Dashboard shows last 5 lessons viewed
- [ ] **Next lesson CTA** — Prominent "Continue Learning" button (resumes last lesson)
- [ ] **Track selection** — User clicks track card, navigates to `/tracks/[slug]`
- [ ] **Empty state** — New user sees "Start your first lesson!" message
- [ ] **Loading state** — Skeleton UI while tracks/progress load

### Non-Functional Requirements

- [ ] **Performance:** Dashboard loads <2 seconds (SSR preferred)
- [ ] **Accessibility:** ARIA labels (`aria-label="Track card: Full-Stack Development"`)
- [ ] **Accessibility:** Keyboard navigation (tab to cards, enter to select)
- [ ] **Responsive:** Cards stack on mobile (<768px), 2-column on tablet/desktop

### Definition of Done

- [ ] Code written and tested locally (dashboard renders, cards clickable)
- [ ] React Query hooks implemented (`useTracks()`, `useUserProgress()`)
- [ ] Design system Card component used
- [ ] Error boundary wraps dashboard page
- [ ] Loading state shows Skeleton UI
- [ ] Manual QA completed (test on Chrome, Safari, iPhone)
- [ ] Merged to main and deployed to staging

---

## Technical Details

### Implementation Approach

**Dashboard Page Component:**
```tsx
// app/dashboard/page.tsx
import { TrackCard } from '@/components/TrackCard';
import { RecentLessons } from '@/components/RecentLessons';
import { useTracks } from '@/hooks/useTracks';
import { useUserProgress } from '@/hooks/useUserProgress';
import { Button } from '@/components/ui/Button';

export default function DashboardPage() {
  const { data: tracks, isLoading: tracksLoading } = useTracks();
  const { data: progress, isLoading: progressLoading } = useUserProgress();
  
  if (tracksLoading || progressLoading) return <DashboardSkeleton />;
  
  // Calculate overall progress
  const totalLessons = tracks.reduce((sum, track) => sum + track.lesson_count, 0);
  const completedLessons = progress?.completed_lessons?.length || 0;
  const percentComplete = Math.round((completedLessons / totalLessons) * 100);
  
  // Get next lesson (last viewed + 1, or first lesson if new user)
  const nextLesson = progress?.last_lesson 
    ? progress.last_lesson.next_lesson_url 
    : '/lessons/intro-to-fullstack';
  
  return (
    <main className="dashboard-page max-w-7xl mx-auto px-4 py-8">
      {/* Hero Section */}
      <section className="hero mb-12">
        <h1 className="text-4xl font-bold mb-4">Welcome back, {user.name}!</h1>
        <p className="text-xl text-gray-600 dark:text-gray-400 mb-6">
          You've completed {completedLessons}/{totalLessons} lessons ({percentComplete}%)
        </p>
        
        {progress?.last_lesson && (
          <Button 
            size="lg" 
            onClick={() => window.location.href = nextLesson}
          >
            Continue Learning →
          </Button>
        )}
      </section>
      
      {/* Track Cards */}
      <section className="tracks mb-12">
        <h2 className="text-2xl font-semibold mb-6">Your Tracks</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {tracks.map((track) => (
            <TrackCard 
              key={track.id} 
              track={track} 
              progress={progress?.tracks[track.id]} 
            />
          ))}
        </div>
      </section>
      
      {/* Recent Lessons */}
      <section className="recent-lessons">
        <h2 className="text-2xl font-semibold mb-6">Recent Lessons</h2>
        <RecentLessons lessons={progress?.recent_lessons || []} />
      </section>
      
      {/* Empty State (New User) */}
      {!progress?.last_lesson && (
        <section className="empty-state text-center py-12">
          <h2 className="text-2xl font-semibold mb-4">Start your first lesson!</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Choose a track to begin your learning journey.
          </p>
          <Button 
            size="lg" 
            onClick={() => window.location.href = '/tracks/full-stack'}
          >
            Start Full-Stack Track
          </Button>
        </section>
      )}
    </main>
  );
}
```

---

### Track Card Component

**TrackCard Component:**
```tsx
// app/components/TrackCard.tsx
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { ChevronRight } from 'lucide-react';

export function TrackCard({ track, progress }: { 
  track: Track; 
  progress?: TrackProgress; 
}) {
  const percentComplete = progress 
    ? Math.round((progress.completed_lessons / track.lesson_count) * 100) 
    : 0;
  
  return (
    <Card 
      className="track-card cursor-pointer hover:shadow-lg transition-shadow"
      onClick={() => window.location.href = `/tracks/${track.slug}`}
    >
      <div className="p-6">
        {/* Track Title */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold">{track.title}</h3>
          <Badge variant={track.difficulty === 'beginner' ? 'success' : 'warning'}>
            {track.difficulty}
          </Badge>
        </div>
        
        {/* Track Description */}
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          {track.description}
        </p>
        
        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {progress?.completed_lessons || 0}/{track.lesson_count} lessons
            </span>
            <span className="text-sm font-medium">{percentComplete}%</span>
          </div>
          <ProgressBar value={percentComplete} max={100} />
        </div>
        
        {/* View Track Link */}
        <div className="flex items-center text-purple-600 dark:text-purple-400">
          <span>View track</span>
          <ChevronRight className="w-4 h-4 ml-1" />
        </div>
      </div>
    </Card>
  );
}
```

---

### Recent Lessons Component

**RecentLessons Component:**
```tsx
// app/components/RecentLessons.tsx
import { Card } from '@/components/ui/Card';
import { Clock } from 'lucide-react';

export function RecentLessons({ lessons }: { lessons: Lesson[] }) {
  if (lessons.length === 0) {
    return (
      <p className="text-gray-600 dark:text-gray-400">
        No recent lessons yet. Start learning!
      </p>
    );
  }
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {lessons.map((lesson) => (
        <Card 
          key={lesson.id}
          className="lesson-card cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => window.location.href = `/lessons/${lesson.slug}`}
        >
          <div className="p-4">
            <h4 className="font-semibold mb-2">{lesson.title}</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
              {lesson.track_title} • {lesson.module_title}
            </p>
            <div className="flex items-center text-xs text-gray-500">
              <Clock className="w-3 h-3 mr-1" />
              <span>{formatLastAccessed(lesson.last_accessed_at)}</span>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
```

---

### React Query Hooks

**Fetch Tracks:**
```ts
// app/hooks/useTracks.ts
import { useQuery } from '@tanstack/react-query';
import { fetchTracks } from '@/lib/api/tracks';

export function useTracks() {
  return useQuery({
    queryKey: ['tracks'],
    queryFn: fetchTracks,
    staleTime: 10 * 60 * 1000, // 10 minutes (tracks change rarely)
  });
}
```

**Fetch User Progress:**
```ts
// app/hooks/useUserProgress.ts (Dashboard-specific)
import { useQuery } from '@tanstack/react-query';
import { fetchUserProgressOverview } from '@/lib/api/progress';

export function useUserProgress() {
  return useQuery({
    queryKey: ['progress', 'overview'],
    queryFn: fetchUserProgressOverview,
    staleTime: 1 * 60 * 1000, // 1 minute (progress changes frequently)
  });
}
```

---

### API Route (Fetch User Progress Overview)

```ts
// app/api/progress/overview/route.ts
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const supabase = createRouteHandlerClient({ cookies });
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  
  // Fetch user progress
  const { data: progress, error } = await supabase
    .from('user_progress')
    .select(`
      lesson_id,
      completed,
      last_accessed_at,
      lessons (id, title, slug, module_title, track_title)
    `)
    .eq('user_id', user.id)
    .order('last_accessed_at', { ascending: false })
    .limit(5);
  
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  
  // Calculate track-level progress
  const tracks = await calculateTrackProgress(user.id);
  
  return NextResponse.json({
    completed_lessons: progress.filter((p) => p.completed),
    recent_lessons: progress,
    last_lesson: progress[0],
    tracks,
  });
}
```

---

### Files to Create/Modify

**New Files:**
- `app/dashboard/page.tsx` — Main dashboard page
- `app/dashboard/loading.tsx` — Skeleton UI for dashboard
- `app/components/TrackCard.tsx` — Track card component
- `app/components/RecentLessons.tsx` — Recent lessons list
- `app/hooks/useTracks.ts` — React Query hook to fetch tracks
- `app/api/progress/overview/route.ts` — API route for progress overview

**Modified Files:**
- `lib/api/progress.ts` — Add `fetchUserProgressOverview()` function
- `lib/api/tracks.ts` — Add `fetchTracks()` function

---

### Testing Strategy

**Manual Testing Steps:**

1. **Dashboard Renders (New User):**
   - Sign up as new user
   - Dashboard loads
   - Hero section shows "Welcome back, [Name]!"
   - "0/20 lessons (0%)" displayed
   - Empty state: "Start your first lesson!" message
   - "Start Full-Stack Track" button visible

2. **Dashboard Renders (Existing User):**
   - Log in as existing user (completed 3 lessons)
   - Dashboard loads
   - Hero section shows "3/20 lessons (15%)"
   - "Continue Learning →" button visible
   - Click button → Navigates to last lesson + 1

3. **Track Cards:**
   - Dashboard shows 2 track cards (Full-Stack, iOS)
   - Each card shows title, description, lesson count, difficulty badge
   - Full-Stack card shows progress bar (e.g., "3/10 lessons, 30%")
   - iOS card shows progress bar (e.g., "0/10 lessons, 0%")
   - Click Full-Stack card → Navigates to `/tracks/full-stack`

4. **Recent Lessons:**
   - Dashboard shows recent lessons section
   - Last 5 lessons displayed (if user has viewed lessons)
   - Each lesson card shows title, track/module, last accessed time
   - Click lesson card → Navigates to `/lessons/[slug]`

5. **Loading States:**
   - Navigate to `/dashboard`
   - Skeleton UI appears for 1-2 seconds
   - Cards load, no layout shift

**Edge Cases to Test:**
- User has no progress → Show empty state
- User completed all lessons → Show "Congratulations!" message
- Recent lessons < 5 → Show all available lessons (don't fail)

---

## UX Reference

**Mockup:** `/planning-artifacts/mockups/dashboard.png`  
- Hero section at top (welcome message, progress summary, CTA button)
- Track cards in 2-column grid (Full-Stack, iOS)
- Recent lessons in 3-column grid (last 5 lessons)

**Design Specs (from UX Design doc, Section 5.1):**
- **Track card background:** `#FFFFFF` (white, light mode), `#1F2937` (gray-800, dark mode)
- **Progress bar color:** `#8B5CF6` (purple-500)
- **Difficulty badge (beginner):** `#10B981` (green-500)
- **Difficulty badge (intermediate):** `#F59E0B` (yellow-500)

---

## Risks & Mitigation

### Risk 1: Progress Calculation Slow (Many Lessons)
**Impact:** Medium — Dashboard loads slowly (>2s)  
**Likelihood:** Low — MVP has 10 lessons per track  
**Mitigation:**
- Cache progress in database (materialized view)
- Use React Query caching (avoid re-fetching)
- Defer complex calculations to background job

### Risk 2: Empty State Confusing (New Users)
**Impact:** Low — New users don't know where to start  
**Likelihood:** Medium — Common UX issue  
**Mitigation:**
- Show clear CTA: "Start Full-Stack Track"
- Add onboarding tooltip: "Choose a track to begin"
- Link to "About" page (explain tracks)

---

## Notes

### Future Enhancements:
- **Achievements** — Show badges earned (e.g., "Completed 10 lessons")
- **Streak counter** — "5-day streak! 🔥"
- **Recommendations** — "Based on your progress, try [Lesson X]"

---

**Estimated Time:** 5-6 hours  
**Complexity:** Medium (React Query, progress calculations)  
**Confidence:** High (requirements clear, design system ready)

**Ready to Start:** ✅ Yes (Sprint 1 complete, can run parallel to Story 2-04)  
**Blockers:** None
