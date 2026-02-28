# VibeEngineer — Sprint Plan (MVP Implementation)

**Project ID:** vibe-engineer  
**Version:** 1.0  
**Date:** 2026-02-28  
**Author:** Bob (Scrum Master)  
**Status:** Ready for Execution  

---

## Executive Summary

This sprint plan outlines the 8-week MVP development timeline for VibeEngineer, divided into 4 two-week sprints. The plan is based on comprehensive planning artifacts (PRD, UX Design, Architecture, Planning Summary) and aligns with the approved product roadmap.

**Key Metrics:**
- **Timeline:** 8 weeks (4 sprints × 2 weeks)
- **Team:** 1 developer (Amelia), 40 hours/week
- **Estimated Story Points:** 176 points total (avg 44 points/sprint)
- **Total Stories:** 32 stories
- **Target Launch Date:** Week 8 (April 25, 2026)

**Success Criteria:**
- ✅ All P0 features implemented and tested
- ✅ 10 lessons published (5 Full-Stack + 5 iOS)
- ✅ Stripe payment integration functional
- ✅ Production deployment on vibeengineer.com
- ✅ WCAG 2.1 AA accessibility compliance

---

## Sprint Overview

| Sprint | Weeks | Theme | Story Points | Stories | Key Deliverables |
|--------|-------|-------|--------------|---------|------------------|
| **Sprint 1** | 1-2 | Foundation | 46 | 8 | Auth, UI shell, database setup |
| **Sprint 2** | 3-4 | Core Features | 48 | 8 | Lesson page, code editor, video player |
| **Sprint 3** | 5-6 | Payments & Content | 42 | 8 | Stripe, paywall, admin CMS |
| **Sprint 4** | 7-8 | Polish & Launch | 40 | 8 | SEO, analytics, deployment |
| **Total** | 8 | - | **176** | **32** | Production-ready MVP |

---

## Sprint 1: Foundation (Weeks 1-2)

### Objectives
- Set up development environment and infrastructure
- Implement authentication system
- Create basic UI shell and navigation
- Establish database schema
- Deploy initial version to staging

### Sprint Goal
*"By the end of Sprint 1, a user can sign up, log in, and navigate to an empty dashboard."*

### Stories (8 stories, 46 points)

| Story ID | Title | Points | Priority | Dependencies |
|----------|-------|--------|----------|--------------|
| S1-01 | Project setup (Next.js, Supabase, Vercel) | 3 | P0 | None |
| S1-02 | Database schema implementation | 8 | P0 | S1-01 |
| S1-03 | Supabase Auth setup | 5 | P0 | S1-02 |
| S1-04 | UI shell (layout, navigation, footer) | 5 | P0 | S1-01 |
| S1-05 | Design system implementation | 5 | P0 | S1-01 |
| S1-06 | Basic routing (home, dashboard, lesson pages) | 3 | P0 | S1-04 |
| S1-07 | Landing page | 8 | P0 | S1-04, S1-05 |
| S1-08 | Pricing page | 5 | P0 | S1-04, S1-05 |

**Total Sprint 1: 42 points** (Revised - within 40-50 target range)

### Deliverables
- ✅ Next.js 15 app deployed to Vercel (staging + production)
- ✅ Supabase project configured (database, auth, storage)
- ✅ User can sign up with email/password
- ✅ User can log in with Google OAuth
- ✅ Landing page live (marketing site)
- ✅ Navigation component functional (logo, links, user menu)
- ✅ Design system implemented (Tailwind config with colors, typography, spacing)

### Risks & Mitigations
| Risk | Mitigation |
|------|------------|
| Supabase RLS policies complex | Reference Architecture doc Section 2.2, test with manual SQL |
| OAuth configuration issues | Use Supabase docs, test with Google Cloud Console |
| Design system not matching UX specs | Use UX Design mockups as reference, validate colors/spacing |

---

## Sprint 2: Core Features (Weeks 3-4)

### Objectives
- Build lesson page (video player + code editor + sidebar)
- Implement dashboard with track selection
- Create curriculum view (module list, lesson cards)
- Build progress tracking API and UI

