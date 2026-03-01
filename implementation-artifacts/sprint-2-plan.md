# Sprint 2 Plan — VibeEngineer

**Sprint:** 2 of 4 (Core Features)  
**Timeline:** Weeks 3-4  
**Target Points:** 47 points  
**Dependencies:** Sprint 1 complete ✅  
**Status:** Ready to Start  
**Date:** 2026-02-28  

---

## Sprint Goal

*"By the end of Sprint 2, a user can watch a video lesson, write code in Monaco editor, see their progress tracked, and navigate between lessons via dashboard and curriculum views."*

---

## Objectives

### Primary Objectives
1. **Deliver core lesson viewing experience** — Video player + code editor + progress sidebar working together
2. **Enable video playback with progress tracking** — Cloudflare Stream integration, save video timestamp
3. **Enable code editing with syntax highlighting** — Monaco editor with JavaScript/TypeScript/Python/Swift support
4. **Show lesson progress in sidebar** — Lesson outline, completion checkboxes, next/previous navigation
5. **Build dashboard with track overview** — Track cards, progress bars, recent lessons, next lesson CTA

### Secondary Objectives
6. **Build curriculum view** — Module accordion, lesson cards, filter/search
7. **Implement progress tracking API** — Update video progress, mark complete, calculate track/module completion
8. **Create user profile page** — User info, subscription status, settings

---

## Sprint 2 Stories

### Sequential Block 1: Core Components (Must Complete First)
These three components are independent and can be developed in parallel, but all must complete before Story 2-04.

**Story 2-01: Video Player Component** — 8 points  
- Cloudflare Stream integration (or placeholder for testing)
- Video controls (play, pause, seek, volume, fullscreen)
- Progress tracking (save video timestamp every 5 seconds)
- Keyboard shortcuts (Space, Arrow keys)
- Responsive player (works on mobile)

**Story 2-02: Code Editor Component** — 8 points  
- Monaco editor integration (`@monaco-editor/react`)
- Syntax highlighting (JavaScript, TypeScript, Python, Swift)
- Code execution (Web Containers for JS, placeholder for Swift)
- Console output display
- Dark theme by default, lazy load to reduce bundle size

**Story 2-03: Progress Sidebar Component** — 5 points  
- Lesson outline (sections, topics)
- Completion checkboxes with optimistic updates
- Current lesson indicator
- Next/Previous lesson buttons
- Progress percentage
- Responsive (collapses to drawer on mobile)

---

### Sequential Block 2: Integration (Depends on Block 1)

**Story 2-04: Lesson Page Layout** — 8 points  
- **Dependencies:** Stories 2-01, 2-02, 2-03 must complete first
- 3-column layout (video left, editor center, sidebar right)
- Responsive breakpoints (mobile = stacked, tablet = 2-column, desktop = 3-column)
- Sticky sidebar (scrolls independently)
- Tabbed interface (video/exercises/notes)
- CSS Grid for layout, URL query params for tab state

---

### Parallel Block: Supporting Pages (Can Run Parallel to Block 2)
These pages can be developed while Story 2-04 is in progress.

**Story 2-05: Dashboard Page** — 5 points  
- **Dependencies:** Database schema (Sprint 1 complete)
- Track cards (Full-Stack, iOS)
- Progress bars (X% complete)
- Recent lessons (last 5 viewed)
- Next lesson CTA
- Track selection (click to view track)
- React Query hooks: `useTracks()`, `useUserProgress()`

**Story 2-06: Curriculum View** — 5 points  
- **Dependencies:** Database schema (Sprint 1 complete)
- Module accordion (expand/collapse)
- Lesson cards (title, duration, difficulty, completion status)
- Filter by track (Full-Stack vs iOS)
- Search lessons (debounced 300ms)
- React Query hooks: `useModules()`, `useLessons()`

---

### Sequential Block 3: Backend & Profile (Depends on Block 2)

**Story 2-07: Progress Tracking API** — 5 points  
- **Dependencies:** Story 2-04 (Lesson Page Layout) must complete first
- API route: `POST /api/progress/update`
- Update video progress (timestamp)
- Mark lesson complete (100% progress)
- Update completion timestamp
- Calculate track/module progress (aggregate)
- React Query mutation with optimistic updates

