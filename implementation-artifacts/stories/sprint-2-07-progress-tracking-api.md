# Story 2-07: Progress Tracking API

**Sprint:** 2  
**Story Points:** 5  
**Priority:** P0  
**Assignee:** Amelia (Dev)  
**Dependencies:** Story 2-04 (Lesson Page Layout) must complete first  
**Status:** Blocked (waiting on 2-04)  

---

## User Story

As a **VibeEngineer platform**,  
I want to **track user progress across video, code, and exercises**,  
So that **users can resume where they left off and see accurate completion metrics**.

---

## Acceptance Criteria

### Functional Requirements

- [ ] **Update video progress** — API route saves video timestamp to database
- [ ] **Update code progress** — API route saves user's code to database
- [ ] **Mark lesson complete** — API route marks lesson as 100% complete
- [ ] **Update completion timestamp** — `last_accessed_at` and `completed_at` timestamps updated
- [ ] **Calculate track progress** — Aggregate function calculates track/module completion percentage
- [ ] **Calculate module progress** — Aggregate function calculates module completion percentage
- [ ] **Optimistic updates supported** — React Query mutations work with optimistic UI updates
- [ ] **Error handling** — API returns meaningful error messages (400, 401, 500)

### Non-Functional Requirements

- [ ] **Performance:** API response time <200ms (for progress updates)
- [ ] **Performance:** Database indexed (user_id, lesson_id) for fast queries
- [ ] **Reliability:** Retry logic (React Query retries 3 times on failure)
- [ ] **Reliability:** Race condition handling (last-write-wins strategy)
- [ ] **Security:** User can only update their own progress (not other users)
- [ ] **Security:** Auth token validated on every request

### Definition of Done

- [ ] Code written and tested locally (API routes functional)
- [ ] React Query mutations implemented (video, code, completion)
- [ ] Database transactions used (atomic updates)
- [ ] Error handling in place (try/catch, error responses)
- [ ] Manual QA completed (test progress updates, verify database)
- [ ] Merged to main and deployed to staging

---

## Technical Details

### Implementation Approach

**API Routes Overview:**
1. `POST /api/progress/video` — Update video timestamp
2. `POST /api/progress/code` — Update code progress
3. `POST /api/progress/complete` — Mark lesson complete
4. `GET /api/progress/[lessonId]` — Fetch progress for lesson

---

### API Route 1: Update Video Progress

```ts
// app/api/progress/video/route.ts
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const supabase = createRouteHandlerClient({ cookies });
  const { lessonId, timestamp, duration } = await request.json();
  
  // Validate input
  if (!lessonId || timestamp == null) {
    return NextResponse.json(
      { error: 'lessonId and timestamp required' },
      { status: 400 }
    );
  }
  
  // Get authenticated user
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  // Update video progress (upsert)
  const { data, error } = await supabase
    .from('user_progress')
    .upsert({
      user_id: user.id,
      lesson_id: lessonId,
      video_progress: { timestamp, duration },
      last_accessed_at: new Date().toISOString(),
    }, {
      onConflict: 'user_id,lesson_id',
    });
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  
  return NextResponse.json({ success: true, timestamp });
}
```

---

### API Route 2: Update Code Progress

```ts
// app/api/progress/code/route.ts
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const supabase = createRouteHandlerClient({ cookies });
  const { lessonId, exerciseId, code } = await request.json();
  
  // Validate input
  if (!lessonId || !exerciseId || code == null) {
    return NextResponse.json(
      { error: 'lessonId, exerciseId, and code required' },
      { status: 400 }
    );
  }
  
  // Get authenticated user
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  // Fetch existing progress
  const { data: existingProgress } = await supabase
    .from('user_progress')
    .select('code_progress')
    .eq('user_id', user.id)
    .eq('lesson_id', lessonId)
    .single();
  
  // Merge code progress (keep existing exercises)
  const code_progress = {
    ...(existingProgress?.code_progress || {}),
    [exerciseId]: {
      code,
      updated_at: new Date().toISOString(),
    },
  };
  
  // Update code progress (upsert)
  const { error } = await supabase
    .from('user_progress')
    .upsert({
      user_id: user.id,
      lesson_id: lessonId,
      code_progress,
      last_accessed_at: new Date().toISOString(),
    }, {
      onConflict: 'user_id,lesson_id',
    });
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  
  return NextResponse.json({ success: true });
}
```