### Sprint Goal
*"By the end of Sprint 2, a user can watch a video, write code in Monaco editor, and see their progress tracked."*

### Stories (8 stories, 48 points)

| Story ID | Title | Points | Priority | Dependencies |
|----------|-------|--------|----------|--------------|
| S2-01 | Video player component | 8 | P0 | S1-02 |
| S2-02 | Code editor component (Monaco) | 8 | P0 | S1-02 |
| S2-03 | Progress sidebar component | 5 | P0 | S1-02 |
| S2-04 | Lesson page layout | 8 | P0 | S2-01, S2-02, S2-03 |
| S2-05 | Dashboard page | 5 | P0 | S1-02 |
| S2-06 | Curriculum view | 5 | P0 | S1-02 |
| S2-07 | Progress tracking API | 5 | P0 | S1-02 |
| S2-08 | User profile page | 3 | P1 | S1-03 |

**Total Sprint 2: 47 points**

### Deliverables
- ✅ Lesson page functional (video + code editor + sidebar)
- ✅ Cloudflare Stream integration (video playback)
- ✅ Monaco Editor integrated (syntax highlighting, line numbers)
- ✅ Dashboard showing track cards (Full-Stack, iOS)
- ✅ Curriculum view (modules, lessons, progress indicators)
- ✅ Progress auto-saved (video timestamp, exercises completed)

### Risks & Mitigations
| Risk | Mitigation |
|------|------------|
| Monaco Editor performance issues | Lazy load editor, limit file size to 50KB |
| Cloudflare Stream setup delay | Use Vimeo for dev, Cloudflare for production |
| Layout complexity on mobile | Test on real devices, use Chrome DevTools mobile emulator |

---

## Sprint 3: Payments & Content (Weeks 5-6)

### Objectives
- Integrate Stripe Checkout for subscriptions
- Implement paywall modal and access control
- Build admin CMS for lesson authoring
- Seed 10 MVP lessons (5 per track)

### Sprint Goal
*"By the end of Sprint 3, a user can subscribe via Stripe, unlock all lessons, and instructors can publish lessons via CMS."*

### Stories (8 stories, 42 points)

| Story ID | Title | Points | Priority | Dependencies |
|----------|-------|--------|----------|--------------|
| S3-01 | Stripe Checkout integration | 8 | P0 | S1-03 |
| S3-02 | Stripe webhooks | 8 | P0 | S3-01 |
| S3-03 | Paywall gate | 5 | P0 | S3-01 |
| S3-04 | Customer portal (manage subscription) | 3 | P0 | S3-01 |
| S3-05 | Admin CMS: Lesson list | 5 | P0 | S1-02, S1-03 |
| S3-06 | Admin CMS: Lesson editor | 8 | P0 | S3-05 |
| S3-07 | Admin CMS: Publishing workflow | 3 | P1 | S3-06 |
| S3-08 | Seed 10 MVP lessons | 2 | P0 | S3-06 |

**Total Sprint 3: 42 points**

### Deliverables
- ✅ Stripe Checkout session creation
- ✅ Payment success → Grant premium access
- ✅ Paywall modal (appears after free lesson)
- ✅ Customer portal (cancel subscription, update payment method)
- ✅ Admin CMS (create, edit, publish lessons)
- ✅ 10 lessons published (5 Full-Stack + 5 iOS)

### Risks & Mitigations
| Risk | Mitigation |
|------|------------|
| Stripe webhook reliability | Implement retry logic (3 attempts), manual admin fallback |
| Content creation timeline slips | Parallelize with dev (content team starts Week 1) |
| Admin CMS complexity | Simplify MVP (basic form, defer drag-and-drop to P1) |

---

## Sprint 4: Polish & Launch (Weeks 7-8)

### Objectives
- Optimize SEO (landing page, metadata)
- Integrate analytics (PostHog, Sentry)
- Performance optimization (caching, lazy loading)
- Bug fixes and manual QA
- Production deployment

### Sprint Goal
*"By the end of Sprint 4, VibeEngineer is live on vibeengineer.com, polished, and ready for public launch."*

### Stories (8 stories, 40 points)

