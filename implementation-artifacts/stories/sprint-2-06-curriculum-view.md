# Story 2-06: Curriculum View

**Sprint:** 2  
**Story Points:** 5  
**Priority:** P0  
**Assignee:** Amelia (Dev)  
**Dependencies:** Sprint 1 complete (database schema, design system)  
**Status:** Ready (can run parallel to Stories 2-04, 2-05)  

---

## User Story

As a **VibeEngineer learner**,  
I want to **browse all lessons in a track organized by modules**,  
So that **I can see the course structure and jump to any lesson**.

---

## Acceptance Criteria

### Functional Requirements

- [ ] **Module accordion displays** — Curriculum shows modules as collapsible sections
- [ ] **Lesson cards render** — Each module expands to show lesson cards
- [ ] **Lesson metadata shown** — Each card shows title, duration, difficulty, completion status
- [ ] **Filter by track** — User selects "Full-Stack" or "iOS" from dropdown, filters lessons
- [ ] **Search lessons** — User types in search box, lessons filtered by title/topic (debounced 300ms)
- [ ] **Completion indicators** — Completed lessons show checkmark icon, in-progress lessons show progress bar
- [ ] **Locked lessons** — Free users see padlock icon on premium lessons (paywall)
- [ ] **Click to navigate** — User clicks lesson card, navigates to `/lessons/[slug]`

### Non-Functional Requirements

- [ ] **Performance:** Curriculum view loads <2 seconds (SSR preferred)
- [ ] **Performance:** Search debounced (300ms delay to avoid excessive API calls)
- [ ] **Accessibility:** ARIA labels (`aria-label="Module: Introduction"`)
- [ ] **Accessibility:** Keyboard navigation (tab to cards, enter to select)
- [ ] **Responsive:** Cards stack on mobile (<768px), 2-column on tablet, 3-column on desktop

### Definition of Done

- [ ] Code written and tested locally (curriculum renders, accordion works)
- [ ] React Query hooks implemented (`useModules()`, `useLessons()`)
- [ ] Design system Accordion component used
- [ ] Error boundary wraps curriculum page
- [ ] Loading state shows Skeleton UI
- [ ] Manual QA completed (test on Chrome, Safari, iPhone)
- [ ] Merged to main and deployed to staging

---

## Technical Details

### Implementation Approach

**Curriculum View Page:**
```tsx
// app/tracks/[slug]/page.tsx
import { ModuleAccordion } from '@/components/ModuleAccordion';
import { LessonCard } from '@/components/LessonCard';
import { useModules } from '@/hooks/useModules';
import { useLessons } from '@/hooks/useLessons';
import { useState } from 'react';

export default function CurriculumView({ params }: { params: { slug: string } }) {
  const { data: modules, isLoading } = useModules(params.slug);
  const { data: lessons } = useLessons(params.slug);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTrack, setSelectedTrack] = useState(params.slug);
  
  // Debounced search (300ms delay)
  const debouncedSearch = useDebouncedCallback(setSearchQuery, 300);
  
  // Filter lessons by search query
  const filteredLessons = lessons?.filter((lesson) =>
    lesson.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lesson.description.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  if (isLoading) return <CurriculumSkeleton />;
  
  return (
    <main className="curriculum-view max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <section className="header mb-8">
        <h1 className="text-4xl font-bold mb-4">{modules[0]?.track_title} Curriculum</h1>
        <p className="text-xl text-gray-600 dark:text-gray-400 mb-6">
          {modules.length} modules • {lessons.length} lessons
        </p>
        
        {/* Search & Filter */}
        <div className="flex gap-4 mb-6">
          <Input
            type="search"
            placeholder="Search lessons..."
            onChange={(e) => debouncedSearch(e.target.value)}
            className="flex-1"
          />
          <Select value={selectedTrack} onValueChange={setSelectedTrack}>
            <option value="full-stack">Full-Stack Development</option>
            <option value="ios">iOS Development</option>
          </Select>
        </div>
      </section>
      
      {/* Module Accordion */}
      <section className="modules">
        {modules.map((module) => (
          <ModuleAccordion 
            key={module.id} 
            module={module} 
            lessons={filteredLessons.filter((l) => l.module_id === module.id)}
          />
        ))}
      </section>
      
      {/* Empty State (No Search Results) */}
      {filteredLessons.length === 0 && (
        <div className="empty-state text-center py-12">
          <p className="text-gray-600 dark:text-gray-400">
            No lessons found for "{searchQuery}"
          </p>
        </div>
      )}
    </main>
  );
}
```