**Story 2-08: User Profile Page** — 3 points  
- **Dependencies:** Sprint 1 auth complete (can run parallel to 2-07)
- User info (email, name, avatar)
- Subscription status (Free vs Premium)
- Settings (email notifications, dark mode)
- Account actions (change password, logout)
- React Query hook: `useUserProfile()`
- Form validation, design system Input/Select components

---

## Story Execution Order

### Recommended Sequence (Minimize Blockers)

**Week 3 (Days 1-5):**
1. **Days 1-2:** Story 2-01 (Video Player) — 8 pts
2. **Days 3-4:** Story 2-02 (Code Editor) — 8 pts
3. **Day 5:** Story 2-03 (Progress Sidebar) — 5 pts

**Week 4 (Days 6-10):**
4. **Days 6-7:** Story 2-04 (Lesson Page Layout) — 8 pts *(depends on 1-3)*
5. **Day 8 (parallel):** Story 2-05 (Dashboard) — 5 pts
6. **Day 8 (parallel):** Story 2-06 (Curriculum View) — 5 pts
7. **Day 9:** Story 2-07 (Progress Tracking API) — 5 pts *(depends on 4)*
8. **Day 10:** Story 2-08 (User Profile) — 3 pts

**Total Sprint Capacity:** 80 hours (40 hours/week × 2 weeks)  
**Estimated Hours:** 47 points × 1.2 = 56 hours (includes 20% buffer)  
**Buffer:** 24 hours (30% slack for debugging, testing, code review)

---

## Dependencies Map

```
Sprint 1 Complete ✅
    │
    ├─> [2-01 Video Player] ─┐
    ├─> [2-02 Code Editor] ──┼─> [2-04 Lesson Page Layout] ─> [2-07 Progress API]
    ├─> [2-03 Progress Sidebar] ─┘              │
    │                                            │
    ├─> [2-05 Dashboard] ←──────────────────────┤ (can run parallel)
    ├─> [2-06 Curriculum View] ←────────────────┘ (can run parallel)
    │
    └─> [2-08 User Profile] (can run anytime after Sprint 1)
```

**Critical Path:** 2-01 → 2-02 → 2-03 → 2-04 → 2-07 (39 points on critical path)  
**Parallel Path:** 2-05, 2-06, 2-08 (13 points parallelizable)

---

## Sprint Completion Criteria

### Functional Criteria
- [ ] **Video playback works** — User can watch Cloudflare Stream video, controls functional
- [ ] **Video progress auto-saves** — Timestamp saved to database every 5 seconds
- [ ] **Code editor functional** — Monaco editor loads, syntax highlighting works, code execution runs for JavaScript
- [ ] **Console output displays** — Code execution results appear below editor
- [ ] **Progress sidebar shows lessons** — Lesson outline visible, checkboxes toggle completion
- [ ] **Lesson page layout responsive** — 3-column desktop, 2-column tablet, stacked mobile
- [ ] **Dashboard shows tracks** — Track cards visible, progress bars accurate
- [ ] **Curriculum view functional** — Module accordion expands, lesson cards clickable, search works
- [ ] **Progress API works** — Progress updates save to database, track/module completion recalculates
- [ ] **User profile page complete** — User info displays, settings editable, logout works

### Non-Functional Criteria
- [ ] **Performance:** Lesson page loads <3 seconds (video + editor + sidebar)
- [ ] **Performance:** Monaco editor lazy loads (not in initial bundle)
- [ ] **Performance:** Video player initializes <2 seconds
- [ ] **Accessibility:** Keyboard navigation works (tab, arrow keys, space)
- [ ] **Accessibility:** ARIA labels present (video player, editor, sidebar)
- [ ] **Responsive:** All pages work on mobile (320px width minimum)
- [ ] **Error Handling:** Network errors show user-friendly toast messages
- [ ] **Error Handling:** Video load failures show retry button

