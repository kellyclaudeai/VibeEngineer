# Story 2-04: Lesson Page Layout

**Sprint:** 2  
**Story Points:** 8  
**Priority:** P0  
**Assignee:** Amelia (Dev)  
**Dependencies:** Stories 2-01 (Video Player), 2-02 (Code Editor), 2-03 (Progress Sidebar) must complete first  
**Status:** Blocked (waiting on 2-01, 2-02, 2-03)  

---

## User Story

As a **VibeEngineer learner**,  
I want to **view video, code editor, and progress sidebar together on one screen**,  
So that **I can watch, practice, and track my progress without switching between pages**.

---

## Acceptance Criteria

### Functional Requirements

- [ ] **3-column layout (desktop)** — Video (left), code editor (center), progress sidebar (right)
- [ ] **2-column layout (tablet)** — Video + editor stacked (left), sidebar (right)
- [ ] **Stacked layout (mobile)** — Video, editor, sidebar stacked vertically
- [ ] **Sticky sidebar** — Sidebar scrolls independently from video/editor
- [ ] **Tabbed interface** — Tabs switch between "Video", "Exercises", "Notes" (mobile/tablet)
- [ ] **Tab state persists** — Active tab stored in URL query params (`?tab=video`)
- [ ] **Responsive breakpoints** — Desktop (1280px+), tablet (768-1279px), mobile (<768px)
- [ ] **Smooth transitions** — Layout shifts smoothly when resizing browser

### Non-Functional Requirements

- [ ] **Performance:** Lesson page loads <3 seconds (including video, editor, sidebar)
- [ ] **Performance:** Layout shift (CLS) < 0.1 (no jumpy content)
- [ ] **Accessibility:** ARIA landmarks (`main`, `aside`, `nav`)
- [ ] **Accessibility:** Focus management (tab order: video → editor → sidebar)
- [ ] **Responsive:** All components visible on mobile (320px width minimum)
- [ ] **Responsive:** No horizontal scroll on any screen size

### Definition of Done

- [ ] Code written and tested locally (layout renders, all components visible)
- [ ] React Query hooks integrated (video player, code editor, sidebar)
- [ ] Design system used (Grid, Container, spacing utilities)
- [ ] Error boundary wraps lesson page
- [ ] Loading states show Skeleton UI while components load
- [ ] Manual QA completed (test on Chrome, Safari, iPhone, iPad)
- [ ] Merged to main and deployed to staging

---

## Technical Details

### Implementation Approach

**Lesson Page Layout (Desktop):**
```tsx
// app/lessons/[slug]/page.tsx
import { VideoPlayer } from '@/components/VideoPlayer';
import { CodeEditor } from '@/components/CodeEditor';
import { ProgressSidebarDrawer } from '@/components/ProgressSidebarDrawer';
import { useLesson } from '@/hooks/useLesson';

export default function LessonPage({ params }: { params: { slug: string } }) {
  const { data: lesson, isLoading } = useLesson(params.slug);
  
  if (isLoading) return <LessonPageSkeleton />;
  if (!lesson) return <NotFound />;
  
  return (
    <div className="lesson-page-layout grid grid-cols-[1fr_2fr_320px] gap-4 h-screen">
      {/* Left Column: Video Player */}
      <section className="video-section overflow-y-auto p-4">
        <VideoPlayer 
          videoUrl={lesson.video_url} 
          lessonId={lesson.id} 
        />
      </section>
      
      {/* Center Column: Code Editor */}
      <section className="editor-section overflow-y-auto p-4">
        <CodeEditor 
          lessonId={lesson.id}
          exerciseId={lesson.current_exercise_id}
          starterCode={lesson.starter_code}
          language={lesson.language}
        />
      </section>
      
      {/* Right Column: Progress Sidebar */}
      <ProgressSidebarDrawer lessonId={lesson.id} />
    </div>
  );
}
```

