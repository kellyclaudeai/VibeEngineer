# Story 2-03: Progress Sidebar Component

**Sprint:** 2  
**Story Points:** 5  
**Priority:** P0  
**Assignee:** Amelia (Dev)  
**Dependencies:** Sprint 1 complete (database schema, design system)  
**Status:** Ready  

---

## User Story

As a **VibeEngineer learner**,  
I want to **see my lesson progress and navigate between topics**,  
So that **I know what I've completed and can easily jump to the next section**.

---

## Acceptance Criteria

### Functional Requirements

- [ ] **Lesson outline displays** — Sidebar shows lesson structure (sections, topics)
- [ ] **Completion checkboxes work** — User clicks checkbox, topic marked complete
- [ ] **Current lesson highlighted** — Active topic highlighted in sidebar (purple accent)
- [ ] **Next/Previous buttons work** — User clicks "Next Lesson", navigates to next lesson URL
- [ ] **Progress percentage shown** — Displays "3/10 topics complete (30%)"
- [ ] **Optimistic updates** — Checkbox toggles immediately (doesn't wait for server)
- [ ] **Collapsible sections** — User clicks section header, expands/collapses topics
- [ ] **Sticky positioning** — Sidebar scrolls independently from video/editor

### Non-Functional Requirements

- [ ] **Performance:** Sidebar renders <500ms (loads with lesson page)
- [ ] **Accessibility:** ARIA labels present (`aria-label="Lesson progress"`, `role="navigation"`)
- [ ] **Accessibility:** Keyboard navigation works (tab to checkboxes, space to toggle)
- [ ] **Responsive:** Sidebar collapses to drawer on mobile (<1024px width)
- [ ] **Responsive:** Drawer opens on hamburger icon click (mobile)

### Definition of Done

- [ ] Code written and tested locally (sidebar renders, checkboxes toggle)
- [ ] React Query mutation implemented (`useUpdateTopicComplete()`)
- [ ] Design system components used (Checkbox, Button, Badge)
- [ ] Error boundary wraps sidebar component
- [ ] Loading state shows Skeleton UI while progress loads
- [ ] Manual QA completed (test on Chrome, Safari, iPhone)
- [ ] Merged to main and deployed to staging

---

## Technical Details

### Implementation Approach

**Progress Sidebar Component:**
```tsx
// app/components/ProgressSidebar.tsx
import { useState } from 'react';
import { useLesson } from '@/hooks/useLesson';
import { useUserProgress } from '@/hooks/useUserProgress';
import { useUpdateTopicComplete } from '@/hooks/useUpdateTopicComplete';
import { Checkbox } from '@/components/ui/Checkbox';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export function ProgressSidebar({ lessonId }: { lessonId: string }) {
  const { data: lesson, isLoading } = useLesson(lessonId);
  const { data: progress } = useUserProgress(lessonId);
  const updateTopic = useUpdateTopicComplete();
  
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(['intro']) // Expand first section by default
  );
  
  const toggleSection = (sectionId: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(sectionId)) {
        next.delete(sectionId);
      } else {
        next.add(sectionId);
      }
      return next;
    });
  };
  
  const handleToggleComplete = (topicId: string, isComplete: boolean) => {
    // Optimistic update: Toggle immediately
    updateTopic.mutate({ lessonId, topicId, isComplete });
  };
  
  if (isLoading) return <Skeleton className="h-full w-full" />;
  
  const completedCount = progress?.completed_topics?.length || 0;
  const totalCount = lesson?.topics?.length || 0;
  const percentComplete = Math.round((completedCount / totalCount) * 100);
  
  return (
    <aside className="progress-sidebar h-full overflow-y-auto p-6 bg-gray-50 dark:bg-gray-900">
      {/* Progress Header */}
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-2">{lesson.title}</h2>
        <Badge variant="secondary">
          {completedCount}/{totalCount} topics ({percentComplete}%)
        </Badge>
      </div>
      
      {/* Lesson Outline */}
      <nav>
        {lesson.sections.map((section) => (
          <div key={section.id} className="mb-4">
            {/* Section Header (Collapsible) */}
            <button
              onClick={() => toggleSection(section.id)}
              className="flex items-center justify-between w-full text-left font-medium py-2"
            >
              <span>{section.title}</span>
              <ChevronIcon 
                className={expandedSections.has(section.id) ? 'rotate-180' : ''} 
              />
            </button>
            
            {/* Topics List */}
            {expandedSections.has(section.id) && (
              <ul className="ml-4 space-y-2">
                {section.topics.map((topic) => {
                  const isComplete = progress?.completed_topics?.includes(topic.id);
                  const isCurrent = topic.id === lesson.current_topic_id;
                  
                  return (
                    <li 
                      key={topic.id} 
                      className={isCurrent ? 'bg-purple-100 dark:bg-purple-900 rounded p-2' : ''}
                    >
                      <label className="flex items-center gap-2 cursor-pointer">
                        <Checkbox
                          checked={isComplete}
                          onChange={(checked) => handleToggleComplete(topic.id, checked)}
                        />
                        <span className={isComplete ? 'line-through text-gray-500' : ''}>
                          {topic.title}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        ))}
      </nav>
      
      {/* Navigation Buttons */}
      <div className="mt-8 flex flex-col gap-2">
        <Button 
          variant="primary" 
          onClick={() => window.location.href = lesson.next_lesson_url}
          disabled={!lesson.next_lesson_url}
        >
          Next Lesson →
        </Button>
        <Button 
          variant="secondary" 
          onClick={() => window.location.href = lesson.previous_lesson_url}
          disabled={!lesson.previous_lesson_url}
        >
          ← Previous Lesson
        </Button>
      </div>
    </aside>
  );
}
```

---

### Mobile Drawer Implementation

**Responsive Sidebar (Mobile < 1024px):**
```tsx
// app/components/ProgressSidebarDrawer.tsx
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/Sheet';
import { Menu } from 'lucide-react';

export function ProgressSidebarDrawer({ lessonId }: { lessonId: string }) {
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <>
      {/* Mobile: Hamburger Icon */}
      <div className="lg:hidden fixed top-4 right-4 z-50">
        <SheetTrigger asChild>
          <Button 
            size="sm" 
            variant="outline" 
            onClick={() => setIsOpen(true)}
            aria-label="Open lesson progress"
          >
            <Menu className="w-5 h-5" />
          </Button>
        </SheetTrigger>
      </div>
      
      {/* Mobile: Drawer */}
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent side="right" className="w-[300px]">
          <ProgressSidebar lessonId={lessonId} />
        </SheetContent>
      </Sheet>
      
      {/* Desktop: Fixed Sidebar */}
      <div className="hidden lg:block w-[320px] border-l border-gray-200 dark:border-gray-800">
        <ProgressSidebar lessonId={lessonId} />
      </div>
    </>
  );
}
```

---

### React Query Hooks

**Fetch Lesson Outline:**
```ts
// app/hooks/useLesson.ts
import { useQuery } from '@tanstack/react-query';
import { fetchLesson } from '@/lib/api/lessons';

export function useLesson(lessonId: string) {
  return useQuery({
    queryKey: ['lesson', lessonId],
    queryFn: () => fetchLesson(lessonId),
    staleTime: 5 * 60 * 1000, // 5 minutes (lesson content changes rarely)
  });
}
```

**Fetch User Progress:**
```ts
// app/hooks/useUserProgress.ts
import { useQuery } from '@tanstack/react-query';
import { fetchUserProgress } from '@/lib/api/progress';

export function useUserProgress(lessonId: string) {
  return useQuery({
    queryKey: ['progress', lessonId],
    queryFn: () => fetchUserProgress(lessonId),
    staleTime: 1 * 60 * 1000, // 1 minute (progress changes frequently)
  });
}
```

**Update Topic Completion:**
```ts
// app/hooks/useUpdateTopicComplete.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateTopicComplete } from '@/lib/api/progress';

export function useUpdateTopicComplete() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ lessonId, topicId, isComplete }: { 
      lessonId: string; 
      topicId: string; 
      isComplete: boolean;
    }) => updateTopicComplete(lessonId, topicId, isComplete),
    
    // Optimistic update: Toggle checkbox immediately
    onMutate: async ({ lessonId, topicId, isComplete }) => {
      await queryClient.cancelQueries({ queryKey: ['progress', lessonId] });
      
      const previousProgress = queryClient.getQueryData(['progress', lessonId]);
      
      queryClient.setQueryData(['progress', lessonId], (old: any) => {
        const completed_topics = old?.completed_topics || [];
        return {
          ...old,
          completed_topics: isComplete
            ? [...completed_topics, topicId]
            : completed_topics.filter((id: string) => id !== topicId),
        };
      });
      
      return { previousProgress };
    },
    
    // Rollback on error
    onError: (err, variables, context) => {
      queryClient.setQueryData(
        ['progress', variables.lessonId],
        context?.previousProgress
      );
    },
  });
}
```

---

### API Route (Update Topic Completion)

```ts
// app/api/progress/topic/route.ts
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const supabase = createRouteHandlerClient({ cookies });
  const { lessonId, topicId, isComplete } = await request.json();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  
  // Fetch current progress
  const { data: progress } = await supabase
    .from('user_progress')
    .select('completed_topics')
    .eq('user_id', user.id)
    .eq('lesson_id', lessonId)
    .single();
  
  const completed_topics = progress?.completed_topics || [];
  
  // Add or remove topic from completed list
  const updated_topics = isComplete
    ? [...completed_topics, topicId]
    : completed_topics.filter((id: string) => id !== topicId);
  
  // Update database
  const { error } = await supabase
    .from('user_progress')
    .update({ completed_topics: updated_topics })
    .eq('user_id', user.id)
    .eq('lesson_id', lessonId);
  
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
```

---

### Files to Create/Modify

**New Files:**
- `app/components/ProgressSidebar.tsx` — Main sidebar component
- `app/components/ProgressSidebarDrawer.tsx` — Mobile drawer wrapper
- `app/hooks/useLesson.ts` — React Query hook to fetch lesson
- `app/hooks/useUserProgress.ts` — React Query hook to fetch progress
- `app/hooks/useUpdateTopicComplete.ts` — React Query mutation for topic completion
- `app/api/progress/topic/route.ts` — API route to update topic completion

**Modified Files:**
- `app/lessons/[slug]/page.tsx` — Integrate ProgressSidebarDrawer component
- `lib/api/progress.ts` — Add `updateTopicComplete()` API function

---

### Testing Strategy

**Manual Testing Steps:**

1. **Sidebar Renders:**
   - Navigate to `/lessons/intro-to-nextjs`
   - Sidebar appears on right side (desktop)
   - Lesson title displayed at top
   - Progress badge shows "0/5 topics (0%)"

2. **Lesson Outline:**
   - Sidebar shows sections (e.g., "Introduction", "Setup", "Coding")
   - Each section has topics (e.g., "What is Next.js?", "Create Project")
   - First section expanded by default
   - Other sections collapsed

3. **Completion Checkboxes:**
   - Click checkbox next to "What is Next.js?"
   - Checkbox toggles to checked (✓)
   - Topic text shows strikethrough
   - Progress badge updates to "1/5 topics (20%)"
   - Uncheck checkbox → Strikethrough removed, progress updates to "0/5 topics (0%)"

4. **Current Topic Highlight:**
   - Current topic (from URL) highlighted with purple background
   - Other topics have no background

5. **Collapsible Sections:**
   - Click "Setup" section header
   - Section expands, topics appear
   - Click header again → Section collapses, topics hidden

6. **Next/Previous Buttons:**
   - Click "Next Lesson" button
   - Navigates to next lesson URL (e.g., `/lessons/setup-nextjs`)
   - Click "Previous Lesson" button
   - Navigates to previous lesson URL (e.g., `/lessons/intro-to-react`)
   - If no next lesson, button disabled (grayed out)

7. **Mobile Drawer:**
   - Resize browser to <1024px width (or open on iPhone)
   - Sidebar hidden, hamburger icon appears (top-right)
   - Click hamburger icon → Drawer slides in from right
   - Drawer shows full sidebar content
   - Click outside drawer → Drawer closes

**Edge Cases to Test:**
- Lesson has no sections → Show flat topic list
- Lesson has no topics → Show empty state "No topics yet"
- User completes all topics → Progress badge shows "5/5 topics (100%)", confetti animation?
- API call fails → Show error toast, rollback checkbox state

---

## UX Reference

**Mockup:** `/planning-artifacts/mockups/lesson-page.png`  
- Sidebar positioned on right side (desktop, 320px width)
- Sidebar has light background (gray-50 in light mode, gray-900 in dark mode)
- Progress badge at top (purple background, white text)
- Checkboxes aligned left, topics aligned left
- Next/Previous buttons at bottom (full-width)

**Design Specs (from UX Design doc, Section 4.3):**
- **Sidebar width:** `320px` (desktop), `300px` (mobile drawer)
- **Sidebar background:** `#F9FAFB` (gray-50, light mode), `#111827` (gray-900, dark mode)
- **Current topic background:** `#F3E8FF` (purple-100, light mode), `#581C87` (purple-900, dark mode)
- **Checkbox color:** `#8B5CF6` (purple-500, checked state)
- **Progress badge:** `#8B5CF6` background, `#FFFFFF` text

**Prototype:** `/planning-artifacts/prototypes/lesson-page.html`  
- Interactive sidebar demo
- Test checkbox toggle, section collapse

---

## Risks & Mitigation

### Risk 1: Optimistic Updates Fail (Race Condition)
**Impact:** Medium — User sees incorrect progress  
**Likelihood:** Low — React Query handles rollback  
**Mitigation:**
- React Query `onMutate` handles optimistic update
- `onError` callback rolls back to previous state
- Show error toast if mutation fails
- Retry mutation automatically (React Query default: 3 retries)

### Risk 2: Sidebar Too Tall (Scroll Performance)
**Impact:** Low — Laggy scrolling on long lessons (50+ topics)  
**Likelihood:** Low — MVP lessons have <20 topics  
**Mitigation:**
- Use CSS `overflow-y: auto` (native scrolling, performant)
- Virtualize list if >50 topics (defer to Sprint 3)
- Collapse sections by default (reduce visible topics)

### Risk 3: Mobile Drawer Accessibility
**Impact:** Medium — Screen readers don't announce drawer  
**Likelihood:** Medium — Easy to miss ARIA labels  
**Mitigation:**
- Use Radix UI `Sheet` component (built-in accessibility)
- Add `aria-label="Lesson progress drawer"` to drawer
- Add `aria-expanded` to hamburger icon
- Test with VoiceOver (macOS) and TalkBack (Android)

---

## Notes

### Open Questions
- **Q:** Do we need a "Mark all complete" button?  
  **A:** Nice-to-have, defer to Sprint 3. MVP uses individual checkboxes.

- **Q:** Do we need a progress bar (visual bar, not just percentage)?  
  **A:** Yes, add thin purple progress bar below badge (2px height).

- **Q:** Do we need estimated time remaining (e.g., "15 min remaining")?  
  **A:** Nice-to-have, defer to Sprint 3. Requires topic duration metadata.

### Future Enhancements (Post-MVP)
- **"Mark all complete" button** — Batch update all topics
- **Progress bar** — Visual progress bar (thin purple bar below badge)
- **Estimated time** — "15 min remaining" (based on topic durations)
- **Collapse all/Expand all** — Buttons to toggle all sections
- **Search topics** — Filter topics by keyword
- **Keyboard shortcuts** — `Cmd+K` to toggle sidebar (mobile)

### Design System Components to Use
- `Checkbox` — Topic completion checkboxes
- `Button` — Next/Previous buttons
- `Badge` — Progress badge ("3/10 topics (30%)")
- `Sheet` (Radix UI) — Mobile drawer
- `Skeleton` — Loading state

### Related Stories
- **Story 2-04 (Lesson Page Layout):** Integrates ProgressSidebar into 3-column layout
- **Story 2-07 (Progress Tracking API):** Backend API for progress updates
- **Story 3-03 (Paywall Gate):** Free users see limited progress (1 lesson)

---

**Estimated Time:** 5-6 hours  
**Complexity:** Medium (React Query optimistic updates, responsive drawer)  
**Confidence:** High (requirements clear, design system components ready)

**Ready to Start:** ✅ Yes (Sprint 1 complete, design system ready)  
**Blockers:** None