---

### API Route 3: Mark Lesson Complete

```ts
// app/api/progress/complete/route.ts
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const supabase = createRouteHandlerClient({ cookies });
  const { lessonId, completed } = await request.json();
  
  // Validate input
  if (!lessonId || completed == null) {
    return NextResponse.json(
      { error: 'lessonId and completed required' },
      { status: 400 }
    );
  }
  
  // Get authenticated user
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  // Update completion status
  const { error } = await supabase
    .from('user_progress')
    .upsert({
      user_id: user.id,
      lesson_id: lessonId,
      completed,
      completed_at: completed ? new Date().toISOString() : null,
      last_accessed_at: new Date().toISOString(),
    }, {
      onConflict: 'user_id,lesson_id',
    });
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  
  // Recalculate track/module progress (trigger background job)
  await recalculateProgress(user.id, lessonId);
  
  return NextResponse.json({ success: true, completed });
}
```

---

### API Route 4: Fetch Progress

```ts
// app/api/progress/[lessonId]/route.ts
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { NextResponse } from 'next/server';

export async function GET(
  request: Request,
  { params }: { params: { lessonId: string } }
) {
  const supabase = createRouteHandlerClient({ cookies });
  const { lessonId } = params;
  
  // Get authenticated user
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  // Fetch progress
  const { data, error } = await supabase
    .from('user_progress')
    .select('*')
    .eq('user_id', user.id)
    .eq('lesson_id', lessonId)
    .single();
  
  if (error && error.code !== 'PGRST116') { // PGRST116 = no rows found (ok)
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  
  return NextResponse.json(data || {});
}
```

---

### Progress Calculation Functions

**Recalculate Track/Module Progress:**
```ts
// lib/progress-calculator.ts
import { createClient } from '@supabase/supabase-js';

export async function recalculateProgress(userId: string, lessonId: string) {
  const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY! // Use service role (bypass RLS)
  );
  
  // Get lesson's module and track
  const { data: lesson } = await supabase
    .from('lessons')
    .select('module_id, modules(track_id)')
    .eq('id', lessonId)
    .single();
  
  if (!lesson) return;
  
  const moduleId = lesson.module_id;
  const trackId = lesson.modules.track_id;
  
  // Calculate module progress
  const { data: moduleLessons } = await supabase
    .from('lessons')
    .select('id')
    .eq('module_id', moduleId);
  
  const { data: moduleProgress } = await supabase
    .from('user_progress')
    .select('completed')
    .eq('user_id', userId)
    .in('lesson_id', moduleLessons.map((l) => l.id));
  
  const moduleCompletedCount = moduleProgress.filter((p) => p.completed).length;
  const modulePercentComplete = Math.round(
    (moduleCompletedCount / moduleLessons.length) * 100
  );
  
  // Calculate track progress
  const { data: trackModules } = await supabase
    .from('modules')
    .select('id')
    .eq('track_id', trackId);
  
  const { data: trackLessons } = await supabase
    .from('lessons')
    .select('id')
    .in('module_id', trackModules.map((m) => m.id));
  
  const { data: trackProgress } = await supabase
    .from('user_progress')
    .select('completed')
    .eq('user_id', userId)
    .in('lesson_id', trackLessons.map((l) => l.id));
  
  const trackCompletedCount = trackProgress.filter((p) => p.completed).length;
  const trackPercentComplete = Math.round(
    (trackCompletedCount / trackLessons.length) * 100
  );
  
  // Update user_progress_summary table (materialized view)
  await supabase
    .from('user_progress_summary')
    .upsert({
      user_id: userId,
      module_id: moduleId,
      module_percent_complete: modulePercentComplete,
      track_id: trackId,
      track_percent_complete: trackPercentComplete,
      updated_at: new Date().toISOString(),
    }, {
      onConflict: 'user_id,module_id',
    });
}
```

