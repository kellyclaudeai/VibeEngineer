# Sprint 3 Plan — VibeEngineer

**Sprint:** 3 of 4 (Payments & Content)  
**Timeline:** Weeks 5-6 (March 3-14, 2026)  
**Target Points:** 42 points  
**Dependencies:** Sprint 2 complete ✅ (47/47 points, 100%)  
**Team:** Amelia (Dev), 40 hours/week  
**Status:** Ready for Execution

---

## Executive Summary

Sprint 3 delivers the monetization layer and content authoring tools for VibeEngineer. By the end of this sprint, users can subscribe via Stripe, premium lessons are gated behind a paywall, and instructors can create/publish lessons through an admin CMS.

**Key Outcomes:**
- ✅ Stripe Checkout integration functional (test mode)
- ✅ Paywall enforces 1 free lesson limit
- ✅ Customer portal allows subscription management
- ✅ Admin CMS enables lesson creation and publishing
- ✅ 10 MVP lessons seeded (5 Full-Stack + 5 iOS)

**Critical Dependencies:**
- Sprint 2 must be 100% complete (lesson page, progress tracking) ✅
- Content owner decision by Monday 3/3 (who creates lesson content?)

---

## Sprint Objectives

### 1. Payments Infrastructure
Integrate Stripe for subscription-based payments, including:
- Stripe Checkout session creation
- Webhook handling for subscription lifecycle events
- Payment success → Grant premium access
- Customer portal for subscription management

### 2. Paywall Enforcement
Implement access control to monetize premium content:
- 1 free lesson per user (first lesson of any track)
- Paywall modal appears when user attempts to access premium lesson
- Redirect to Stripe Checkout on "Subscribe" button click
- Update lesson page to show lock icon for premium lessons

### 3. Admin CMS
Build content management tools for instructors:
- Lesson list page (CRUD operations, filters, search)
- Lesson editor (markdown, code blocks, video URL, exercises)
- Publishing workflow (draft → published status)

### 4. Content Seeding
Populate MVP curriculum with 10 lessons:
- 5 Full-Stack lessons (React, Node.js, deployment)
- 5 iOS lessons (Swift basics, UIKit, networking)
- Each lesson includes: Title, description, video URL, code template, exercises

---

## Story Breakdown (8 Stories, 42 Points)

### Sequential Block 1: Stripe Integration (13 points)
**Timeline:** Days 1-3 (Monday 3/3 - Wednesday 3/5)

| Story ID | Title | Points | Assignee | Dependencies |
|----------|-------|--------|----------|--------------|
| sprint-3-01 | Stripe Checkout integration | 8 | Amelia | Sprint 2 complete |
| sprint-3-02 | Stripe webhooks | 5 | Amelia | sprint-3-01 complete |

**Why sequential:**
- Webhooks require Stripe API keys and Checkout session structure from 3-01
- Must test Checkout flow before implementing webhook handlers

---

### Parallel Block 1: Paywall + Portal (8 points)
**Timeline:** Days 3-5 (Thursday 3/6 - Friday 3/7)

| Story ID | Title | Points | Assignee | Dependencies |
|----------|-------|--------|----------|--------------|
| sprint-3-03 | Paywall gate | 5 | Amelia | sprint-3-02 complete (subscription status in DB) |
| sprint-3-04 | Customer portal | 3 | Amelia | sprint-3-01 complete (Stripe API configured) |

**Why parallel:**
- Stories 3-03 and 3-04 can be developed simultaneously
- Both depend on Stripe integration but don't depend on each other
- Paywall uses subscription status from DB (updated by webhooks)
- Customer portal only needs Stripe API keys

---

### Sequential Block 2: Admin CMS (16 points)
**Timeline:** Days 6-9 (Monday 3/10 - Thursday 3/13)

| Story ID | Title | Points | Assignee | Dependencies |
|----------|-------|--------|----------|--------------|
| sprint-3-05 | Admin CMS: Lesson list | 5 | Amelia | sprint-3-04 complete |
| sprint-3-06 | Admin CMS: Lesson editor | 8 | Amelia | sprint-3-05 complete |
| sprint-3-07 | Admin CMS: Publishing workflow | 3 | Amelia | sprint-3-06 complete |

