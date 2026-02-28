# Story: Project Setup (Next.js + Supabase + Vercel + GitHub)

**Sprint:** 1  
**Story Points:** 3  
**Priority:** P0  
**Assignee:** Amelia (Dev)  
**Dependencies:** None

---

## User Story

As a **developer**,  
I want **a fully configured Next.js 15 project with Supabase and Vercel deployment**,  
So that **I can start building features immediately with proper infrastructure in place**.

---

## Acceptance Criteria

**Functional:**
- [ ] Next.js 15 app initialized with TypeScript and App Router
- [ ] Supabase project created and configured (database, auth, storage)
- [ ] Vercel project connected to GitHub repo (auto-deploy on push)
- [ ] Environment variables configured in Vercel (.env.local for local dev)
- [ ] GitHub repository initialized with main branch protected
- [ ] README.md with setup instructions

**Non-functional:**
- [ ] Performance: Local dev server starts in <5 seconds
- [ ] Accessibility: N/A (infrastructure setup)
- [ ] Responsive: N/A (infrastructure setup)

**Definition of Done:**
- [ ] Code written and tested locally
- [ ] No unit tests required (infrastructure setup)
- [ ] PR submitted and reviewed (initial commit)
- [ ] Deployed to staging (Vercel preview URL functional)
- [ ] Manual QA: Dev server runs, Supabase connects
- [ ] Merged to main and deployed to production

---

## Technical Details

**Implementation approach:**
1. **Initialize Next.js 15 app:**
   ```bash
   npx create-next-app@latest vibe-engineer \
     --typescript \
     --tailwind \
     --app \
     --src-dir \
     --import-alias "@/*"
   cd vibe-engineer
   ```

2. **Install dependencies:**
   ```bash
   npm install @supabase/supabase-js @supabase/auth-helpers-nextjs
   npm install -D @types/node
   ```

3. **Create Supabase project:**
   - Go to https://supabase.com/dashboard
   - Create new project: "vibe-engineer-prod"
   - Note API URL and anon key
   - Create `.env.local`:
     ```
     NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
     NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx...
     SUPABASE_SERVICE_ROLE_KEY=eyJxxx...
     ```

4. **Initialize Supabase client:**
   - Create `lib/supabase/client.ts`:
     ```typescript
     import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
     
     export function createClient() {
       return createClientComponentClient()
     }
     ```
   
   - Create `lib/supabase/server.ts`:
     ```typescript
     import { createServerComponentClient } from '@supabase/auth-helpers-nextjs'
     import { cookies } from 'next/headers'
     
     export function createClient() {
       return createServerComponentClient({ cookies })
     }
     ```

5. **Set up Vercel:**
   - Install Vercel CLI: `npm i -g vercel`
   - Link project: `vercel link`
   - Configure env vars in Vercel dashboard
   - Enable auto-deploy on push to main

6. **Initialize Git:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Next.js 15 + Supabase setup"
   git remote add origin https://github.com/[org]/vibe-engineer.git
   git push -u origin main
   ```

**Files to create/modify:**
- `lib/supabase/client.ts`
- `lib/supabase/server.ts`
- `.env.local`
- `.env.example` (template for other devs)
- `README.md`
- `.gitignore` (exclude .env.local)

**Third-party integrations:**
- Supabase (database, auth, storage)
- Vercel (hosting, serverless functions)
- GitHub (version control, CI/CD)

**Testing strategy:**
- Manual: Run `npm run dev`, verify app loads at http://localhost:3000
- Manual: Test Supabase connection (query a test table)
- Manual: Push to GitHub, verify Vercel auto-deploy

---

## UX Reference

**Mockup:** N/A (infrastructure setup)  
**Prototype:** N/A  
**Design specs:** N/A

---

## Risks & Mitigation

**Risk 1:** Supabase project creation delay (manual approval required)  
**Mitigation:** Create Supabase account ahead of time, use free tier for MVP

**Risk 2:** Vercel deployment failures (environment variable misconfiguration)  
**Mitigation:** Use `.env.example` as checklist, verify env vars in Vercel dashboard before deploy

**Risk 3:** Git merge conflicts (working solo initially)  
**Mitigation:** N/A for MVP (single developer), establish branching strategy for future team growth

---

## Notes

- **Estimated time:** 3 hours (setup is straightforward, but requires documentation)
- **Supabase free tier limits:** 500MB database, 2GB storage, 50K monthly active users (sufficient for MVP)
- **Vercel free tier limits:** Unlimited personal projects, 100GB bandwidth/month
- **Next action:** Once setup is complete, proceed to Story S1-02 (Database Schema Implementation)