---

### React Query Mutations

**Update Video Progress:**
```ts
// app/hooks/useUpdateVideoProgress.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';

export function useUpdateVideoProgress() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ lessonId, timestamp }: { lessonId: string; timestamp: number }) =>
      fetch('/api/progress/video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lessonId, timestamp }),
      }).then((res) => res.json()),
    
    onSuccess: (data, variables) => {
      // Invalidate progress cache
      queryClient.invalidateQueries({ queryKey: ['progress', variables.lessonId] });
    },
  });
}
```

**Update Code Progress:**
```ts
// app/hooks/useUpdateCodeProgress.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';

export function useUpdateCodeProgress() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ 
      lessonId, 
      exerciseId, 
      code 
    }: { 
      lessonId: string; 
      exerciseId: string; 
      code: string;
    }) =>
      fetch('/api/progress/code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lessonId, exerciseId, code }),
      }).then((res) => res.json()),
    
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['progress', variables.lessonId] });
    },
  });
}
```

**Mark Lesson Complete:**
```ts
// app/hooks/useMarkLessonComplete.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';

export function useMarkLessonComplete() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ lessonId, completed }: { lessonId: string; completed: boolean }) =>
      fetch('/api/progress/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lessonId, completed }),
      }).then((res) => res.json()),
    
    // Optimistic update
    onMutate: async ({ lessonId, completed }) => {
      await queryClient.cancelQueries({ queryKey: ['progress', lessonId] });
      
      const previousProgress = queryClient.getQueryData(['progress', lessonId]);
      
      queryClient.setQueryData(['progress', lessonId], (old: any) => ({
        ...old,
        completed,
        completed_at: completed ? new Date().toISOString() : null,
      }));
      
      return { previousProgress };
    },
    
    // Rollback on error
    onError: (err, variables, context) => {
      queryClient.setQueryData(
        ['progress', variables.lessonId],
        context?.previousProgress
      );
    },
    
    // Invalidate track/module progress
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['progress'] });
      queryClient.invalidateQueries({ queryKey: ['tracks'] });
      queryClient.invalidateQueries({ queryKey: ['modules'] });
    },
  });
}
```

---

### Database Schema (Sprint 1 Already Created)

**user_progress Table (Reference):**
```sql
CREATE TABLE user_progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  lesson_id UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  completed BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMPTZ,
  last_accessed_at TIMESTAMPTZ DEFAULT NOW(),
  video_progress JSONB DEFAULT '{}'::jsonb, -- { "timestamp": 145.5, "duration": 600 }
  code_progress JSONB DEFAULT '{}'::jsonb,  -- { "exercise-1": { "code": "...", "updated_at": "..." } }
  completed_topics TEXT[] DEFAULT '{}',     -- ["topic-1", "topic-2"]
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, lesson_id)
);

-- Indexes (Sprint 1 already created)
CREATE INDEX idx_user_progress_user_id ON user_progress(user_id);
CREATE INDEX idx_user_progress_lesson_id ON user_progress(lesson_id);
CREATE INDEX idx_user_progress_completed ON user_progress(completed);
```

---

### Files to Create/Modify

**New Files:**
- `app/api/progress/video/route.ts` — Update video progress
- `app/api/progress/code/route.ts` — Update code progress
- `app/api/progress/complete/route.ts` — Mark lesson complete
- `app/api/progress/[lessonId]/route.ts` — Fetch progress
- `lib/progress-calculator.ts` — Recalculate track/module progress
- `app/hooks/useUpdateVideoProgress.ts` — React Query mutation
- `app/hooks/useUpdateCodeProgress.ts` — React Query mutation
- `app/hooks/useMarkLessonComplete.ts` — React Query mutation

