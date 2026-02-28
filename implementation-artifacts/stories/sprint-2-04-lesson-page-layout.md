# Story: Lesson Page Layout (Video + Code Editor + Sidebar)

**Sprint:** 2  
**Story Points:** 8  
**Priority:** P0  
**Assignee:** Amelia (Dev)  
**Dependencies:** S2-01, S2-02, S2-03

---

## User Story

As a **student**,  
I want **a comprehensive lesson page combining video, code editor, and progress tracking**,  
So that **I can learn interactively in one place**.

---

## Acceptance Criteria

**Functional:**
- [ ] 3-column layout: Video/content (left), Code editor (center), Progress sidebar (right)
- [ ] Responsive: Stacks vertically on mobile (<768px)
- [ ] Tab navigation: Overview, Exercises, Resources, Discussion
- [ ] Breadcrumbs: Dashboard > Track > Module > Lesson
- [ ] "Next Lesson" button (bottom-right)
- [ ] Fetches lesson data from API (`/api/lessons/[slug]`)

**Non-functional:**
- [ ] Performance: Page load <3 seconds
- [ ] Accessibility: Keyboard navigable, semantic HTML
- [ ] Responsive: Works on mobile/tablet/desktop

**Definition of Done:**
- [ ] Code written and tested locally
- [ ] Integration tests: API endpoint returns lesson data
- [ ] PR submitted and reviewed
- [ ] Deployed to staging
- [ ] Manual QA: Navigate lesson, test tabs, verify responsiveness
- [ ] Merged to main and deployed to production

---

## Technical Details

**Implementation:**
```tsx
// app/lessons/[slug]/page.tsx
export default async function LessonPage({ params }: { params: { slug: string } }) {
  const user = await requireAuth()
  const lesson = await getLessonBySlug(params.slug)
  const userProgress = await getUserProgress(user.id, lesson.id)
  
  return (
    <div className="lesson-page grid grid-cols-[1fr_400px_300px] gap-1 h-screen">
      {/* Left: Video + Content */}
      <div className="overflow-y-auto p-6">
        <VideoPlayer videoUrl={lesson.videoUrl} lessonId={lesson.id} initialTimestamp={userProgress.lastVideoTimestamp} />
        <Tabs tabs={['Overview', 'Exercises', 'Resources']}>
          <TabPanel id="overview">
            <MarkdownRenderer content={lesson.contentMarkdown} />
          </TabPanel>
          <TabPanel id="exercises">
            <ExerciseList exercises={lesson.exercises} />
          </TabPanel>
        </Tabs>
      </div>
      
      {/* Center: Code Editor */}
      <div className="bg-bg-secondary">
        <CodeEditor initialCode={lesson.codeTemplate} language={lesson.language} lessonId={lesson.id} />
      </div>
      
      {/* Right: Progress Sidebar */}
      <ProgressSidebar lesson={lesson} userProgress={userProgress} />
    </div>
  )
}
```

**Files:** `app/lessons/[slug]/page.tsx`, `lib/api/lessons.ts`  
**Estimated time:** 8 hours

---

## UX Reference
**Mockup:** `/planning-artifacts/mockups/2026-02-28-16-51-lesson-page.png`  
**Prototype:** `/planning-artifacts/prototypes/lesson-page.html`

---

## Next action:** Proceed to S2-05 (Dashboard Page)