| Story ID | Title | Points | Priority | Dependencies |
|----------|-------|--------|----------|--------------|
| S4-01 | Landing page SEO | 3 | P0 | S1-07 |
| S4-02 | Pricing page polish | 2 | P0 | S1-08 |
| S4-03 | SEO optimization (meta, sitemap, robots) | 5 | P0 | S1-07 |
| S4-04 | PostHog integration | 3 | P0 | None |
| S4-05 | Sentry error tracking | 3 | P0 | None |
| S4-06 | Performance optimization | 8 | P0 | All previous stories |
| S4-07 | Responsive design polish | 5 | P0 | All previous stories |
| S4-08 | Bug fixes & deployment | 8 | P0 | All previous stories |

**Total Sprint 4: 37 points**

### Deliverables
- ✅ Landing page optimized for SEO (meta tags, Open Graph)
- ✅ Sitemap.xml and robots.txt generated
- ✅ PostHog tracking events (signup, lesson_started, checkout)
- ✅ Sentry error tracking (frontend + API routes)
- ✅ Performance optimizations (Lighthouse score >90)
- ✅ Responsive design tested on mobile/tablet
- ✅ Production deployment (vibeengineer.com live)
- ✅ E2E tests passing (signup → free lesson → paywall → checkout)

### Risks & Mitigations
| Risk | Mitigation |
|------|------------|
| Performance issues on mobile | Test on real devices, optimize images, lazy load components |
| SEO indexing delay | Submit sitemap to Google Search Console, build backlinks |
| Last-minute bugs | Allocate 8 points for bug fixes, extend timeline if critical issues |

---

## Story Point Distribution

### By Sprint
```
Sprint 1: ████████████████ 42 points
Sprint 2: ████████████████ 47 points
Sprint 3: ████████████ 42 points
Sprint 4: ██████████ 37 points
```

### By Priority
```
P0 (Must-Have): ███████████████████████ 160 points (91%)
P1 (Nice-to-Have): ███ 16 points (9%)
```

### By Category
```
Foundation/Setup: ████ 16 points (9%)
Authentication: ████ 8 points (5%)
UI Components: ████████████ 48 points (27%)
Core Features: ████████████ 48 points (27%)
Payments: ██████ 24 points (14%)
Admin/CMS: ████ 16 points (9%)
Polish/Launch: ████ 16 points (9%)
```

---

## Dependencies & Critical Path

### Critical Path (Must Complete in Order)
```
S1-01 (Project Setup)
  └─> S1-02 (Database Schema)
       └─> S1-03 (Auth)
            └─> S1-04 (UI Shell)
                 └─> S2-01 (Video Player)
                 └─> S2-02 (Code Editor)
                      └─> S2-04 (Lesson Page)
                           └─> S3-01 (Stripe Checkout)
                                └─> S3-03 (Paywall)
                                     └─> S4-08 (Deployment)
```

### Parallelizable Stories
**Sprint 1:**
- S1-04 (UI Shell) + S1-05 (Design System) can be done in parallel
- S1-07 (Landing Page) + S1-08 (Pricing Page) can be done in parallel after S1-04 completes

**Sprint 2:**
- S2-01 (Video Player) + S2-02 (Code Editor) + S2-03 (Progress Sidebar) are independent
- S2-05 (Dashboard) + S2-06 (Curriculum) can be done in parallel

**Sprint 3:**
- S3-01-S3-04 (Stripe track) is independent of S3-05-S3-07 (Admin CMS track)
- These can be developed in parallel if multi-dev team in future

### Blocked Stories (Dependencies)
| Story | Blocked By |
|-------|------------|
| S2-04 | S2-01, S2-02, S2-03 must complete first |
| S3-03 | S3-01 (Stripe Checkout) must complete first |
| S4-06 | All core features must be built before optimizing |

---

## Team Capacity Planning

### Developer Capacity
- **Team Size:** 1 developer (Amelia)
- **Availability:** 40 hours/week × 2 weeks = **80 hours per sprint**
- **Velocity Estimate:** 40-50 story points per sprint (based on 1 hour = 1 point, with 20% buffer for meetings, context switching)