**Modified Files:**
- `lib/api/progress.ts` — Add API client functions

---

### Testing Strategy

**Manual Testing Steps:**

1. **Update Video Progress:**
   - Watch video for 30 seconds
   - Check database: `SELECT video_progress FROM user_progress WHERE lesson_id = '...'`
   - Verify: `video_progress = {"timestamp": 30, "duration": 600}`
   - Refresh page → Video resumes at 30 seconds

2. **Update Code Progress:**
   - Write code in editor: `console.log('Hello');`
   - Wait 10 seconds (auto-save triggers)
   - Check database: `SELECT code_progress FROM user_progress`
   - Verify: Code saved correctly

3. **Mark Lesson Complete:**
   - Click "Mark Complete" button
   - Check database: `SELECT completed, completed_at FROM user_progress`
   - Verify: `completed = TRUE`, `completed_at = NOW()`
   - Dashboard shows "4/10 lessons (40%)" (updated)

4. **Optimistic Updates:**
   - Toggle completion checkbox (Progress Sidebar)
   - Checkbox toggles immediately (doesn't wait for API)
   - If API fails → Checkbox reverts to previous state

5. **Race Condition Handling:**
   - Open lesson in 2 tabs
   - Watch video in Tab 1 (timestamp: 30s)
   - Watch video in Tab 2 (timestamp: 60s)
   - Check database → Last write wins (timestamp: 60s)

**Edge Cases to Test:**
- User not authenticated → API returns 401
- Invalid lesson ID → API returns 400
- Network failure → React Query retries 3 times
- Database down → API returns 500, user sees error toast

---

## UX Reference

**No direct UX mockup** (backend API story), but affects:
- **Video Player:** Progress auto-saves (Story 2-01)
- **Code Editor:** Code auto-saves (Story 2-02)
- **Progress Sidebar:** Checkboxes toggle completion (Story 2-03)
- **Dashboard:** Progress bars update (Story 2-05)

---

## Risks & Mitigation

### Risk 1: Race Conditions (Multiple Tabs)
**Impact:** Medium — Progress overwrites incorrectly  
**Likelihood:** Low — Rare edge case  
**Mitigation:**
- Use database transactions (`BEGIN ... COMMIT`)
- Last-write-wins strategy (timestamp determines winner)
- Add `updated_at` column (optimistic locking)

### Risk 2: Database Writes Too Frequent (Performance)
**Impact:** Medium — High database load  
**Likelihood:** Low — Debounced to 5-10 seconds  
**Mitigation:**
- Debounce video progress updates (5 seconds)
- Debounce code progress updates (10 seconds)
- Use database connection pooling (Supabase default)

### Risk 3: Progress Calculation Slow (Many Lessons)
**Impact:** Low — Recalculate function times out  
**Likelihood:** Low — MVP has 10-20 lessons per track  
**Mitigation:**
- Use materialized view (`user_progress_summary`)
- Defer complex calculations to background job (Supabase Edge Functions)
- Cache track/module progress (React Query, 5 min TTL)

---

## Notes

### Future Enhancements:
- **Webhooks** — Notify external systems when lesson completed (Zapier integration)
- **Analytics** — Track average video watch time, completion rates
- **Badges/Achievements** — Unlock badge when track completed

---

**Estimated Time:** 5-6 hours  
**Complexity:** Medium (Database transactions, optimistic updates)  
**Confidence:** High (requirements clear, database schema ready)

**Ready to Start:** ❌ Blocked (waiting on Story 2-04: Lesson Page Layout)  
**Blockers:** Story 2-04 must complete first (integrates video player, code editor, sidebar)
