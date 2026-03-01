```markdown
# VibeEngineer Database Schema Documentation

**Last Updated:** 2026-02-28  
**Database:** PostgreSQL 15+ (Supabase)  
**Migration File:** `supabase/migrations/20260228173400_initial_schema.sql`

---

## Table of Contents

1. [Overview](#overview)
2. [Schema Diagram](#schema-diagram)
3. [Tables](#tables)
4. [Indexes](#indexes)
5. [Row-Level Security (RLS)](#row-level-security-rls)
6. [Triggers & Functions](#triggers--functions)
7. [Materialized Views](#materialized-views)
8. [Seed Data](#seed-data)
9. [Common Queries](#common-queries)

---

## Overview

The VibeEngineer database consists of **20 tables** organized into the following categories:

- **Users & Authentication** (1 table): `users`
- **Curriculum** (3 tables): `tracks`, `modules`, `lessons`
- **User Progress** (3 tables): `user_progress`, `bookmarks`, `notes`
- **Activity & Analytics** (3 tables): `activity_log`, `user_streaks`, `user_achievements`
- **Admin & CMS** (2 tables): `lesson_drafts`, `curriculum_versions`
- **Community** (3 tables, Post-MVP): `discussion_threads`, `discussion_replies`, `discussion_votes`
- **Achievements** (1 table): `achievements`

**Database Design Principles:**
- Third Normal Form (3NF) for core entities
- UUID primary keys (security, no sequential ID leakage)
- JSONB for flexible content (exercises, code templates)
- Soft deletes with `deleted_at` timestamps
- Automatic `updated_at` timestamps via triggers

---

## Schema Diagram

```
users (1) ──┬──> (N) user_progress
            ├──> (N) bookmarks
            ├──> (N) notes
            ├──> (N) activity_log
            └──> (N) user_achievements

tracks (1) ──> (N) modules
modules (1) ──> (N) lessons
lessons (1) ──┬──> (N) user_progress
              ├──> (N) bookmarks
              └──> (N) discussion_threads