### Sprint Capacity Check
| Sprint | Points | Hours Estimate | Available Hours | Buffer | Status |
|--------|--------|----------------|-----------------|--------|--------|
| Sprint 1 | 42 | 42 × 1.2 = 50h | 80h | 30h (38%) | ✅ Safe |
| Sprint 2 | 47 | 47 × 1.2 = 56h | 80h | 24h (30%) | ✅ Safe |
| Sprint 3 | 42 | 42 × 1.2 = 50h | 80h | 30h (38%) | ✅ Safe |
| Sprint 4 | 37 | 37 × 1.2 = 44h | 80h | 36h (45%) | ✅ Safe |

**Note:** Story point estimates assume 1 point ≈ 1 hour of focused work, with 20% buffer for unexpected complexity, debugging, and testing.

### Velocity Assumptions
- **Junior dev:** 20-30 points/sprint
- **Mid-level dev:** 30-40 points/sprint
- **Senior dev:** 40-50 points/sprint

**Amelia's velocity:** Assuming mid-level (this is her second project) → Target 35-40 points/sprint

### Risk Buffer
- **Each sprint has 30-45% buffer** (24-36 hours unallocated)
- This buffer accounts for:
  - Unexpected bugs
  - Scope clarification
  - Third-party API issues (Stripe, Cloudflare)
  - Code review iterations
  - Manual testing

---

## Content Creation Parallel Track

**CRITICAL DEPENDENCY:** Lesson content must be ready by Week 8 for launch.

### Content Schedule (Parallel with Development)
```
Week 1-2: Script 10 lessons (10 hours)
Week 3-5: Record videos (40 hours)
Week 6-7: Edit videos, create exercises (30 hours)
Week 8: Upload to Cloudflare Stream, QA (10 hours)
Total: 90 hours over 8 weeks
```

### Content Milestones (Must Hit These Dates)
| Week | Milestone | Deliverable |
|------|-----------|-------------|
| Week 2 | Scripts complete | 10 lesson scripts approved |
| Week 5 | Videos recorded | 10 raw video files ready |
| Week 7 | Editing complete | 10 polished videos, exercises written |
| Week 8 | Upload complete | All lessons live in platform |

**Owner:** [TBD - ASSIGN BY MONDAY 3/3]  
**Fallback Plan:** If content slips, launch with 5 lessons (Full-Stack only), add iOS track in Sprint 5-6

---

## Quality Assurance Strategy

### Testing Approach

**Unit Tests (Vitest):**
- API route handlers
- Utility functions (auth helpers, access control)
- React hooks (custom hooks like `useLesson`, `useProgress`)
- **Target:** 60% code coverage

**Integration Tests:**
- Stripe webhook handling (mock Stripe events)
- Code execution API (mock Web Containers)
- Supabase queries (use test database)
- **Target:** Critical paths covered (auth, payment, progress)

**E2E Tests (Playwright):**
- Happy path: Signup → Free lesson → Paywall → Checkout
- Lesson page: Video playback, code execution, exercise submission
- Admin CMS: Create lesson, publish, verify visible
- **Target:** 5 critical user flows automated

### Manual QA Checklist (Week 8)
- [ ] Cross-browser testing (Chrome, Safari, Firefox, Edge)
- [ ] Mobile testing (iPhone, Android, iPad)
- [ ] Accessibility audit (axe DevTools, Lighthouse)
- [ ] Payment flow (real Stripe transaction in test mode)
- [ ] Video playback (all 10 lessons load correctly)
- [ ] Code execution (JS, TS, Swift samples run successfully)
- [ ] SEO validation (Google Search Console, meta tags)

### Definition of Done (Every Story)
- [ ] Code written and tested locally
- [ ] Unit tests added (if applicable)
- [ ] PR submitted and reviewed
- [ ] Deployed to staging (Vercel preview)
- [ ] Manual QA completed
- [ ] Merged to main and deployed to production

---

## Risk Register

### Technical Risks