---

### Module Accordion Component

**ModuleAccordion Component:**
```tsx
// app/components/ModuleAccordion.tsx
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/Accordion';
import { LessonCard } from '@/components/LessonCard';
import { Badge } from '@/components/ui/Badge';

export function ModuleAccordion({ module, lessons }: { 
  module: Module; 
  lessons: Lesson[]; 
}) {
  const completedCount = lessons.filter((l) => l.completed).length;
  const totalCount = lessons.length;
  const percentComplete = Math.round((completedCount / totalCount) * 100);
  
  return (
    <Accordion type="single" collapsible className="mb-4">
      <AccordionItem value={module.id}>
        {/* Module Header */}
        <AccordionTrigger className="hover:bg-gray-50 dark:hover:bg-gray-900 p-4 rounded-lg">
          <div className="flex items-center justify-between w-full">
            <div>
              <h3 className="text-xl font-semibold">{module.title}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {module.description}
              </p>
            </div>
            <Badge variant="secondary">
              {completedCount}/{totalCount} ({percentComplete}%)
            </Badge>
          </div>
        </AccordionTrigger>
        
        {/* Lesson Cards */}
        <AccordionContent className="pt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {lessons.map((lesson) => (
              <LessonCard key={lesson.id} lesson={lesson} />
            ))}
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
```

---

### Lesson Card Component

**LessonCard Component:**
```tsx
// app/components/LessonCard.tsx
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { CheckCircle, Lock, Clock } from 'lucide-react';

export function LessonCard({ lesson }: { lesson: Lesson }) {
  const isLocked = lesson.is_premium && !user.has_subscription;
  
  return (
    <Card 
      className={`lesson-card cursor-pointer hover:shadow-lg transition-shadow ${
        isLocked ? 'opacity-60' : ''
      }`}
      onClick={() => {
        if (!isLocked) {
          window.location.href = `/lessons/${lesson.slug}`;
        }
      }}
    >
      <div className="p-4">
        {/* Completion Icon */}
        <div className="flex items-center justify-between mb-2">
          {lesson.completed && (
            <CheckCircle className="w-5 h-5 text-green-500" />
          )}
          {isLocked && (
            <Lock className="w-5 h-5 text-gray-400" />
          )}
          <Badge variant={lesson.difficulty === 'beginner' ? 'success' : 'warning'}>
            {lesson.difficulty}
          </Badge>
        </div>
        
        {/* Lesson Title */}
        <h4 className="font-semibold mb-2">{lesson.title}</h4>
        
        {/* Lesson Metadata */}
        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400 mb-2">
          <Clock className="w-4 h-4 mr-1" />
          <span>{lesson.duration} min</span>
        </div>
        
        {/* Lesson Description */}
        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
          {lesson.description}
        </p>
        
        {/* Progress Bar (In Progress) */}
        {lesson.progress > 0 && lesson.progress < 100 && (
          <div className="mt-2">
            <ProgressBar value={lesson.progress} max={100} />
          </div>
        )}
      </div>
    </Card>
  );
}
```

---

### React Query Hooks

**Fetch Modules:**
```ts
// app/hooks/useModules.ts
import { useQuery } from '@tanstack/react-query';
import { fetchModules } from '@/lib/api/modules';

export function useModules(trackSlug: string) {
  return useQuery({
    queryKey: ['modules', trackSlug],
    queryFn: () => fetchModules(trackSlug),
    staleTime: 10 * 60 * 1000, // 10 minutes (modules change rarely)
  });
}
```

**Fetch Lessons:**
```ts
// app/hooks/useLessons.ts
import { useQuery } from '@tanstack/react-query';
import { fetchLessons } from '@/lib/api/lessons';

export function useLessons(trackSlug: string) {
  return useQuery({
    queryKey: ['lessons', trackSlug],
    queryFn: () => fetchLessons(trackSlug),
    staleTime: 5 * 60 * 1000, // 5 minutes (lessons change occasionally)
  });
}
```

---

### Debounced Search

