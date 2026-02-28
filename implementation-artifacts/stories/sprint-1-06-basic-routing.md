# Story: Basic Routing (Home, Dashboard, Lesson Pages)

**Sprint:** 1  
**Story Points:** 3  
**Priority:** P0  
**Assignee:** Amelia (Dev)  
**Dependencies:** S1-04 (UI Shell)

---

## User Story

As a **user**,  
I want **to navigate between key pages (homepage, dashboard, lessons)**,  
So that **I can access different sections of the platform**.

---

## Acceptance Criteria

**Functional:**
- [ ] Homepage route (`/`) renders correctly
- [ ] Dashboard route (`/dashboard`) protected (requires auth)
- [ ] Lesson route (`/lessons/[slug]`) dynamic, protected
- [ ] Curriculum route (`/curriculum`) works
- [ ] 404 page for invalid routes
- [ ] Redirects work (e.g., `/` → `/dashboard` if logged in)

**Non-functional:**
- [ ] Performance: Route transitions <200ms
- [ ] SEO: Proper metadata on public pages (homepage)

**Definition of Done:**
- [ ] Code written and tested locally
- [ ] No unit tests required (routing infrastructure)
- [ ] PR submitted and reviewed
- [ ] Deployed to staging
- [ ] Manual QA: Navigate between routes, test redirects
- [ ] Merged to main and deployed to production

---

## Technical Details

**Implementation approach:**

1. **Create route files (Next.js App Router):**
   ```
   app/
   ├── page.tsx                      # Homepage (/)
   ├── dashboard/
   │   └── page.tsx                  # Dashboard (/dashboard)
   ├── lessons/
   │   └── [slug]/
   │       └── page.tsx              # Lesson (/lessons/react-state)
   ├── curriculum/
   │   └── page.tsx                  # Curriculum (/curriculum)
   └── not-found.tsx                 # 404 page
   ```

2. **Homepage (public):**
   - File: `app/page.tsx`
   ```typescript
   import { redirect } from 'next/navigation'
   import { createClient } from '@/lib/supabase/server'
   
   export default async function HomePage() {
     const supabase = createClient()
     const { data: { session } } = await supabase.auth.getSession()
     
     // Redirect logged-in users to dashboard
     if (session) {
       redirect('/dashboard')
     }
     
     return (
       <div>
         <h1>Welcome to VibeEngineer</h1>
         <p>Transform from vibe coder to professional engineer</p>
         {/* Will be replaced by S1-07 Landing Page */}
       </div>
     )
   }
   ```

3. **Dashboard (protected):**
   - File: `app/dashboard/page.tsx`
   ```typescript
   import { requireAuth } from '@/lib/auth'
   
   export default async function DashboardPage() {
     const user = await requireAuth() // Redirect if not logged in
     
     return (
       <div>
         <h1>Welcome, {user.email}</h1>
         {/* Will be replaced by S2-05 Dashboard implementation */}
       </div>
     )
   }
   ```

4. **Lesson page (dynamic, protected):**
   - File: `app/lessons/[slug]/page.tsx`
   ```typescript
   import { requireAuth } from '@/lib/auth'
   
   export default async function LessonPage({ params }: { params: { slug: string } }) {
     const user = await requireAuth()
     
     return (
       <div>
         <h1>Lesson: {params.slug}</h1>
         {/* Will be replaced by S2-04 Lesson Page implementation */}
       </div>
     )
   }
   ```

5. **404 page:**
   - File: `app/not-found.tsx`
   ```typescript
   import Link from 'next/link'
   
   export default function NotFound() {
     return (
       <div className="flex flex-col items-center justify-center min-h-screen">
         <h1 className="text-6xl font-bold text-purple-400">404</h1>
         <p className="text-xl text-text-tertiary mt-4">Page not found</p>
         <Link href="/dashboard" className="mt-6 px-6 py-3 bg-purple-500 rounded-lg">
           Go to Dashboard
         </Link>
       </div>
     )
   }
   ```

**Files to create/modify:**
- `app/page.tsx`
- `app/dashboard/page.tsx`
- `app/lessons/[slug]/page.tsx`
- `app/curriculum/page.tsx`
- `app/not-found.tsx`

**Testing strategy:**
- **Manual tests:**
  1. Visit `/` (logged out) → See homepage
  2. Visit `/` (logged in) → Redirected to `/dashboard`
  3. Visit `/dashboard` (logged out) → Redirected to `/login`
  4. Visit `/dashboard` (logged in) → See dashboard
  5. Visit `/lessons/test-lesson` → See lesson page
  6. Visit `/invalid-route` → See 404 page

---

## UX Reference

**Mockup:** N/A (basic routing, pages will be built in later stories)  
**Prototype:** N/A

---

## Risks & Mitigation

**Risk 1:** Middleware redirect loop (e.g., `/dashboard` → `/login` → `/dashboard`)  
**Mitigation:** Test middleware logic carefully, ensure redirects don't create loops

**Risk 2:** 404 page not rendering for dynamic routes  
**Mitigation:** Add `notFound()` function in dynamic routes if data not found

---

## Notes

- **Estimated time:** 3 hours
- **Next action:** Once routing is set up, proceed to S1-07 (Landing Page)