**Responsive Layout (Tailwind CSS Grid):**
```tsx
// Responsive breakpoints: mobile, tablet, desktop
<div className="
  lesson-page-layout 
  grid 
  grid-cols-1               /* Mobile: 1 column (stacked) */
  md:grid-cols-[1fr_2fr]    /* Tablet: 2 columns (video+editor left, sidebar right) */
  lg:grid-cols-[1fr_2fr_320px] /* Desktop: 3 columns */
  gap-4 
  h-screen
">
  {/* Video Player */}
  <section className="video-section overflow-y-auto p-4 md:order-1">
    <VideoPlayer />
  </section>
  
  {/* Code Editor */}
  <section className="editor-section overflow-y-auto p-4 md:order-2">
    <CodeEditor />
  </section>
  
  {/* Progress Sidebar (sticky on desktop, drawer on mobile) */}
  <aside className="sidebar-section md:order-3 lg:sticky lg:top-0 lg:h-screen">
    <ProgressSidebarDrawer />
  </aside>
</div>
```

---

### Tabbed Interface (Mobile/Tablet)

**Tabs Component (Radix UI):**
```tsx
// app/lessons/[slug]/page.tsx (Mobile variant)
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs';
import { useSearchParams, useRouter } from 'next/navigation';

export default function LessonPageMobile() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const activeTab = searchParams.get('tab') || 'video';
  
  const handleTabChange = (tab: string) => {
    // Update URL query params
    router.push(`?tab=${tab}`, { scroll: false });
  };
  
  return (
    <div className="lesson-page-mobile">
      <Tabs value={activeTab} onValueChange={handleTabChange}>
        {/* Tab Headers */}
        <TabsList className="w-full border-b">
          <TabsTrigger value="video">Video</TabsTrigger>
          <TabsTrigger value="exercises">Exercises</TabsTrigger>
          <TabsTrigger value="notes">Notes</TabsTrigger>
        </TabsList>
        
        {/* Tab Content */}
        <TabsContent value="video" className="p-4">
          <VideoPlayer />
        </TabsContent>
        
        <TabsContent value="exercises" className="p-4">
          <CodeEditor />
        </TabsContent>
        
        <TabsContent value="notes" className="p-4">
          <ProgressSidebarDrawer />
        </TabsContent>
      </Tabs>
    </div>
  );
}
```

**Conditional Rendering (Desktop vs Mobile):**
```tsx
// Detect screen size and render appropriate layout
import { useMediaQuery } from '@/hooks/useMediaQuery';

export default function LessonPage({ params }: { params: { slug: string } }) {
  const isDesktop = useMediaQuery('(min-width: 1280px)'); // 1280px = lg breakpoint
  const isTablet = useMediaQuery('(min-width: 768px) and (max-width: 1279px)');
  
  if (isDesktop) {
    return <LessonPageDesktop slug={params.slug} />;
  } else if (isTablet) {
    return <LessonPageTablet slug={params.slug} />;
  } else {
    return <LessonPageMobile slug={params.slug} />;
  }
}
```

---

### Sticky Sidebar Implementation

**CSS for Sticky Sidebar (Desktop):**
```css
/* app/lessons/[slug]/styles.css */
.sidebar-section {
  position: sticky;
  top: 0;
  height: 100vh; /* Full viewport height */
  overflow-y: auto; /* Independent scrolling */
}

/* Hide scrollbar (optional, cleaner UI) */
.sidebar-section::-webkit-scrollbar {
  width: 4px;
}

.sidebar-section::-webkit-scrollbar-thumb {
  background: #8B5CF6; /* Purple scrollbar */
  border-radius: 4px;
}
```

**Intersection Observer (Detect Scroll Position):**
```tsx
// Highlight current section in sidebar as user scrolls video
import { useEffect, useRef } from 'react';

export function useStickyHighlight() {
  const sectionRefs = useRef<HTMLElement[]>([]);
  
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            // Highlight corresponding sidebar topic
            const sectionId = entry.target.id;
            document.querySelector(`[data-section="${sectionId}"]`)?.classList.add('active');
          }
        });
      },
      { threshold: 0.5 } // 50% of section visible
    );
    
    sectionRefs.current.forEach((ref) => observer.observe(ref));
    
    return () => observer.disconnect();
  }, []);
  
  return sectionRefs;
}
```

---

### Loading States & Skeleton UI

**Lesson Page Skeleton:**
```tsx
// app/lessons/[slug]/loading.tsx
export default function LessonPageSkeleton() {
  return (
    <div className="lesson-page-layout grid grid-cols-[1fr_2fr_320px] gap-4 h-screen">
      {/* Video Skeleton */}
      <div className="p-4">
        <Skeleton className="w-full aspect-video rounded-lg" />
      </div>
      
      {/* Editor Skeleton */}
      <div className="p-4">
        <Skeleton className="w-full h-[400px] rounded-lg" />
        <Skeleton className="w-full h-[200px] rounded-lg mt-4" />
      </div>
      
      {/* Sidebar Skeleton */}
      <div className="p-4">
        <Skeleton className="w-full h-8 mb-4" />
        <Skeleton className="w-full h-4 mb-2" />
        <Skeleton className="w-full h-4 mb-2" />
        <Skeleton className="w-full h-4 mb-2" />
      </div>
    </div>
  );
}
```