### Code Quality Criteria
- [ ] **React Query hooks** — All data fetching uses React Query (no raw fetch)
- [ ] **Design system components** — All UI uses design system (no inline styles)
- [ ] **TypeScript** — No `any` types, strict mode enabled
- [ ] **Error boundaries** — Each major component wrapped in error boundary
- [ ] **Loading states** — Skeleton UI shown while data loads
- [ ] **Optimistic updates** — Progress updates show immediately (don't wait for server)

### Documentation
- [ ] **README updated** — Sprint 2 features documented
- [ ] **API routes documented** — Progress API endpoint documented with examples
- [ ] **Component usage documented** — Video player, code editor, sidebar usage examples
- [ ] **Storybook updated** (if applicable) — New components added to Storybook

---

## Risks & Mitigation Strategies

### Technical Risks

| Risk | Impact | Likelihood | Mitigation | Owner |
|------|--------|------------|------------|-------|
| **Video player integration complex** (Cloudflare Stream API, signed URLs, DRM) | High | Medium | Use placeholder video URL for testing first, defer full Cloudflare integration to Story 2-07 if needed | Amelia |
| **Monaco editor performance** (large bundle size, slow on low-end devices) | Medium | Low | Lazy load Monaco (dynamic import), use Web Worker for heavy processing, limit file size to 50KB | Amelia |
| **Layout complexity on mobile** (3-column → stacked, tab navigation) | Medium | Medium | Test on real devices early (iPhone, Android), use Chrome DevTools mobile emulator, simplify mobile layout (tabs only) | Amelia |
| **Web Containers browser compat** (Safari, Firefox support limited) | Low | High | Show browser compatibility warning, fallback to cloud VM (defer to Sprint 3), test on Safari early | Amelia |
| **Progress tracking race conditions** (multiple tabs open, concurrent updates) | Medium | Low | Use database transactions, last-write-wins strategy, optimistic locking with `updated_at` timestamp | Amelia |
| **Code editor syntax highlighting** (Swift support limited in Monaco) | Low | Medium | Start with JavaScript/TypeScript only, add Swift in Sprint 3 if needed | Amelia |

### Scope Risks

| Risk | Impact | Likelihood | Mitigation | Owner |
|------|--------|------------|------------|-------|
| **47 points is high** (target 40-50, at upper bound) | Medium | Medium | All stories are P0 (no cuts available), monitor velocity after Week 3, extend sprint by 2-3 days if needed | Bob |
| **Story 2-04 underestimated** (layout complexity, responsive breakpoints) | High | Medium | Break into sub-tasks (desktop layout, tablet, mobile), allocate 2 full days, ask for help if blocked | Amelia |
| **Cloudflare Stream account not ready** (API keys, video upload delays) | Medium | Low | Use Vimeo or placeholder video URLs for testing, parallelize Cloudflare setup with dev work | Product Lead |

### Team Risks

| Risk | Impact | Likelihood | Mitigation | Owner |
|------|--------|------------|------------|-------|
| **Developer unavailable** (illness, emergency) | High | Low | Sprint can slip by 1 week if needed (Week 3-5 instead of 3-4), no hard deadline | Product Lead |
| **Unclear requirements** (UX mockups incomplete, user stories ambiguous) | Medium | Low | Reference UX Design doc, ask Product Lead for clarification in daily standup, update story as needed | Amelia |

---

## Sprint Retrospective Plan

### Mid-Sprint Check-In (End of Week 3)
**Date:** Friday Week 3, 3:00 PM CST  
**Format:** 30-minute Zoom call  
**Agenda:**
1. Review velocity (expected: 21 points by Friday)
2. Surface blockers (technical, scope, team)
3. Adjust plan if needed (push Story 2-08 to Sprint 3 if behind)

### Sprint Retrospective (End of Week 4)
**Date:** Friday Week 4, 4:00 PM CST  
**Format:** 1-hour Zoom call  
**Agenda:**
1. **What went well?** (celebrate wins)
2. **What didn't go well?** (identify pain points)
3. **What can we improve?** (action items for Sprint 3)
4. **Velocity review** (expected: 47 points, actual: ?)

**Metrics to Review:**
- Story points completed vs planned
- Stories completed vs planned (all 8?)
- Cycle time per story (avg days from start → done)
- Bugs found (staging vs production)
- Code review turnaround time

---

## Success Metrics

### Development Metrics (Track Daily)
- **Velocity:** Points completed per day (target: 4-5 points/day)
- **Burn-down rate:** Points remaining (track in sprint board)
- **Blockers:** Count of blockers raised (target: <3 per sprint)
- **Build status:** Green builds (target: 100%)

### Quality Metrics (Track at Sprint End)
- **Bug count:** Bugs found in staging (target: <10)
- **Bug severity:** Critical/high/medium/low breakdown (target: 0 critical)
- **Test coverage:** % of new code covered (target: >60%)
- **Code review feedback:** PR comments per story (track trends)

### Product Metrics (Sprint 2 Output)
- **Lesson page usability:** Can a user watch video + write code without issues? (target: 100%)
- **Progress tracking accuracy:** Does progress save correctly? (target: 100%)
- **Dashboard engagement:** Do track cards load? (target: 100%)
- **Mobile responsiveness:** Does lesson page work on iPhone? (target: 100%)

---

## Communication Plan

### Daily Standups (Async)
**Format:** Slack message in #dev channel  
**Time:** 9:00 AM CST daily  
**Template:**
- **Yesterday:** [Story I worked on, progress made]
- **Today:** [Story I'm working on, expected completion]
- **Blockers:** [Issues preventing progress, need help with X]

**Example:**
```
Yesterday: Completed Story 2-01 (Video Player) — Cloudflare Stream integrated, controls working
Today: Starting Story 2-02 (Code Editor) — Installing Monaco, setting up syntax highlighting
Blockers: None
```

### Weekly Check-In (Fridays)
**Format:** 30-minute Zoom call  
**Attendees:** Product Lead, Bob (Scrum Master), Amelia (Dev)  
**Agenda:**
1. Demo completed stories (5 min each)
2. Review burn-down chart (5 min)
3. Surface risks/blockers (10 min)
4. Plan next week (5 min)

### Ad-Hoc Support
- **Slack:** #dev channel for quick questions
- **GitHub:** PR reviews (tag @bob for code review)
- **Figma:** UX clarifications (comment on mockups)
- **Zoom:** On-demand pair programming (if blocked >2 hours)

---

## Definition of Done (Every Story)

Before marking a story as "Done", verify:

### Code Quality
- [ ] Code written and tested locally (runs on localhost:3000)
- [ ] TypeScript compiles with no errors (`npm run build`)
- [ ] ESLint passes (`npm run lint`)
- [ ] No console errors in browser DevTools

### Functionality
- [ ] Acceptance criteria met (all checkboxes in story checked)
- [ ] Manual testing completed (test on Chrome, Safari, mobile)
- [ ] Edge cases tested (empty state, error state, loading state)
- [ ] Responsive design verified (mobile, tablet, desktop)

### Integration
- [ ] React Query hooks implemented (if data fetching required)
- [ ] Design system components used (no custom UI components)
- [ ] Error handling in place (try/catch, error boundaries, toast messages)
- [ ] Loading states implemented (Skeleton UI, spinners)

### Documentation
- [ ] Code comments added (complex logic explained)
- [ ] API routes documented (request/response examples)
- [ ] Component usage documented (props, examples)
- [ ] README updated (if new setup steps required)

### Deployment
- [ ] PR submitted to GitHub (branch: `sprint-2-<story-number>-<title>`)
- [ ] Code review completed (1 approval required)
- [ ] Deployed to staging (Vercel preview URL shared)
- [ ] Merged to `main` branch
- [ ] Deployed to production (vercel.app live)

---

## Sprint Board Setup

### Columns (Kanban Board)
1. **Backlog** — Stories not yet started
2. **In Progress** — Stories actively being worked on (limit: 2 stories max)
3. **Code Review** — PR submitted, awaiting review
4. **Testing** — Manual QA on staging
5. **Done** — Merged to main, deployed to production

### Initial State (Sprint 2 Start)
```
Backlog:
- Story 2-01 (Video Player) — 8 pts
- Story 2-02 (Code Editor) — 8 pts
- Story 2-03 (Progress Sidebar) — 5 pts
- Story 2-04 (Lesson Page Layout) — 8 pts
- Story 2-05 (Dashboard Page) — 5 pts
- Story 2-06 (Curriculum View) — 5 pts
- Story 2-07 (Progress Tracking API) — 5 pts
- Story 2-08 (User Profile) — 3 pts

Total: 47 points
```

---

## Reference Documents

### Planning Artifacts (Read Before Starting)
- **PRD:** `/planning-artifacts/prd.md` — Product requirements, business goals
- **UX Design:** `/planning-artifacts/ux-design.md` — Mockups, user flows, design specs
- **Architecture:** `/planning-artifacts/architecture.md` — Technical decisions, database schema, API design
- **Planning Summary:** `/planning-artifacts/planning-summary.md` — Executive summary, key decisions

### Sprint 1 Artifacts (Reference for Dependencies)
- **Sprint 1 Summary:** `/implementation-artifacts/sprint-1-summary.md` — What was delivered in Sprint 1
- **Database Schema:** `/planning-artifacts/architecture.md` (Section 2.1) — Table definitions, relationships
- **Design System:** `/app/dev/design-system/page.tsx` — Component showcase
- **Auth Flow:** `/app/(auth)/login/page.tsx` — Login/signup implementation

### Sprint 2 Mockups (Use for Implementation)
- **Lesson Page:** `/planning-artifacts/mockups/lesson-page.png` — 3-column layout reference
- **Dashboard:** `/planning-artifacts/mockups/dashboard.png` — Track cards, progress bars
- **Curriculum View:** `/planning-artifacts/mockups/curriculum.png` — Module accordion, lesson cards
- **User Profile:** `/planning-artifacts/mockups/profile.png` — Settings, subscription status

---

## Appendix: Story Point Breakdown

| Story | Points | Estimated Hours | Complexity | Confidence |
|-------|--------|-----------------|------------|------------|
| 2-01: Video Player | 8 | 9-10h | High (Cloudflare API, DRM) | Medium |
| 2-02: Code Editor | 8 | 9-10h | High (Monaco, Web Containers) | Medium |
| 2-03: Progress Sidebar | 5 | 5-6h | Medium (React Query, optimistic updates) | High |
| 2-04: Lesson Page Layout | 8 | 9-10h | High (Responsive, 3 breakpoints) | Medium |
| 2-05: Dashboard Page | 5 | 5-6h | Medium (React Query, design system) | High |
| 2-06: Curriculum View | 5 | 5-6h | Medium (Accordion, search) | High |
| 2-07: Progress Tracking API | 5 | 5-6h | Medium (Database, transactions) | High |
| 2-08: User Profile | 3 | 3-4h | Low (Form, CRUD) | High |
| **Total** | **47** | **56-62h** | - | - |

**Confidence Legend:**
- **High:** Requirements clear, similar work done before
- **Medium:** Some unknowns, may need research/spikes
- **Low:** Many unknowns, high risk of scope creep

---

## Next Actions

### Immediate (Before Sprint 2 Starts)
- [ ] **Bob:** Create 8 individual story files (`sprint-2-01-*.md` through `sprint-2-08-*.md`)
- [ ] **Amelia:** Review Sprint 2 plan, ask clarifying questions
- [ ] **Product Lead:** Confirm Cloudflare Stream account ready (API keys, test video uploaded)
- [ ] **Product Lead:** Provide placeholder video URL if Cloudflare not ready

### Sprint 2 Kickoff (Monday Week 3)
- [ ] **Team:** Sprint planning meeting (1 hour, review stories, commit to sprint)
- [ ] **Amelia:** Pull latest `main` branch, create `sprint-2-01-video-player` branch
- [ ] **Amelia:** Start Story 2-01 (Video Player Component)
- [ ] **Bob:** Set up sprint board in GitHub Projects (or Jira/Linear)

### After Sprint 2 Completes
- [ ] **Bob:** Create Sprint 3 plan (Payments & Content)
- [ ] **Team:** Sprint retrospective (review velocity, identify improvements)
- [ ] **Amelia:** Deploy Sprint 2 to production (lesson page live on vibeengineer.com)

---

**Prepared by:** Bob (Scrum Master)  
**Reviewed by:** John (Product Lead), Winston (Architect)  
**Date:** 2026-02-28  
**Status:** ✅ APPROVED FOR EXECUTION

---

**Sprint 2 starts:** Monday, March 3, 2026  
**Sprint 2 ends:** Friday, March 14, 2026  
**Sprint 3 planning:** Monday, March 17, 2026