**useDebouncedCallback Hook:**
```ts
// app/hooks/useDebouncedCallback.ts
import { useRef, useCallback } from 'react';

export function useDebouncedCallback(callback: Function, delay: number) {
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  return useCallback((...args: any[]) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = setTimeout(() => {
      callback(...args);
    }, delay);
  }, [callback, delay]);
}
```

---

### Files to Create/Modify

**New Files:**
- `app/tracks/[slug]/page.tsx` — Curriculum view page
- `app/tracks/[slug]/loading.tsx` — Skeleton UI
- `app/components/ModuleAccordion.tsx` — Module accordion component
- `app/components/LessonCard.tsx` — Lesson card component
- `app/hooks/useModules.ts` — React Query hook to fetch modules
- `app/hooks/useLessons.ts` — React Query hook to fetch lessons
- `app/hooks/useDebouncedCallback.ts` — Debounced search hook

**Modified Files:**
- `lib/api/modules.ts` — Add `fetchModules()` function
- `lib/api/lessons.ts` — Add `fetchLessons()` function

---

### Testing Strategy

**Manual Testing Steps:**

1. **Curriculum View Renders:**
   - Navigate to `/tracks/full-stack`
   - Page loads, shows "Full-Stack Development Curriculum"
   - "3 modules • 10 lessons" displayed
   - Search box and track filter visible

2. **Module Accordion:**
   - Page shows 3 modules (collapsed by default)
   - Click "Module 1: Introduction" → Expands, shows 3 lesson cards
   - Badge shows "1/3 (33%)" completion
   - Click header again → Collapses

3. **Lesson Cards:**
   - Each card shows title, duration, difficulty badge, description
   - Completed lessons show green checkmark icon
   - In-progress lessons show progress bar (e.g., 50%)
   - Locked lessons (premium) show padlock icon, card grayed out
   - Click lesson card → Navigates to `/lessons/[slug]`

4. **Search:**
   - Type "Next.js" in search box
   - Wait 300ms → Lessons filter to show only Next.js-related lessons
   - Modules with no matching lessons collapse automatically
   - Clear search → All lessons appear again

5. **Filter by Track:**
   - Select "iOS Development" from dropdown
   - Page reloads, shows iOS curriculum (different modules/lessons)
   - Select "Full-Stack Development" → Shows Full-Stack curriculum

**Edge Cases to Test:**
- Search query has no results → Show "No lessons found" message
- Module has no lessons → Show empty state "No lessons yet"
- User has no subscription → All premium lessons show padlock

---

## UX Reference

**Mockup:** `/planning-artifacts/mockups/curriculum.png`  
- Module accordion at top (collapsible sections)
- Lesson cards in 3-column grid (desktop)
- Search box and track filter at top-right

**Design Specs (from UX Design doc, Section 5.2):**
- **Module header background:** `#F3F4F6` (gray-100, light mode), `#374151` (gray-700, dark mode)
- **Lesson card background:** `#FFFFFF` (white, light mode), `#1F2937` (gray-800, dark mode)
- **Checkmark icon color:** `#10B981` (green-500)
- **Padlock icon color:** `#9CA3AF` (gray-400)

---

## Risks & Mitigation

### Risk 1: Search Performance (Many Lessons)
**Impact:** Low — Search lags on 100+ lessons  
**Likelihood:** Low — MVP has 10-20 lessons per track  
**Mitigation:**
- Debounce search (300ms delay)
- Use client-side filtering (avoid API calls)
- Defer server-side search to Sprint 3 (if needed)

### Risk 2: Accordion Accessibility
**Impact:** Medium — Screen readers don't announce accordion state  
**Likelihood:** Low — Radix UI Accordion has built-in accessibility  
**Mitigation:**
- Use Radix UI Accordion component
- Add ARIA labels (`aria-label`, `aria-expanded`)
- Test with VoiceOver (macOS)

---

## Notes

### Future Enhancements:
- **Drag-to-reorder** — Admin can reorder lessons (admin CMS feature)
- **Lesson previews** — Hover to see 30-second video preview
- **Estimated time** — "This module takes 2 hours"

---

**Estimated Time:** 5-6 hours  
**Complexity:** Medium (Accordion, search, filtering)  
**Confidence:** High (requirements clear, design system ready)

**Ready to Start:** ✅ Yes (Sprint 1 complete, can run parallel to Stories 2-04, 2-05)  
**Blockers:** None