achievements (1) ──> (N) user_achievements
discussion_threads (1) ──> (N) discussion_replies
```

---

## Tables

### 1. `users`

**Purpose:** User profiles extending Supabase `auth.users`

**Columns:**

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY, FK → `auth.users(id)` | User ID (from Supabase auth) |
| `email` | TEXT | UNIQUE, NOT NULL | User email |
| `full_name` | TEXT | | Full name |
| `username` | TEXT | UNIQUE | Username (optional) |
| `avatar_url` | TEXT | | Profile picture URL |
| `role` | TEXT | NOT NULL, DEFAULT 'free' | User role: `free`, `premium`, `admin`, `instructor` |
| `timezone` | TEXT | DEFAULT 'UTC' | User timezone |
| `preferred_track` | TEXT | | Preferred learning track: `full-stack`, `ios` |
| `learning_goal` | TEXT | | User's learning goal (free text) |
| `stripe_customer_id` | TEXT | UNIQUE | Stripe customer ID |
| `stripe_subscription_id` | TEXT | | Stripe subscription ID |
| `subscription_status` | TEXT | | Subscription status: `active`, `canceled`, `past_due`, `trialing`, `unpaid` |
| `subscription_plan` | TEXT | | Subscription plan: `monthly`, `annual` |
| `subscription_start_date` | TIMESTAMPTZ | | Subscription start date |
| `subscription_end_date` | TIMESTAMPTZ | | Subscription end date |
| `subscription_cancel_at` | TIMESTAMPTZ | | Scheduled cancellation date |
| `email_verified` | BOOLEAN | DEFAULT FALSE | Email verification status |
| `last_login_at` | TIMESTAMPTZ | | Last login timestamp |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Account creation timestamp |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Last update timestamp (auto-updated) |
| `deleted_at` | TIMESTAMPTZ | | Soft delete timestamp |

**Indexes:**
- `idx_users_email` (email)
- `idx_users_username` (username)
- `idx_users_stripe_customer_id` (stripe_customer_id)
- `idx_users_role` (role)
- `idx_users_subscription_status` (subscription_status)

**RLS Policies:**
- Users can view their own profile
- Users can update their own profile

---

### 2. `tracks`

**Purpose:** Learning tracks (Full-Stack, iOS)

**Columns:**

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | TEXT | PRIMARY KEY | Track ID (e.g., 'full-stack', 'ios') |
| `slug` | TEXT | UNIQUE, NOT NULL | URL-friendly slug |
| `title` | TEXT | NOT NULL | Track title |
| `description` | TEXT | | Track description |
| `prerequisites` | TEXT | | Prerequisites (markdown) |
| `learning_outcomes` | TEXT[] | | Array of learning outcomes |
| `total_lessons` | INT | DEFAULT 0 | Total published lessons |
| `total_duration_minutes` | INT | DEFAULT 0 | Total duration |
| `icon_url` | TEXT | | Track icon URL |
| `sequence` | INT | NOT NULL | Display order |
| `is_published` | BOOLEAN | DEFAULT FALSE | Published status |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Creation timestamp |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Last update timestamp |

**Seed Data:**
- `full-stack`: Full-Stack Development
- `ios`: iOS Development

---

### 3. `modules`

**Purpose:** Modules within tracks (4 per track)

**Columns:**

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Module ID |
| `track_id` | TEXT | NOT NULL, FK → `tracks(id)` | Parent track |
| `slug` | TEXT | NOT NULL | URL-friendly slug |
| `title` | TEXT | NOT NULL | Module title |
| `description` | TEXT | | Module description |
| `sequence` | INT | NOT NULL | Order within track |
| `total_lessons` | INT | DEFAULT 0 | Lesson count |
| `total_duration_minutes` | INT | DEFAULT 0 | Total duration |
| `is_published` | BOOLEAN | DEFAULT FALSE | Published status |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Creation timestamp |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Last update timestamp |

**Unique Constraints:**
- `(track_id, slug)` - Slug unique within track
- `(track_id, sequence)` - Sequence unique within track

**Indexes:**
- `idx_modules_track_id` (track_id)
- `idx_modules_sequence` (track_id, sequence)

**Seed Data:**
- Full-Stack: Foundations, Web Engineering, Backend Systems, System Design
- iOS: Swift Foundations, SwiftUI & Modern iOS, iOS Architecture, Professional iOS

---

### 4. `lessons`

**Purpose:** Individual lessons with video, code, and exercises

**Columns:**

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Lesson ID |
| `module_id` | UUID | NOT NULL, FK → `modules(id)` | Parent module |
| `track_id` | TEXT | NOT NULL, FK → `tracks(id)` | Parent track (denormalized for queries) |
| `slug` | TEXT | UNIQUE, NOT NULL | URL-friendly slug |
| `title` | TEXT | NOT NULL | Lesson title |
| `description` | TEXT | | Lesson description |
| `sequence` | INT | NOT NULL | Order within module |
| `estimated_duration_minutes` | INT | NOT NULL | Estimated completion time |
| `difficulty` | TEXT | | Difficulty: `beginner`, `intermediate`, `advanced` |
| `learning_objectives` | TEXT[] | | Array of learning objectives |
| `video_url` | TEXT | | Cloudflare Stream video ID |
| `video_duration_seconds` | INT | | Video duration |
| `captions_url` | TEXT | | Captions file URL |
| `content_markdown` | TEXT | | Lesson content (markdown) |
| `code_template` | JSONB | | Code starter template: `{language, files: [{name, content}]}` |
| `exercises` | JSONB | | Exercises: `[{type, title, problemStatement, testCases}]` |
| `resources` | JSONB | | Resources: `[{title, url, type}]` |
| `tags` | TEXT[] | | Searchable tags |
| `is_free` | BOOLEAN | DEFAULT FALSE | Free lesson (no subscription required) |
| `is_published` | BOOLEAN | DEFAULT FALSE | Published status |
| `meta_title` | TEXT | | SEO meta title |
| `meta_description` | TEXT | | SEO meta description |
| `author_id` | UUID | FK → `users(id)` | Lesson author |
| `published_at` | TIMESTAMPTZ | | Publication timestamp |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Creation timestamp |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Last update timestamp |
| `deleted_at` | TIMESTAMPTZ | | Soft delete timestamp |

**Unique Constraints:**
- `(module_id, sequence)` - Sequence unique within module

**Indexes:**
- `idx_lessons_module_id` (module_id)
- `idx_lessons_track_id` (track_id)
- `idx_lessons_slug` (slug)
- `idx_lessons_is_published` (is_published)
- `idx_lessons_is_free` (is_free)
- `idx_lessons_sequence` (module_id, sequence)
- `idx_lessons_tags` (tags) - GIN index for array search

**RLS Policies:**
- Published lessons visible to all authenticated users
- Unpublished lessons visible only to admins/instructors

---

### 5. `user_progress`

**Purpose:** Track user progress per lesson

**Columns:**

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Progress record ID |
| `user_id` | UUID | NOT NULL, FK → `users(id)` | User |
| `lesson_id` | UUID | NOT NULL, FK → `lessons(id)` | Lesson |
| `status` | TEXT | NOT NULL, DEFAULT 'not_started' | Status: `not_started`, `in_progress`, `completed` |
| `video_progress_percent` | INT | DEFAULT 0, CHECK (0-100) | Video watch progress (%) |
| `last_video_timestamp_seconds` | INT | DEFAULT 0 | Last video position (seconds) |
| `total_video_watch_seconds` | INT | DEFAULT 0 | Total watch time |
| `exercises_completed` | INT | DEFAULT 0 | Exercises completed |
| `total_exercises` | INT | DEFAULT 0 | Total exercises |
| `exercise_score_percent` | INT | DEFAULT 0 | Average exercise score (%) |
| `exercise_attempts` | JSONB | DEFAULT '[]' | Exercise attempt history |
| `code_snapshots` | JSONB | DEFAULT '[]' | Code snapshots (history feature) |
| `time_spent_minutes` | INT | DEFAULT 0 | Total time spent |
| `first_started_at` | TIMESTAMPTZ | | First start timestamp |
| `last_viewed_at` | TIMESTAMPTZ | | Last view timestamp |
| `completed_at` | TIMESTAMPTZ | | Completion timestamp |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Creation timestamp |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Last update timestamp |

**Unique Constraints:**
- `(user_id, lesson_id)` - One progress record per user per lesson

**Indexes:**
- `idx_user_progress_user_id` (user_id)
- `idx_user_progress_lesson_id` (lesson_id)
- `idx_user_progress_status` (user_id, status)
- `idx_user_progress_last_viewed` (user_id, last_viewed_at DESC)

**RLS Policies:**
- Users can view and update their own progress only

**Triggers:**
- `update_lesson_completion` - Auto-updates status to `completed` when criteria met

---

### 6. `bookmarks`

**Purpose:** User-saved lessons

**Columns:**

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Bookmark ID |
| `user_id` | UUID | NOT NULL, FK → `users(id)` | User |
| `lesson_id` | UUID | NOT NULL, FK → `lessons(id)` | Bookmarked lesson |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Bookmark timestamp |

**Unique Constraints:**
- `(user_id, lesson_id)` - One bookmark per lesson per user

**Indexes:**
- `idx_bookmarks_user_id` (user_id)
- `idx_bookmarks_lesson_id` (lesson_id)

**RLS Policies:**
- Users can manage their own bookmarks only

---

### 7. `notes`

**Purpose:** User notes per lesson

**Columns:**

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Note ID |
| `user_id` | UUID | NOT NULL, FK → `users(id)` | User |
| `lesson_id` | UUID | NOT NULL, FK → `lessons(id)` | Lesson |
| `content` | TEXT | NOT NULL | Note content (markdown) |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Creation timestamp |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Last update timestamp |

**Unique Constraints:**
- `(user_id, lesson_id)` - One note per lesson per user

**Indexes:**
- `idx_notes_user_id` (user_id)
- `idx_notes_lesson_id` (lesson_id)
- `idx_notes_content_search` (to_tsvector('english', content)) - Full-text search

**RLS Policies:**
- Users can manage their own notes only

---

### 8. `activity_log`

**Purpose:** Activity tracking for analytics and streaks

**Columns:**

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Activity ID |
| `user_id` | UUID | NOT NULL, FK → `users(id)` | User |
| `event_type` | TEXT | NOT NULL | Event type (e.g., 'lesson_started', 'video_played') |
| `lesson_id` | UUID | FK → `lessons(id)` | Related lesson (nullable) |
| `track_id` | TEXT | FK → `tracks(id)` | Related track (nullable) |
| `metadata` | JSONB | DEFAULT '{}' | Event-specific metadata |
| `session_id` | TEXT | | Session identifier |
| `ip_address` | INET | | User IP address |
| `user_agent` | TEXT | | User agent string |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Event timestamp |

**Indexes:**
- `idx_activity_log_user_id` (user_id)
- `idx_activity_log_event_type` (event_type)
- `idx_activity_log_lesson_id` (lesson_id)
- `idx_activity_log_created_at` (created_at DESC)
- `idx_activity_log_user_date` (user_id, created_at DESC)

**RLS Policies:**
- Users can view their own activity only

---

### 9. `user_streaks`

**Purpose:** User learning streaks (denormalized for performance)

**Columns:**

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `user_id` | UUID | PRIMARY KEY, FK → `users(id)` | User |
| `current_streak` | INT | DEFAULT 0 | Current consecutive days |
| `longest_streak` | INT | DEFAULT 0 | Longest streak ever |
| `last_activity_date` | DATE | | Last activity date |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Last update timestamp |

---

### 10. `achievements`

**Purpose:** Achievement definitions

**Columns:**

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Achievement ID |
| `slug` | TEXT | UNIQUE, NOT NULL | URL-friendly slug |
| `title` | TEXT | NOT NULL | Achievement title |
| `description` | TEXT | | Description |
| `icon_url` | TEXT | | Icon URL |
| `criteria_type` | TEXT | NOT NULL | Criteria type (e.g., 'lesson_count', 'streak') |
| `criteria_value` | JSONB | | Criteria data (e.g., `{"count": 10}`) |
| `points` | INT | DEFAULT 0 | Points awarded |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Creation timestamp |

**Seed Data:**
- `first-steps`: Complete your first lesson
- `week-warrior`: 7-day learning streak
- `module-master`: Complete any module
- `full-stack-engineer`: Complete Full-Stack track
- `ios-engineer`: Complete iOS track
- `polyglot`: Complete both tracks

---

### 11. `user_achievements`

**Purpose:** User-earned achievements

**Columns:**

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Record ID |
| `user_id` | UUID | NOT NULL, FK → `users(id)` | User |
| `achievement_id` | UUID | NOT NULL, FK → `achievements(id)` | Achievement |
| `earned_at` | TIMESTAMPTZ | DEFAULT NOW() | Earn timestamp |

**Unique Constraints:**
- `(user_id, achievement_id)` - Achievement earned once per user

**Indexes:**
- `idx_user_achievements_user_id` (user_id)

---

### 12-20. Other Tables

**Admin & CMS:**
- `lesson_drafts`: Draft lessons before publishing
- `curriculum_versions`: Curriculum version history

**Community (Post-MVP):**
- `discussion_threads`: Discussion threads per lesson
- `discussion_replies`: Replies to threads
- `discussion_votes`: Upvote/downvote tracking

See migration file for full schema.

---

## Indexes

**Performance Indexes:**
- All foreign keys are indexed
- `(user_id, created_at DESC)` for activity feeds
- GIN indexes for JSONB and array columns
- Full-text search on `notes.content`

**Query Patterns:**
- Lesson lookups by slug: `idx_lessons_slug`
- User progress queries: `idx_user_progress_user_id`, `idx_user_progress_status`
- Activity tracking: `idx_activity_log_user_date`

---

## Row-Level Security (RLS)

**Enabled on all user-facing tables:**
- `users`, `user_progress`, `bookmarks`, `notes`, `activity_log`, `lessons`

**Key Policies:**

```sql
-- Users can view their own profile
CREATE POLICY "Users can view own profile" ON public.users
  FOR SELECT USING (auth.uid() = id);