**Why sequential:**
- Lesson list page must exist before building lesson editor
- Publishing workflow depends on editor structure (draft vs published status)
- Each story builds on the previous one

---

### Sequential Block 3: Content Seeding (5 points)
**Timeline:** Day 10 (Friday 3/14)

| Story ID | Title | Points | Assignee | Dependencies |
|----------|-------|--------|----------|--------------|
| sprint-3-08 | Seed 10 MVP lessons | 5 | Amelia + Content Owner | sprint-3-07 complete |

**Why last:**
- Cannot seed lessons until CMS is functional
- Requires collaboration with content owner (scripts, videos ready)
- Acts as final integration test for CMS → Lesson page flow

---

## Dependency Map

```
┌─────────────────────────────────────────────────────────────────────┐
│                         SPRINT 3 DEPENDENCIES                        │
└─────────────────────────────────────────────────────────────────────┘

Sprint 2 Complete (47/47 points) ✅
        │
        ├─> sprint-3-01 (Stripe Checkout) [8 pts]
        │       │
        │       ├─> sprint-3-02 (Stripe Webhooks) [5 pts]
        │       │       │
        │       │       ├─> sprint-3-03 (Paywall Gate) [5 pts]
        │       │       │
        │       ├───────┴─> sprint-3-04 (Customer Portal) [3 pts]
        │                       │
        └───────────────────────┴─> sprint-3-05 (Admin CMS: Lesson List) [5 pts]
                                        │
                                        └─> sprint-3-06 (Admin CMS: Lesson Editor) [8 pts]
                                                │
                                                └─> sprint-3-07 (Admin CMS: Publishing) [3 pts]
                                                        │
                                                        └─> sprint-3-08 (Seed MVP Lessons) [5 pts]

CRITICAL PATH: 3-01 → 3-02 → 3-05 → 3-06 → 3-07 → 3-08 (34 points)
PARALLEL WORK: 3-03 and 3-04 can run alongside 3-02 (saves 2-3 hours)
```

---

## Sprint Completion Criteria

### Functional Criteria
- [ ] **Stripe Checkout functional** — User can click "Subscribe" and complete payment in test mode
- [ ] **Webhooks update database** — `subscriptions` table reflects subscription status (active, canceled, past_due)
- [ ] **Paywall enforces access** — Non-subscribers see paywall modal after viewing 1 free lesson
- [ ] **Customer portal accessible** — "Manage Subscription" button in user profile redirects to Stripe portal
- [ ] **Admin CMS operational** — Instructors can create, edit, and publish lessons via `/admin/lessons`
- [ ] **10 MVP lessons seeded** — Database contains 10 published lessons (5 Full-Stack + 5 iOS)
- [ ] **Lessons visible to students** — All 10 lessons appear in curriculum view and are playable

### Non-Functional Criteria
- [ ] **Security:** Stripe webhook signatures verified (prevents replay attacks)
- [ ] **Security:** Admin CMS protected by role-based access control (only instructors/admins can access)
- [ ] **Performance:** Checkout session creation <2 seconds
- [ ] **Error handling:** Failed payments show user-friendly error message
- [ ] **Accessibility:** Paywall modal keyboard-navigable (ESC to close, Tab to cycle buttons)

### Integration Tests
- [ ] **End-to-end payment flow:**
  1. User signs up → Watches free lesson → Sees paywall
  2. Clicks "Subscribe" → Redirects to Stripe Checkout
  3. Completes payment (test card: `4242 4242 4242 4242`)
  4. Redirects to success page → Premium access granted
  5. Can now access all lessons
  
- [ ] **Webhook reliability:**
  1. Simulate `customer.subscription.created` webhook → User gains access
  2. Simulate `customer.subscription.deleted` webhook → User loses access
  3. Simulate `invoice.payment_failed` webhook → User marked as past_due

- [ ] **Admin CMS workflow:**
  1. Instructor logs in → Navigates to `/admin/lessons`
  2. Creates new lesson → Adds markdown content, video URL, exercises
  3. Publishes lesson → Lesson appears in student curriculum view
  4. Student can play lesson video and write code

---

## Risks & Mitigation Strategies

### Technical Risks

