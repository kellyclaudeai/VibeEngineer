# Story: Progress Sidebar Component

**Sprint:** 2  
**Story Points:** 5  
**Priority:** P0  
**Assignee:** Amelia (Dev)  
**Dependencies:** S1-02 (Database Schema)

---

## User Story

As a **student**,  
I want **to see my progress through a lesson**,  
So that **I know what I've completed and what's next**.

---

## Acceptance Criteria

**Functional:**
- [ ] Progress ring shows lesson completion percentage
- [ ] Lesson outline shows all sections (video, content, exercises)
- [ ] Completed sections have green checkmark
- [ ] Active section highlighted (purple)
- [ ] Click section → Jump to that part of lesson
- [ ] Auto-scrolls active section into view

**Non-functional:**
- [ ] Performance: Sidebar updates instantly (<100ms)
- [ ] Accessibility: Keyboard navigable, ARIA labels
- [ ] Responsive: Collapsible on mobile (<768px)

**Definition of Done:**
- [ ] Code written and tested locally
- [ ] Unit tests: Progress calculation logic
- [ ] PR submitted and reviewed
- [ ] Deployed to staging
- [ ] Manual QA: Complete sections, verify checkmarks appear
- [ ] Merged to main and deployed to production

---

## Technical Details

**Implementation:**
```tsx
// components/lesson/progress-sidebar.tsx
export function ProgressSidebar({ lesson, userProgress }) {
  const sections = [
    { id: 'video', title: 'Watch Video', completed: userProgress.videoComplete },
    { id: 'content', title: 'Read Content', completed: userProgress.contentRead },
    { id: 'exercises', title: 'Complete Exercises', completed: userProgress.exercisesComplete }
  ]
  
  const progressPercent = Math.round(
    (sections.filter(s => s.completed).length / sections.length) * 100
  )
  
  return (
    <aside className="w-80 bg-bg-secondary border-l border-white/10 p-6">
      {/* Progress ring */}
      <div className="flex items-center justify-center mb-8">
        <svg width="80" height="80">
          <circle cx="40" cy="40" r="32" fill="none" stroke="#2a2a3e" strokeWidth="8" />
          <circle cx="40" cy="40" r="32" fill="none" stroke="#a78bfa" strokeWidth="8"
            strokeDasharray={`${progressPercent * 2} 200`} transform="rotate(-90 40 40)" />
        </svg>
        <span className="absolute text-lg font-bold">{progressPercent}%</span>
      </div>
      
      {/* Section list */}
      <ul className="space-y-2">
        {sections.map((section) => (
          <li key={section.id} className={section.completed ? 'opacity-60' : ''}>
            <button className="w-full text-left p-3 rounded hover:bg-white/5">
              {section.completed ? '✓' : '○'} {section.title}
            </button>
          </li>
        ))}
      </ul>
    </aside>
  )
}
```

**Files:** `components/lesson/progress-sidebar.tsx`  
**Estimated time:** 5 hours

---

## UX Reference
**Mockup:** `/planning-artifacts/mockups/2026-02-28-16-51-lesson-page.png`  
**Design specs:** UX Design Section 4.3

---

## Next action:** Proceed to S2-04 (Lesson Page Layout)