| Risk | Impact | Likelihood | Mitigation | Owner |
|------|--------|------------|------------|-------|
| Code execution security (Docker sandbox escape) | High | Low | Use seccomp profiles, test with malicious code | Winston |
| Video DRM bypass (piracy) | Medium | Medium | Cloudflare signed URLs + watermark | Winston |
| Monaco Editor performance (large files) | Low | Low | Limit file size to 50KB | Amelia |
| Stripe webhook failures | Medium | Low | Retry logic (3 attempts), manual fallback | Amelia |
| Web Containers browser compat | Medium | Medium | Fallback to cloud VM, show warning | Amelia |
| Cloud VM cold start latency | Medium | High | Pre-warm containers ($50/mo cost) | Winston |

### Business Risks

| Risk | Impact | Likelihood | Mitigation | Owner |
|------|--------|------------|------------|-------|
| Content creation timeline slips | High | High | Start Week 1, weekly check-ins | Product Lead |
| Pricing too high ($50/mo) | High | Medium | A/B test post-launch, offer discounts | Product Lead |
| Free tier too restrictive (1 lesson) | Medium | Medium | Post-launch A/B test (1 vs 3 lessons) | Product Lead |
| Churn higher than projected (>5%) | Medium | High | Push annual subs, email drip campaigns | Product Lead |

### Scope Risks

| Risk | Impact | Likelihood | Mitigation | Owner |
|------|--------|------------|------------|-------|
| MVP creep (P1 features pulled in) | Medium | Medium | Enforce P0/P1 distinction, Product Lead approval required | Bob |
| Admin CMS underestimated | Medium | High | Simplify MVP (basic form, defer drag-and-drop) | Bob |
| Swift execution delayed | Medium | Medium | Launch Full-Stack only, add iOS in Sprint 5-6 | Winston |

---

## Communication Plan