| Risk | Impact | Likelihood | Mitigation | Owner |
|------|--------|------------|------------|-------|
| **Stripe webhook signing verification complex** | High | Medium | Use Stripe SDK's built-in `stripe.webhooks.constructEvent()`, test with Stripe CLI | Amelia |
| **Webhook events lost (network failure)** | High | Low | Implement retry logic (3 attempts), log failures to Sentry, manual admin reconciliation | Amelia |
| **Paywall bypass (client-side check only)** | Critical | Medium | Enforce access control on API level (server-side check before lesson data is returned) | Amelia |
| **Admin CMS unauthorized access** | Critical | Low | Use Supabase RLS policies (only `user.role = 'instructor'` can access `/admin/*` pages) | Amelia |
| **Monaco editor breaks in CMS** | Medium | Low | Reuse existing CodeEditor component from Sprint 2 | Amelia |

### Content Risks

| Risk | Impact | Likelihood | Mitigation | Owner |
|------|--------|------------|------------|-------|
| **Content creation timeline slips** | High | High | Start content creation Monday 3/3, weekly check-ins, simplify lessons if needed | Product Lead |
| **Content owner not decided by 3/3** | Critical | Medium | Product Lead decision by Friday 2/28, fallback: Launch with 5 lessons (Full-Stack only) | Product Lead |
| **Video recording quality issues** | Medium | Medium | Use Loom or OBS for screen recording, test with 1 lesson first | Content Owner |
| **Exercise complexity underestimated** | Medium | High | Start with simple exercises (console.log challenges), iterate post-launch | Content Owner |

### Schedule Risks

| Risk | Impact | Likelihood | Mitigation | Owner |
|------|--------|------------|------------|-------|
| **Sprint 3 slips to Week 7** | Medium | Low | 42 points is within safe capacity (30h buffer), defer sprint-3-08 to Sprint 4 if needed | Bob |
| **Stripe integration blocked by API limits** | Low | Low | Use Stripe test mode (no limits), upgrade to production in Week 8 | Amelia |
| **CMS complexity exceeds estimates** | Medium | Medium | Simplify MVP (no drag-and-drop, basic form only), defer advanced features to P1 | Amelia |

---

## Success Metrics