---

### Files to Create/Modify

**New Files:**
- `app/lessons/[slug]/page.tsx` — Main lesson page (integrates all components)
- `app/lessons/[slug]/loading.tsx` — Skeleton UI for lesson page
- `app/lessons/[slug]/error.tsx` — Error boundary for lesson page
- `app/hooks/useMediaQuery.ts` — Media query hook for responsive logic
- `app/hooks/useStickyHighlight.ts` — Intersection Observer for sidebar highlighting

**Modified Files:**
- `app/components/VideoPlayer.tsx` — Import into lesson page
- `app/components/CodeEditor.tsx` — Import into lesson page
- `app/components/ProgressSidebarDrawer.tsx` — Import into lesson page

**CSS Files:**
- `app/lessons/[slug]/styles.css` — Layout-specific styles (sticky sidebar, grid tweaks)

---

### Responsive Breakpoints

**Tailwind CSS Breakpoints (Default):**
```js
// tailwind.config.js
module.exports = {
  theme: {
    screens: {
      'sm': '640px',   // Mobile landscape
      'md': '768px',   // Tablet
      'lg': '1024px',  // Desktop small
      'xl': '1280px',  // Desktop large
      '2xl': '1536px', // Desktop extra large
    },
  },
};
```

**Custom Breakpoints for Lesson Page:**
```tsx
// Mobile: < 768px (stacked layout, tabs)
// Tablet: 768-1279px (2-column layout, drawer sidebar)
// Desktop: 1280px+ (3-column layout, sticky sidebar)

const BREAKPOINTS = {
  mobile: 0,
  tablet: 768,
  desktop: 1280,
};
```

---

### Testing Strategy

**Manual Testing Steps:**

1. **Desktop Layout (1280px+):**
   - Open lesson page on desktop browser (Chrome, 1920x1080)
   - Verify 3-column layout: Video (left), editor (center), sidebar (right)
   - Scroll video section → Sidebar stays fixed (sticky positioning)
   - Scroll sidebar → Video/editor stay fixed
   - Resize browser to 1280px → Layout still 3-column

2. **Tablet Layout (768-1279px):**
   - Resize browser to 1024px width (iPad landscape)
   - Verify 2-column layout: Video+editor stacked (left), sidebar (right)
   - Sidebar collapses to drawer (hamburger icon appears)
   - Click hamburger → Drawer slides in from right

3. **Mobile Layout (<768px):**
   - Resize browser to 375px width (iPhone 13 portrait)
   - Verify stacked layout: Tabs at top ("Video", "Exercises", "Notes")
   - Click "Video" tab → Video player visible
   - Click "Exercises" tab → Code editor visible, video hidden
   - Click "Notes" tab → Progress sidebar visible, editor hidden
   - Tab state persists in URL: `?tab=exercises`

4. **Tab Persistence:**
   - Open `/lessons/intro-to-nextjs?tab=exercises` (mobile)
   - Exercises tab active (not Video tab)
   - Refresh page → Exercises tab still active

5. **Loading States:**
   - Navigate to `/lessons/intro-to-nextjs`
   - Skeleton UI appears for 1-2 seconds (while data loads)
   - All components load simultaneously (no layout shift)

6. **Error Handling:**
   - Navigate to invalid lesson: `/lessons/nonexistent`
   - 404 page appears: "Lesson not found"
   - Error boundary catches component errors (show "Something went wrong")

**Edge Cases to Test:**
- Lesson has no video → Show placeholder "Video coming soon"
- Lesson has no exercises → Hide code editor, show message "No exercises"
- Sidebar too tall (50+ topics) → Sidebar scrolls, no layout break
- Very long video (2+ hours) → Video player handles long duration correctly

---

## UX Reference

**Mockup:** `/planning-artifacts/mockups/lesson-page.png`  
- Desktop: 3-column layout (40% video, 40% editor, 20% sidebar)
- Tablet: 2-column layout (70% video+editor, 30% sidebar)
- Mobile: Stacked layout (tabs at top, content below)