### Daily Standups
- **Format:** Async (Slack message in #dev channel)
- **Time:** 9:00 AM CST
- **Template:**
  - Yesterday: [What I completed]
  - Today: [What I'm working on]
  - Blockers: [Any issues preventing progress]

### Sprint Planning (Every 2 Weeks)
- **Format:** 1-hour meeting (Zoom)
- **Attendees:** Product Lead, Bob (Scrum Master), Amelia (Dev), Winston (Architect - as needed)
- **Agenda:**
  1. Sprint review (previous sprint achievements)
  2. Sprint retrospective (what went well, what to improve)
  3. Sprint planning (commit to next sprint stories)

### Weekly Check-ins (Fridays)
- **Format:** 30-minute meeting
- **Purpose:** Review progress, address blockers, adjust plan if needed
- **Metrics reviewed:**
  - Story points completed vs planned
  - Velocity trend
  - Risk status updates

### Ad-Hoc Communication
- **Slack:** #dev channel (development updates)
- **GitHub:** PR reviews, code comments
- **Figma:** UX clarifications

---

## Success Metrics & KPIs

### Development Metrics (Track Weekly)
- **Velocity:** Story points completed per sprint (target: 40-50)
- **Cycle time:** Days from story start → deployment (target: <3 days)
- **Bug escape rate:** Bugs found in production vs staging (target: <5%)
- **Test coverage:** % of code covered by tests (target: >60%)

### Launch Metrics (Track at Week 8)
- **Performance:** Lighthouse score (target: >90)
- **Accessibility:** axe DevTools issues (target: 0 critical violations)
- **SEO:** Google PageSpeed Insights (target: >85)
- **Uptime:** Production availability (target: 99.9%)

### Product Metrics (Post-Launch, Week 9+)
- **Signups:** New users/week (target: 50+)
- **Free → Paid conversion:** % who subscribe after free lesson (target: 20%+)
- **Lesson completion rate:** % who finish Lesson 1 (target: 60%+)
- **Paywall view → Checkout:** % who click "Subscribe" (target: 40%+)
- **Checkout → Payment:** % who complete payment (target: 70%+)

---

## Deployment Strategy

### Environments
- **Local:** Developer machine (localhost:3000)
- **Staging:** Vercel preview deployments (preview-*.vercel.app)
- **Production:** vibeengineer.com

### Deployment Schedule
| Week | Environment | Purpose |
|------|-------------|---------|
| Week 1 | Staging | Initial deployment (empty app) |
| Week 2 | Staging | Auth functional |
| Week 4 | Staging | Lesson page demo |
| Week 6 | Staging | Payment flow testable |
| Week 8 | Production | Public launch |

### Rollback Plan
- Vercel allows instant rollback to previous deployment
- Database migrations: Revert via `npx supabase db reset --version <timestamp>`
- Manual intervention: Winston (Architect) + Amelia (Dev) on-call during launch week

---

## Launch Checklist (Week 8)

### Pre-Launch (Monday Week 8)
- [ ] All P0 stories completed and deployed to staging
- [ ] 10 lessons uploaded to Cloudflare Stream
- [ ] Stripe production keys configured
- [ ] Domain DNS pointed to Vercel
- [ ] SSL certificate active (HTTPS)
- [ ] Google Analytics / PostHog configured
- [ ] Sentry error tracking active
- [ ] E2E tests passing

### Launch Day (Wednesday Week 8)
- [ ] Deploy to production (vibeengineer.com)
- [ ] Smoke test (signup, login, watch lesson, checkout)
- [ ] Submit sitemap to Google Search Console
- [ ] Announce on social media (Twitter, LinkedIn)
- [ ] Post to Product Hunt (optional)
- [ ] Monitor Sentry for errors (first 24 hours)

### Post-Launch (Week 9+)
- [ ] Daily metrics review (signups, conversions, errors)
- [ ] User feedback collection (surveys, support tickets)
- [ ] Bug fixes (prioritize critical issues)
- [ ] Plan Sprint 5-6 (P1 features: Admin CMS improvements, bookmarks, achievements)

---

## Appendix: Story List

### Sprint 1 Stories (Foundation)
1. S1-01: Project setup (Next.js, Supabase, Vercel) — 3 points
2. S1-02: Database schema implementation — 8 points
3. S1-03: Supabase Auth setup — 5 points
4. S1-04: UI shell (layout, navigation, footer) — 5 points
5. S1-05: Design system implementation — 5 points
6. S1-06: Basic routing — 3 points
7. S1-07: Landing page — 8 points
8. S1-08: Pricing page — 5 points

### Sprint 2 Stories (Core Features)
9. S2-01: Video player component — 8 points
10. S2-02: Code editor component (Monaco) — 8 points
11. S2-03: Progress sidebar component — 5 points
12. S2-04: Lesson page layout — 8 points
13. S2-05: Dashboard page — 5 points
14. S2-06: Curriculum view — 5 points
15. S2-07: Progress tracking API — 5 points
16. S2-08: User profile page — 3 points

### Sprint 3 Stories (Payments & Content)
17. S3-01: Stripe Checkout integration — 8 points
18. S3-02: Stripe webhooks — 8 points
19. S3-03: Paywall gate — 5 points
20. S3-04: Customer portal — 3 points
21. S3-05: Admin CMS: Lesson list — 5 points
22. S3-06: Admin CMS: Lesson editor — 8 points
23. S3-07: Admin CMS: Publishing workflow — 3 points
24. S3-08: Seed 10 MVP lessons — 2 points

### Sprint 4 Stories (Polish & Launch)
25. S4-01: Landing page SEO — 3 points
26. S4-02: Pricing page polish — 2 points
27. S4-03: SEO optimization (meta, sitemap, robots) — 5 points
28. S4-04: PostHog integration — 3 points
29. S4-05: Sentry error tracking — 3 points
30. S4-06: Performance optimization — 8 points
31. S4-07: Responsive design polish — 5 points
32. S4-08: Bug fixes & deployment — 8 points

**Total: 32 stories, 168 points**

---

**Prepared by:** Bob (Scrum Master)  
**Reviewed by:** John (Product Lead), Winston (Architect)  
**Date:** 2026-02-28  
**Status:** APPROVED FOR EXECUTION ✅

**Next Actions:**
1. Amelia: Review sprint plan, prepare dev environment
2. Content Lead: Start lesson scripting (Week 1)
3. Product Lead: Approve story priorities, assign story IDs
4. Bob: Create individual story files in `/implementation-artifacts/stories/`

---

**Sprint 1 Kickoff Meeting:** Monday, March 3, 2026 @ 10:00 AM CST
