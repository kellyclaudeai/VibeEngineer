# Story: Database Schema Implementation

**Sprint:** 1  
**Story Points:** 8  
**Priority:** P0  
**Assignee:** Amelia (Dev)  
**Dependencies:** S1-01 (Project Setup)

---

## User Story

As a **backend developer**,  
I want **a complete PostgreSQL database schema with all tables, indexes, and Row Level Security policies**,  
So that **the application can store user data, lessons, and progress securely**.

---

## Acceptance Criteria

**Functional:**
- [ ] All 15 core tables created (users, tracks, modules, lessons, user_progress, etc.)
- [ ] Foreign key relationships established with proper CASCADE/SET NULL behavior
- [ ] All indexes created for performance (user_id, lesson_id, created_at)
- [ ] Row Level Security (RLS) policies enabled on user-facing tables
- [ ] Triggers set up (auto-update updated_at, calculate completion status)
- [ ] Seed data inserted (2 tracks, 8 modules)
- [ ] Materialized views created for analytics

**Non-functional:**
- [ ] Performance: Queries execute in <50ms (tested with sample data)
- [ ] Security: RLS policies prevent unauthorized data access
- [ ] Data integrity: Foreign keys enforce referential integrity

**Definition of Done:**
- [ ] Code written and tested locally (Supabase local dev)
- [ ] Migration file created and tested
- [ ] PR submitted and reviewed
- [ ] Deployed to staging (Supabase staging project)
- [ ] Manual QA: Test queries work, RLS policies enforced
- [ ] Merged to main and deployed to production

---

## Technical Details

**Implementation approach:**

1. **Create Supabase migration file:**
   ```bash
   npx supabase migration new initial_schema
   ```

2. **Copy schema from Architecture doc (Section 2.2):**
   - Copy complete SQL schema from `/planning-artifacts/architecture.md`
   - Create file: `supabase/migrations/20260228_initial_schema.sql`

3. **Execute schema locally:**
   ```bash
   npx supabase db reset
   ```

4. **Verify tables created:**
   ```sql
   SELECT table_name FROM information_schema.tables 
   WHERE table_schema = 'public';
   ```

5. **Test RLS policies:**
   - Create test user
   - Attempt to query another user's data (should fail)
   - Query own data (should succeed)

6. **Seed data:**
   ```sql
   INSERT INTO public.tracks (id, slug, title, description, sequence, is_published) VALUES
   ('full-stack', 'full-stack', 'Full-Stack Development', 'Master modern web development', 1, true),
   ('ios', 'ios', 'iOS Development', 'Build professional iOS apps', 2, true);
   
   INSERT INTO public.modules (track_id, slug, title, description, sequence, is_published) VALUES
   ('full-stack', 'foundations', 'Foundations', 'CS fundamentals', 1, true),
   ('full-stack', 'web-engineering', 'Web Engineering', 'React, Next.js', 2, true),
   -- ... (continue for all 8 modules)
   ```

**Files to create/modify:**
- `supabase/migrations/20260228_initial_schema.sql`
- `supabase/seed.sql` (optional, for test data)

**Database tables (from Architecture):**
- `users` (extends Supabase auth.users)
- `tracks`, `modules`, `lessons`
- `user_progress`, `bookmarks`, `notes`
- `activity_log`, `user_streaks`, `achievements`, `user_achievements`
- `lesson_drafts`, `curriculum_versions`
- `discussion_threads`, `discussion_replies`, `discussion_votes` (Post-MVP)

**Testing strategy:**
- **Unit tests:** N/A (SQL schema, not application code)
- **Integration tests:** Test RLS policies with test users
- **Manual testing:**
  1. Create test user via Supabase auth
  2. Insert sample user_progress record
  3. Query as different user (should fail with RLS)
  4. Verify triggers fire (updated_at auto-updates)

---

## UX Reference

**Mockup:** N/A (backend database schema)  
**Prototype:** N/A  
**Design specs:** Architecture document, Section 2 (Database Design)

---

## Risks & Mitigation

**Risk 1:** RLS policies too complex, causing query performance issues  
**Mitigation:** Test with sample data (100 users, 1000 progress records), measure query time. Optimize indexes if needed.

**Risk 2:** Migration fails in production (schema conflicts)  
**Mitigation:** Test migration on staging environment first. Use Supabase dashboard to verify schema before applying to production.

**Risk 3:** Seed data incorrect (wrong module/lesson sequence)  
**Mitigation:** Double-check seed data against UX design (curriculum structure). Verify in Supabase table editor.

---

## Notes

- **Estimated time:** 8 hours
  - 2 hours: Copy/adapt schema from Architecture doc
  - 2 hours: Create migration, test locally
  - 2 hours: Set up RLS policies, test access control
  - 2 hours: Seed data, verify integrity

- **Schema reference:** `/planning-artifacts/architecture.md` Section 2.2 (Complete Database Schema)

- **RLS Policy Example:**
  ```sql
  CREATE POLICY "Users can view own profile" ON public.users
    FOR SELECT USING (auth.uid() = id);
  ```

- **Trigger Example:**
  ```sql
  CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  ```

- **Next action:** Once schema is deployed, proceed to S1-03 (Supabase Auth Setup)