### Sprint Velocity
- **Target velocity:** 42 points in 2 weeks (21 points/week)
- **Buffer:** 38 hours remaining (80h capacity - 42h estimated work)
- **Comparison:** Sprint 1 = 42 points, Sprint 2 = 47 points (Amelia's velocity is 42-47 points/sprint)

### Code Quality
- **Test coverage:** Maintain >60% (add unit tests for Stripe webhook handlers)
- **Lighthouse score:** Maintain >90 (no regression from Sprint 2)
- **Sentry errors:** <5 new production errors during sprint

### Product Metrics (Post-Sprint)
- **Paywall view → Checkout:** Target 40% click-through rate
- **Checkout → Payment:** Target 70% completion rate (Stripe industry average)
- **Free → Paid conversion:** Target 20% after 7 days (optimistic for MVP)

---

## Testing Strategy

### Unit Tests (Vitest)
**New tests required:**
- `POST /api/checkout/session` — Creates Stripe Checkout session
- `POST /api/webhooks/stripe` — Handles subscription lifecycle events
- `GET /api/lessons/:id/access` — Returns `canAccess: boolean` based on user subscription
- `usePaywall()` hook — Returns `showPaywall: boolean` based on user status

**Example test:**
```typescript
// __tests__/api/webhooks/stripe.test.ts
import { POST } from '@/app/api/webhooks/stripe/route';

describe('Stripe Webhooks', () => {
  it('grants access when subscription created', async () => {
    const event = stripe.webhooks.constructEvent(
      mockWebhookPayload,
      'whsec_test_secret'
    );
    
    const response = await POST({ body: event });
    
    expect(response.status).toBe(200);
    expect(getUserSubscription(userId)).toEqual({ status: 'active' });
  });
});
```

### Integration Tests
**Stripe Checkout flow:**
1. Mock Stripe API responses (use `stripe-mock` library)
2. Test session creation → Redirect to Checkout
3. Test success redirect → Webhook handler → Database update

**Paywall enforcement:**
1. Mock user with 0 lessons completed → No paywall
2. Mock user with 1 lesson completed → Paywall appears on lesson 2
3. Mock subscribed user → No paywall

### Manual QA Checklist
- [ ] **Stripe Checkout:** Complete payment with test card, verify redirect to success page
- [ ] **Webhooks:** Use Stripe CLI to trigger webhook events, verify database updates
- [ ] **Paywall modal:** Test on mobile (768px) and desktop (1440px)
- [ ] **Customer portal:** Click "Manage Subscription", verify redirect to Stripe portal
- [ ] **Admin CMS:** Create lesson, publish, verify appears in curriculum
- [ ] **Security:** Try accessing `/admin/lessons` as non-instructor (should 403)
- [ ] **Cross-browser:** Test on Chrome, Safari, Firefox

---

## Communication Plan

### Daily Standup (9:00 AM CST, Async)
**Template:**
- Yesterday: [Story completed, blockers resolved]
- Today: [Story in progress, estimated completion]
- Blockers: [Stripe API issues, content delays, etc.]

### Mid-Sprint Check-in (Thursday 3/6, 2:00 PM CST)
**Agenda:**
- Review progress (stories 3-01 through 3-04 should be complete)
- Address blockers (Stripe webhook issues, etc.)
- Adjust timeline if needed (e.g., defer sprint-3-08 if CMS slips)

### Sprint Review (Friday 3/14, 3:00 PM CST)
**Demo:**
- End-to-end payment flow (signup → free lesson → paywall → checkout → premium access)
- Admin CMS workflow (create lesson → publish → view as student)
- 10 MVP lessons live in curriculum

**Attendees:**
- Product Lead (John)
- Scrum Master (Bob)
- Developer (Amelia)
- Content Owner (TBD)

### Retrospective (Friday 3/14, 4:00 PM CST)
**Questions:**
- What went well? (e.g., Stripe integration smoother than expected)
- What didn't go well? (e.g., CMS complexity underestimated)
- What to improve in Sprint 4? (e.g., better time estimates for UI work)

---

## Sprint 4 Preview

**Theme:** Polish & Launch  
**Timeline:** Weeks 7-8 (March 17-28, 2026)  
**Estimated Points:** 37 points

**Key Stories:**
- SEO optimization (meta tags, sitemap, Open Graph)
- Analytics integration (PostHog, Sentry)
- Performance optimization (caching, lazy loading)
- Responsive design polish (mobile/tablet edge cases)
- Bug fixes and manual QA
- Production deployment (vibeengineer.com live)

**Launch Date:** Friday, March 28, 2026 🚀

---

## Appendix: Story List

### Sprint 3 Stories (Payments & Content)

1. **sprint-3-01:** Stripe Checkout integration — 8 points
2. **sprint-3-02:** Stripe webhooks — 5 points
3. **sprint-3-03:** Paywall gate — 5 points
4. **sprint-3-04:** Customer portal — 3 points
5. **sprint-3-05:** Admin CMS: Lesson list — 5 points
6. **sprint-3-06:** Admin CMS: Lesson editor — 8 points
7. **sprint-3-07:** Admin CMS: Publishing workflow — 3 points
8. **sprint-3-08:** Seed 10 MVP lessons — 5 points

**Total:** 42 points  
**Estimated hours:** 42 hours (with 20% buffer = 50 hours)  
**Available capacity:** 80 hours (40 hours/week × 2 weeks)  
**Buffer:** 30 hours (38% safety margin)

---

**Prepared by:** Bob (Scrum Master)  
**Reviewed by:** John (Product Lead), Winston (Architect)  
**Date:** 2026-02-28  
**Status:** APPROVED FOR EXECUTION ✅

**Next Actions:**
1. ✅ Product Lead: Decide content owner by Monday 3/3
2. ✅ Amelia: Review Sprint 3 plan, prepare Stripe account (test mode)
3. ✅ Bob: Create individual story files (`sprint-3-01.md` through `sprint-3-08.md`)
4. ✅ Content Owner: Begin lesson scripting (Week 5)

**Sprint 3 Kickoff Meeting:** Monday, March 3, 2026 @ 10:00 AM CST