**Design Specs (from UX Design doc, Section 4.4):**
- **Desktop grid:** `grid-cols-[1fr_2fr_320px]` (1:2:0.5 ratio)
- **Tablet grid:** `grid-cols-[2fr_1fr]` (2:1 ratio)
- **Mobile:** Single column, full width
- **Gap:** `16px` between columns (`gap-4`)
- **Padding:** `16px` padding inside each section (`p-4`)

**Prototype:** `/planning-artifacts/prototypes/lesson-page.html`  
- Interactive demo of 3-column layout
- Test responsive breakpoints (resize browser)

---

## Risks & Mitigation

### Risk 1: Layout Complexity (3 Responsive Variants)
**Impact:** High — Delays Story 2-04 by 1-2 days  
**Likelihood:** Medium — CSS Grid tricky on mobile  
**Mitigation:**
- Start with desktop layout (simplest: 3 columns)
- Add tablet layout (2 columns)
- Add mobile layout last (tabs + stacked)
- Use Chrome DevTools mobile emulator to test all breakpoints
- Reference Tailwind docs: https://tailwindcss.com/docs/grid-template-columns

### Risk 2: Performance (3 Heavy Components)
**Impact:** Medium — Lesson page loads slowly (>3s)  
**Likelihood:** Low — All components lazy-loaded in previous stories  
**Mitigation:**
- Lazy load video player (Story 2-01 already does this)
- Lazy load Monaco editor (Story 2-02 already does this)
- Use React Query caching (avoid re-fetching data)
- Defer loading sidebar until video starts playing (optional)

### Risk 3: Sticky Sidebar Breaks on Safari
**Impact:** Medium — Poor UX on Safari (20% of users)  
**Likelihood:** Low — CSS `position: sticky` well-supported  
**Mitigation:**
- Test on Safari 15+ (macOS, iOS)
- Use polyfill if needed: `stickyfilljs`
- Fallback: Non-sticky sidebar (scrolls with page) on Safari <15

### Risk 4: Tab State Lost on Navigation
**Impact:** Low — User jumps back to Video tab after clicking link  
**Likelihood:** Medium — Easy to forget URL query params  
**Mitigation:**
- Store active tab in URL query params (`?tab=exercises`)
- Use Next.js `useSearchParams()` hook to read tab state
- Update URL on tab change: `router.push('?tab=exercises', { scroll: false })`

---

## Notes

### Open Questions
- **Q:** Do we need a "fullscreen mode" for video or editor?  
  **A:** Nice-to-have, defer to Sprint 3. MVP uses fixed layout.

- **Q:** Do we need drag-to-resize columns (like VS Code)?  
  **A:** No, defer to Sprint 4. MVP uses fixed column widths.

- **Q:** Do we need "picture-in-picture" video (watch while coding)?  
  **A:** Nice-to-have, defer to Sprint 3. Browser PIP API available.

### Future Enhancements (Post-MVP)
- **Fullscreen mode** — Hide sidebar/nav, focus on video or editor
- **Drag-to-resize** — Adjust column widths (store in localStorage)
- **Picture-in-picture** — Watch video in corner while coding
- **Split-screen code** — Compare user code to solution code (side-by-side)
- **Keyboard shortcuts** — `Cmd+1` (video), `Cmd+2` (editor), `Cmd+3` (sidebar)

### Design System Components to Use
- `Tabs` (Radix UI) — Tabbed interface (mobile)
- `Sheet` (Radix UI) — Sidebar drawer (tablet/mobile)
- `Skeleton` — Loading states
- `Container` — Max-width wrapper for lesson page

### Related Stories
- **Story 2-01 (Video Player):** Integrated into left column
- **Story 2-02 (Code Editor):** Integrated into center column
- **Story 2-03 (Progress Sidebar):** Integrated into right column
- **Story 2-07 (Progress Tracking API):** Backend for all progress updates

---

**Estimated Time:** 9-10 hours  
**Complexity:** High (3 responsive layouts, sticky positioning, tabs)  
**Confidence:** Medium (some unknowns with responsive CSS Grid)

**Ready to Start:** ❌ Blocked (waiting on Stories 2-01, 2-02, 2-03)  
**Blockers:** Stories 2-01, 2-02, 2-03 must complete first