-- Published lessons visible to all authenticated users
CREATE POLICY "Published lessons visible to all" ON public.lessons
  FOR SELECT USING (is_published = true AND deleted_at IS NULL);

-- Users can only access their own progress
CREATE POLICY "Users can view own progress" ON public.user_progress
  FOR SELECT USING (auth.uid() = user_id);
```

---

## Triggers & Functions

### 1. `update_updated_at_column()`

**Purpose:** Auto-update `updated_at` timestamp on UPDATE

**Applied to:** `users`, `tracks`, `modules`, `lessons`, `user_progress`, `notes`, `discussion_threads`, `discussion_replies`

**Example:**
```sql
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

---

### 2. `calculate_lesson_completion()`

**Purpose:** Auto-update lesson status based on progress

**Applied to:** `user_progress` (BEFORE UPDATE)

**Logic:**
- Mark as `completed` if:
  - Video watched ≥90% AND
  - All exercises completed with ≥80% score
- Mark as `in_progress` if any activity (video or exercises)

**Example:**
```sql
-- Automatically updates status when user progress changes
UPDATE user_progress SET 
  video_progress_percent = 95,
  exercises_completed = 3,
  total_exercises = 3,
  exercise_score_percent = 90
WHERE user_id = 'xxx' AND lesson_id = 'yyy';
-- Trigger sets status = 'completed' and completed_at = NOW()
```

---

## Materialized Views

### 1. `user_progress_summary`

**Purpose:** Cached user progress summary for dashboard

**Refresh:** Daily (or on-demand)

**Columns:**
- `user_id`, `email`, `role`, `subscription_status`
- `total_lessons_completed`
- `total_lessons_in_progress`
- `total_time_spent_minutes`
- `last_activity_at`

**Usage:**
```sql
-- Fast dashboard query
SELECT * FROM user_progress_summary WHERE user_id = 'xxx';
```

**Refresh:**
```sql
REFRESH MATERIALIZED VIEW CONCURRENTLY user_progress_summary;
```

---

### 2. `lesson_analytics`

**Purpose:** Cached lesson analytics for admin dashboard

**Refresh:** Daily

**Columns:**
- `lesson_id`, `title`, `track_id`, `module_id`
- `total_views`, `total_completions`
- `completion_rate_percent`
- `avg_time_spent_minutes`, `avg_exercise_score`

**Usage:**
```sql
-- Admin dashboard: Lesson performance
SELECT * FROM lesson_analytics 
ORDER BY completion_rate_percent DESC 
LIMIT 10;
```

---

## Seed Data

**Tracks:**
- `full-stack`: Full-Stack Development
- `ios`: iOS Development

**Modules:**
- Full-Stack: 4 modules (Foundations, Web Engineering, Backend Systems, System Design)
- iOS: 4 modules (Swift Foundations, SwiftUI, iOS Architecture, Professional iOS)

**Achievements:**
- 6 achievements (First Steps, Week Warrior, Module Master, etc.)

**Lessons:**
- Sample lessons created via `seed.sql` (2-3 per track for testing)

---

## Common Queries

### Get User Progress Dashboard

```sql
SELECT 
  t.title AS track_title,
  COUNT(DISTINCT l.id) AS total_lessons,
  COUNT(DISTINCT up.lesson_id) FILTER (WHERE up.status = 'completed') AS completed_lessons,
  ROUND(100.0 * COUNT(DISTINCT up.lesson_id) FILTER (WHERE up.status = 'completed') / COUNT(DISTINCT l.id), 2) AS completion_percent
FROM tracks t
LEFT JOIN lessons l ON t.id = l.track_id AND l.is_published = true
LEFT JOIN user_progress up ON l.id = up.lesson_id AND up.user_id = 'user-id-here'
GROUP BY t.id, t.title
ORDER BY t.sequence;
```

---

### Get Lesson with Progress

```sql
SELECT 
  l.*,
  up.status,
  up.video_progress_percent,
  up.last_video_timestamp_seconds,
  up.exercises_completed,
  up.time_spent_minutes
FROM lessons l
LEFT JOIN user_progress up ON l.id = up.lesson_id AND up.user_id = 'user-id-here'
WHERE l.slug = 'react-state-management';
```

---

### Get User Activity Feed

```sql
SELECT 
  al.event_type,
  al.created_at,
  l.title AS lesson_title,
  t.title AS track_title
FROM activity_log al
LEFT JOIN lessons l ON al.lesson_id = l.id
LEFT JOIN tracks t ON al.track_id = t.id
WHERE al.user_id = 'user-id-here'
ORDER BY al.created_at DESC
LIMIT 20;
```

---

### Insert or Update User Progress

```sql
INSERT INTO user_progress (user_id, lesson_id, video_progress_percent, last_video_timestamp_seconds)
VALUES ('user-id', 'lesson-id', 45, 120)
ON CONFLICT (user_id, lesson_id) 
DO UPDATE SET 
  video_progress_percent = EXCLUDED.video_progress_percent,
  last_video_timestamp_seconds = EXCLUDED.last_video_timestamp_seconds,
  last_viewed_at = NOW();
```

---

## Migration Management

### Apply Migration

```bash
# Local development
npx supabase db reset

# Production
npx supabase db push
```

### Rollback Migration

```bash
# Revert to previous version
npx supabase db reset --version <previous-timestamp>
```

### Refresh Materialized Views

```sql
-- Refresh user progress summary (can run concurrently)
REFRESH MATERIALIZED VIEW CONCURRENTLY user_progress_summary;

-- Refresh lesson analytics
REFRESH MATERIALIZED VIEW CONCURRENTLY lesson_analytics;
```

---

## Performance Considerations

**Query Optimization:**
- Use materialized views for analytics queries
- Index all foreign keys
- Use `EXPLAIN ANALYZE` to profile slow queries
- Paginate large result sets

**Expected Performance:**
- Lesson lookups: <10ms (indexed slug)
- User progress queries: <20ms (composite index)
- Dashboard queries: <50ms (materialized views)

**Scaling Strategy:**
- 0-1K users: Single Postgres instance, no optimization needed
- 1K-10K users: Enable read replicas, cache with Redis
- 10K+ users: Partition `user_progress` and `activity_log` by user_id

---

## Maintenance

**Daily:**
- Refresh materialized views (automated cron job)

**Weekly:**
- Vacuum analyze (Supabase automatic)
- Check slow query log

**Monthly:**
- Archive old activity logs (>6 months) to S3
- Review database size and upgrade tier if needed

---

**End of Database Documentation**
```
