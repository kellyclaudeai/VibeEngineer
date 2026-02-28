# VibeEngineer — Technical Architecture Document

**Project ID:** vibe-engineer  
**Version:** 1.0  
**Date:** 2026-02-28  
**Author:** Winston (Software Architect)  
**Status:** Final for Development  

---

## Table of Contents

1. [System Architecture Overview](#1-system-architecture-overview)
2. [Database Design](#2-database-design)
3. [API Design](#3-api-design)
4. [Frontend Architecture](#4-frontend-architecture)
5. [Code Execution Architecture](#5-code-execution-architecture)
6. [Authentication & Authorization](#6-authentication--authorization)
7. [Payment Integration (Stripe)](#7-payment-integration-stripe)
8. [Admin CMS Architecture](#8-admin-cms-architecture)
9. [Analytics & Monitoring](#9-analytics--monitoring)
10. [Security Considerations](#10-security-considerations)
11. [Deployment & CI/CD](#11-deployment--cicd)
12. [Scalability Plan](#12-scalability-plan)
13. [Technology Stack Summary](#13-technology-stack-summary)
14. [Implementation Guidelines](#14-implementation-guidelines)

---

## 1. System Architecture Overview

### 1.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              CLIENT LAYER                                │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                           │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │                    Next.js 15 App (Vercel)                       │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │   │
│  │  │  Marketing   │  │    App       │  │    Admin CMS         │  │   │
│  │  │  Pages       │  │  Dashboard   │  │  (Role-restricted)   │  │   │
│  │  └──────────────┘  └──────────────┘  └──────────────────────┘  │   │
│  │                                                                  │   │
│  │  Components:                                                     │   │
│  │  • Video Player (Cloudflare Stream)                             │   │
│  │  • Monaco Code Editor                                           │   │
│  │  • Live Preview (Web Containers)                                │   │
│  │  • Exercise Interface                                           │   │
│  └──────────────────────────────────────────────────────────────────┘   │
│                                                                           │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ HTTPS
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                           API / BACKEND LAYER                            │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                           │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │              Next.js API Routes (Serverless)                     │   │
│  │  ┌────────────┐  ┌────────────┐  ┌─────────────┐  ┌──────────┐ │   │
│  │  │   Auth     │  │  Progress  │  │   Lessons   │  │  Stripe  │ │   │
│  │  │   /api/    │  │  Tracking  │  │   Content   │  │ Webhooks │ │   │
│  │  └────────────┘  └────────────┘  └─────────────┘  └──────────┘ │   │
│  └──────────────────────────────────────────────────────────────────┘   │
│                                                                           │
└─────────────────────────────────────────────────────────────────────────┘
              │                    │                    │
              │                    │                    │
              ▼                    ▼                    ▼
┌──────────────────────┐  ┌──────────────────┐  ┌──────────────────────┐
│   Supabase (BaaS)    │  │  Code Execution  │  │  External Services   │
│                      │  │    Sandboxes     │  │                      │
│ • Postgres Database  │  │                  │  │ • Stripe (Payments)  │
│ • Authentication     │  │ ┌──────────────┐ │  │ • Cloudflare Stream  │
│ • Real-time Sync     │  │ │ Web          │ │  │   (Video Hosting)    │
│ • Storage (Assets)   │  │ │ Containers   │ │  │ • PostHog (Analytics)│
│ • Row-Level Security │  │ │ (JS/TS)      │ │  │ • Sentry (Errors)    │
│                      │  │ └──────────────┘ │  │ • Vimeo (Fallback)   │
└──────────────────────┘  │                  │  └──────────────────────┘
                          │ ┌──────────────┐ │
                          │ │ Cloud VMs    │ │
                          │ │ (Swift,      │ │
                          │ │  Backend)    │ │
                          │ └──────────────┘ │
                          └──────────────────┘
```

### 1.2 Architecture Style

**Monolithic Frontend:**
- Single Next.js application (not microservices)
- Server-side rendering (SSR) for marketing pages
- Client-side rendering for interactive lesson experience
- API routes for backend logic (serverless functions)

**Backend-as-a-Service (BaaS):**
- Supabase handles database, auth, real-time, storage
- No custom backend server required
- API routes for business logic (Stripe webhooks, code execution)

**Third-Party Integration:**
- Stripe for payments (SaaS, no self-hosting)
- Cloudflare Stream for video (DRM, CDN, transcoding)
- PostHog for analytics (product analytics, A/B testing)
- Sentry for error tracking

### 1.3 Data Flow

**User Learning Journey:**
```
User → Next.js → Supabase (Auth) → Dashboard (fetch progress)
     → Lesson Page → Video Player (Cloudflare Stream signed URL)
     → Code Editor → Web Containers (in-browser execution)
                  → Cloud VM (Swift/backend execution via API)
     → Submit Exercise → Supabase (save progress)
     → PostHog (track event)
```

**Payment Flow:**
```
User → Paywall Modal → Stripe Checkout (redirect)
     → Payment Success → Stripe Webhook → API Route
     → Update Supabase (role: premium)
     → Redirect to Dashboard (full access)
```

### 1.4 Key Design Decisions

| Decision | Rationale | Trade-offs |
|----------|-----------|------------|
| **Next.js 15 (App Router)** | Modern React framework, built-in SSR, API routes, optimal DX | Learning curve for App Router (newer than Pages Router) |
| **Supabase (not custom backend)** | Rapid development, managed Postgres, built-in auth, real-time | Vendor lock-in, less control over database internals |
| **Web Containers (JS/TS)** | In-browser execution, no server cost, instant feedback | Limited to JavaScript ecosystem, can't run native code |
| **Cloud VMs (Swift)** | Required for Swift compilation, full control | Higher latency (2s vs 500ms), cost per execution |
| **Cloudflare Stream** | DRM-protected, CDN, adaptive bitrate, no encoding work | Cost per minute of video storage + delivery |
| **Vercel hosting** | Zero-config deployment, edge network, serverless scaling | Cost scales with traffic, serverless timeout limits (10s) |

---

## 2. Database Design

### 2.1 Schema Overview

**Database:** PostgreSQL 15+ (Supabase-managed)

**Key Design Principles:**
- **Normalization:** 3NF for core entities (users, lessons, tracks)
- **Denormalization:** Progress data includes calculated fields (percentComplete) for query performance
- **JSONB for flexibility:** Lesson content, code templates, exercises stored as JSONB
- **UUID primary keys:** Globally unique, no sequential ID leakage
- **Timestamps:** All tables have `created_at`, `updated_at` (audit trail)
- **Soft deletes:** Use `deleted_at` instead of hard deletes (data recovery)

### 2.2 Complete Database Schema

```sql
-- ============================================================================
-- USERS & AUTHENTICATION
-- ============================================================================

-- Supabase Auth manages auth.users table automatically
-- We extend it with our custom users table

CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  username TEXT UNIQUE,
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'free' CHECK (role IN ('free', 'premium', 'admin', 'instructor')),
  timezone TEXT DEFAULT 'UTC',
  preferred_track TEXT CHECK (preferred_track IN ('full-stack', 'ios')),
  learning_goal TEXT,
  
  -- Stripe integration
  stripe_customer_id TEXT UNIQUE,
  stripe_subscription_id TEXT,
  subscription_status TEXT CHECK (subscription_status IN ('active', 'canceled', 'past_due', 'trialing', 'unpaid')),
  subscription_plan TEXT CHECK (subscription_plan IN ('monthly', 'annual')),
  subscription_start_date TIMESTAMPTZ,
  subscription_end_date TIMESTAMPTZ,
  subscription_cancel_at TIMESTAMPTZ,
  
  -- Metadata
  email_verified BOOLEAN DEFAULT FALSE,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

-- Indexes for performance
CREATE INDEX idx_users_email ON public.users(email);
CREATE INDEX idx_users_username ON public.users(username);
CREATE INDEX idx_users_stripe_customer_id ON public.users(stripe_customer_id);
CREATE INDEX idx_users_role ON public.users(role);
CREATE INDEX idx_users_subscription_status ON public.users(subscription_status);

-- ============================================================================
-- CURRICULUM STRUCTURE
-- ============================================================================

-- Tracks (Full-Stack, iOS)
CREATE TABLE public.tracks (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  prerequisites TEXT,
  learning_outcomes TEXT[],
  total_lessons INT DEFAULT 0,
  total_duration_minutes INT DEFAULT 0,
  icon_url TEXT,
  sequence INT NOT NULL,
  is_published BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Modules (4 per track)
CREATE TABLE public.modules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  track_id TEXT NOT NULL REFERENCES public.tracks(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  sequence INT NOT NULL,
  total_lessons INT DEFAULT 0,
  total_duration_minutes INT DEFAULT 0,
  is_published BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(track_id, slug),
  UNIQUE(track_id, sequence)
);

CREATE INDEX idx_modules_track_id ON public.modules(track_id);
CREATE INDEX idx_modules_sequence ON public.modules(track_id, sequence);

-- Lessons (40 per Full-Stack, 35 per iOS)
CREATE TABLE public.lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id UUID NOT NULL REFERENCES public.modules(id) ON DELETE CASCADE,
  track_id TEXT NOT NULL REFERENCES public.tracks(id) ON DELETE CASCADE,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  sequence INT NOT NULL,
  
  -- Content
  estimated_duration_minutes INT NOT NULL,
  difficulty TEXT CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  learning_objectives TEXT[],
  video_url TEXT,
  video_duration_seconds INT,
  captions_url TEXT,
  content_markdown TEXT,
  code_template JSONB, -- {language: string, files: [{name: string, content: string}]}
  exercises JSONB, -- [{type: 'coding'|'quiz', ...}]
  resources JSONB, -- [{title: string, url: string, type: string}]
  tags TEXT[],
  
  -- Access control
  is_free BOOLEAN DEFAULT FALSE,
  is_published BOOLEAN DEFAULT FALSE,
  
  -- SEO
  meta_title TEXT,
  meta_description TEXT,
  
  -- Metadata
  author_id UUID REFERENCES public.users(id),
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  
  UNIQUE(module_id, sequence)
);

CREATE INDEX idx_lessons_module_id ON public.lessons(module_id);
CREATE INDEX idx_lessons_track_id ON public.lessons(track_id);
CREATE INDEX idx_lessons_slug ON public.lessons(slug);
CREATE INDEX idx_lessons_is_published ON public.lessons(is_published);
CREATE INDEX idx_lessons_is_free ON public.lessons(is_free);
CREATE INDEX idx_lessons_sequence ON public.lessons(module_id, sequence);
CREATE INDEX idx_lessons_tags ON public.lessons USING GIN(tags);

-- ============================================================================
-- USER PROGRESS
-- ============================================================================

-- User progress per lesson
CREATE TABLE public.user_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  lesson_id UUID NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  
  -- Progress state
  status TEXT NOT NULL DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'completed')),
  
  -- Video progress
  video_progress_percent INT DEFAULT 0 CHECK (video_progress_percent >= 0 AND video_progress_percent <= 100),
  last_video_timestamp_seconds INT DEFAULT 0,
  total_video_watch_seconds INT DEFAULT 0,
  
  -- Exercise progress
  exercises_completed INT DEFAULT 0,
  total_exercises INT DEFAULT 0,
  exercise_score_percent INT DEFAULT 0,
  exercise_attempts JSONB DEFAULT '[]', -- [{exerciseId, attempts, lastScore, passedAt}]
  
  -- Code snapshots (for "History" feature)
  code_snapshots JSONB DEFAULT '[]', -- [{timestamp, code, language}]
  
  -- Time tracking
  time_spent_minutes INT DEFAULT 0,
  first_started_at TIMESTAMPTZ,
  last_viewed_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(user_id, lesson_id)
);

CREATE INDEX idx_user_progress_user_id ON public.user_progress(user_id);
CREATE INDEX idx_user_progress_lesson_id ON public.user_progress(lesson_id);
CREATE INDEX idx_user_progress_status ON public.user_progress(user_id, status);
CREATE INDEX idx_user_progress_last_viewed ON public.user_progress(user_id, last_viewed_at DESC);

-- Bookmarks
CREATE TABLE public.bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  lesson_id UUID NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(user_id, lesson_id)
);

CREATE INDEX idx_bookmarks_user_id ON public.bookmarks(user_id);
CREATE INDEX idx_bookmarks_lesson_id ON public.bookmarks(lesson_id);

-- Notes (personal notes per lesson)
CREATE TABLE public.notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  lesson_id UUID NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(user_id, lesson_id)
);

CREATE INDEX idx_notes_user_id ON public.notes(user_id);
CREATE INDEX idx_notes_lesson_id ON public.notes(lesson_id);
CREATE INDEX idx_notes_content_search ON public.notes USING GIN(to_tsvector('english', content));

-- ============================================================================
-- ACTIVITY & ANALYTICS
-- ============================================================================

-- Activity log (for streak calculations, analytics)
CREATE TABLE public.activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL, -- 'lesson_started', 'video_played', 'exercise_passed', etc.
  lesson_id UUID REFERENCES public.lessons(id) ON DELETE SET NULL,
  track_id TEXT REFERENCES public.tracks(id) ON DELETE SET NULL,
  metadata JSONB DEFAULT '{}', -- event-specific data
  session_id TEXT,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_activity_log_user_id ON public.activity_log(user_id);
CREATE INDEX idx_activity_log_event_type ON public.activity_log(event_type);
CREATE INDEX idx_activity_log_lesson_id ON public.activity_log(lesson_id);
CREATE INDEX idx_activity_log_created_at ON public.activity_log(created_at DESC);
CREATE INDEX idx_activity_log_user_date ON public.activity_log(user_id, created_at DESC);

-- User streaks (denormalized for performance)
CREATE TABLE public.user_streaks (
  user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  current_streak INT DEFAULT 0,
  longest_streak INT DEFAULT 0,
  last_activity_date DATE,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Achievements/badges
CREATE TABLE public.achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  icon_url TEXT,
  criteria_type TEXT NOT NULL, -- 'lesson_count', 'streak', 'module_complete', etc.
  criteria_value JSONB, -- {count: 10} or {module_id: 'xxx'}
  points INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.user_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  achievement_id UUID NOT NULL REFERENCES public.achievements(id) ON DELETE CASCADE,
  earned_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(user_id, achievement_id)
);

CREATE INDEX idx_user_achievements_user_id ON public.user_achievements(user_id);

-- ============================================================================
-- ADMIN & CMS
-- ============================================================================

-- Lesson drafts (before publishing)
CREATE TABLE public.lesson_drafts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id UUID REFERENCES public.lessons(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES public.users(id),
  
  -- Draft content (same structure as lessons table)
  title TEXT,
  description TEXT,
  content_markdown TEXT,
  code_template JSONB,
  exercises JSONB,
  video_url TEXT,
  
  -- Status
  is_published BOOLEAN DEFAULT FALSE,
  published_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_lesson_drafts_lesson_id ON public.lesson_drafts(lesson_id);
CREATE INDEX idx_lesson_drafts_author_id ON public.lesson_drafts(author_id);

-- Curriculum versions (track major curriculum changes)
CREATE TABLE public.curriculum_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  version TEXT NOT NULL UNIQUE,
  changes_summary TEXT,
  published_by UUID REFERENCES public.users(id),
  published_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- COMMUNITY (Post-MVP)
-- ============================================================================

-- Discussion threads (per lesson)
CREATE TABLE public.discussion_threads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id UUID NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES public.users(id),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  upvotes INT DEFAULT 0,
  downvotes INT DEFAULT 0,
  reply_count INT DEFAULT 0,
  is_solved BOOLEAN DEFAULT FALSE,
  is_pinned BOOLEAN DEFAULT FALSE,
  is_locked BOOLEAN DEFAULT FALSE,
  tags TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_discussion_threads_lesson_id ON public.discussion_threads(lesson_id);
CREATE INDEX idx_discussion_threads_author_id ON public.discussion_threads(author_id);
CREATE INDEX idx_discussion_threads_created_at ON public.discussion_threads(created_at DESC);

-- Discussion replies
CREATE TABLE public.discussion_replies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id UUID NOT NULL REFERENCES public.discussion_threads(id) ON DELETE CASCADE,
  parent_reply_id UUID REFERENCES public.discussion_replies(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES public.users(id),
  content TEXT NOT NULL,
  upvotes INT DEFAULT 0,
  downvotes INT DEFAULT 0,
  is_solution BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_discussion_replies_thread_id ON public.discussion_replies(thread_id);
CREATE INDEX idx_discussion_replies_author_id ON public.discussion_replies(author_id);
CREATE INDEX idx_discussion_replies_parent_reply_id ON public.discussion_replies(parent_reply_id);

-- Vote tracking (prevent duplicate votes)
CREATE TABLE public.discussion_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  thread_id UUID REFERENCES public.discussion_threads(id) ON DELETE CASCADE,
  reply_id UUID REFERENCES public.discussion_replies(id) ON DELETE CASCADE,
  vote_type TEXT NOT NULL CHECK (vote_type IN ('upvote', 'downvote')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(user_id, thread_id),
  UNIQUE(user_id, reply_id),
  CHECK ((thread_id IS NOT NULL AND reply_id IS NULL) OR (thread_id IS NULL AND reply_id IS NOT NULL))
);

CREATE INDEX idx_discussion_votes_user_id ON public.discussion_votes(user_id);

-- ============================================================================
-- ENUMS (for type safety)
-- ============================================================================

-- User roles
CREATE TYPE user_role AS ENUM ('free', 'premium', 'admin', 'instructor');

-- Subscription status
CREATE TYPE subscription_status AS ENUM ('active', 'canceled', 'past_due', 'trialing', 'unpaid');

-- Lesson status
CREATE TYPE lesson_status AS ENUM ('not_started', 'in_progress', 'completed');

-- Difficulty levels
CREATE TYPE difficulty_level AS ENUM ('beginner', 'intermediate', 'advanced');

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_log ENABLE ROW LEVEL SECURITY;

-- Users can read their own data
CREATE POLICY "Users can view own profile" ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);

-- Lessons: Published lessons visible to all, drafts only to admins
CREATE POLICY "Published lessons visible to all" ON public.lessons
  FOR SELECT USING (is_published = true AND deleted_at IS NULL);

CREATE POLICY "Admins can view all lessons" ON public.lessons
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role IN ('admin', 'instructor')
    )
  );

-- User progress: Users can only access their own progress
CREATE POLICY "Users can view own progress" ON public.user_progress
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own progress" ON public.user_progress
  FOR ALL USING (auth.uid() = user_id);

-- Bookmarks: Users can only access their own bookmarks
CREATE POLICY "Users can manage own bookmarks" ON public.bookmarks
  FOR ALL USING (auth.uid() = user_id);

-- Notes: Users can only access their own notes
CREATE POLICY "Users can manage own notes" ON public.notes
  FOR ALL USING (auth.uid() = user_id);

-- Activity log: Users can only read their own activity
CREATE POLICY "Users can view own activity" ON public.activity_log
  FOR SELECT USING (auth.uid() = user_id);

-- ============================================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================================

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to all tables with updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_lessons_updated_at BEFORE UPDATE ON public.lessons
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_progress_updated_at BEFORE UPDATE ON public.user_progress
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Calculate lesson completion
CREATE OR REPLACE FUNCTION calculate_lesson_completion()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.video_progress_percent >= 90 AND 
     NEW.exercises_completed = NEW.total_exercises AND 
     NEW.exercise_score_percent >= 80 AND
     NEW.status != 'completed'
  THEN
    NEW.status = 'completed';
    NEW.completed_at = NOW();
  ELSIF NEW.status = 'not_started' AND 
        (NEW.video_progress_percent > 0 OR NEW.exercises_completed > 0)
  THEN
    NEW.status = 'in_progress';
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_lesson_completion BEFORE UPDATE ON public.user_progress
  FOR EACH ROW EXECUTE FUNCTION calculate_lesson_completion();

-- ============================================================================
-- MATERIALIZED VIEWS (for analytics performance)
-- ============================================================================

-- User progress summary (cached for dashboard)
CREATE MATERIALIZED VIEW user_progress_summary AS
SELECT 
  u.id AS user_id,
  u.email,
  u.role,
  u.subscription_status,
  COUNT(DISTINCT up.lesson_id) FILTER (WHERE up.status = 'completed') AS total_lessons_completed,
  COUNT(DISTINCT up.lesson_id) FILTER (WHERE up.status = 'in_progress') AS total_lessons_in_progress,
  SUM(up.time_spent_minutes) AS total_time_spent_minutes,
  MAX(up.last_viewed_at) AS last_activity_at
FROM public.users u
LEFT JOIN public.user_progress up ON u.id = up.user_id
GROUP BY u.id, u.email, u.role, u.subscription_status;

-- Refresh index
CREATE UNIQUE INDEX ON user_progress_summary (user_id);

-- Lesson analytics (for admin dashboard)
CREATE MATERIALIZED VIEW lesson_analytics AS
SELECT 
  l.id AS lesson_id,
  l.title,
  l.track_id,
  l.module_id,
  COUNT(DISTINCT up.user_id) AS total_views,
  COUNT(DISTINCT up.user_id) FILTER (WHERE up.status = 'completed') AS total_completions,
  ROUND(
    100.0 * COUNT(DISTINCT up.user_id) FILTER (WHERE up.status = 'completed') / 
    NULLIF(COUNT(DISTINCT up.user_id), 0),
    2
  ) AS completion_rate_percent,
  ROUND(AVG(up.time_spent_minutes)) AS avg_time_spent_minutes,
  ROUND(AVG(up.exercise_score_percent)) AS avg_exercise_score
FROM public.lessons l
LEFT JOIN public.user_progress up ON l.id = up.lesson_id
GROUP BY l.id, l.title, l.track_id, l.module_id;

CREATE UNIQUE INDEX ON lesson_analytics (lesson_id);

-- Refresh materialized views (run via cron job daily)
-- REFRESH MATERIALIZED VIEW CONCURRENTLY user_progress_summary;
-- REFRESH MATERIALIZED VIEW CONCURRENTLY lesson_analytics;

-- ============================================================================
-- SEED DATA (Initial tracks and modules)
-- ============================================================================

-- Insert tracks
INSERT INTO public.tracks (id, slug, title, description, sequence, is_published) VALUES
('full-stack', 'full-stack', 'Full-Stack Development', 'Master modern web development from fundamentals to system design', 1, true),
('ios', 'ios', 'iOS Development', 'Build professional iOS apps with Swift and SwiftUI', 2, true);

-- Insert modules for Full-Stack track
INSERT INTO public.modules (track_id, slug, title, description, sequence, is_published) VALUES
('full-stack', 'foundations', 'Foundations', 'Computer science fundamentals, data structures, algorithms', 1, true),
('full-stack', 'web-engineering', 'Web Engineering', 'Modern web architecture, React, Next.js, state management', 2, true),
('full-stack', 'backend-systems', 'Backend & Systems', 'Databases, APIs, authentication, scalability', 3, true),
('full-stack', 'system-design', 'System Design', 'Distributed systems, architecture patterns, scalability', 4, true);

-- Insert modules for iOS track
INSERT INTO public.modules (track_id, slug, title, description, sequence, is_published) VALUES
('ios', 'swift-foundations', 'Swift & iOS Foundations', 'Swift language, iOS SDK, UIKit basics', 1, true),
('ios', 'swiftui-modern-ios', 'SwiftUI & Modern iOS', 'SwiftUI, declarative UI, state management', 2, true),
('ios', 'ios-architecture', 'iOS Architecture', 'MVVM, Combine, advanced patterns', 3, true),
('ios', 'professional-ios', 'Professional iOS Development', 'Testing, performance, App Store deployment', 4, true);

-- Insert achievements
INSERT INTO public.achievements (slug, title, description, criteria_type, criteria_value) VALUES
('first-steps', 'First Steps', 'Complete your first lesson', 'lesson_count', '{"count": 1}'),
('week-warrior', 'Week Warrior', 'Maintain a 7-day learning streak', 'streak', '{"days": 7}'),
('module-master', 'Module Master', 'Complete any module', 'module_complete', '{"any": true}'),
('full-stack-engineer', 'Full-Stack Engineer', 'Complete the Full-Stack track', 'track_complete', '{"track_id": "full-stack"}'),
('ios-engineer', 'iOS Engineer', 'Complete the iOS track', 'track_complete', '{"track_id": "ios"}'),
('polyglot', 'Polyglot Engineer', 'Complete both tracks', 'tracks_complete', '{"count": 2}');
```

### 2.3 Data Relationships

```
users (1) ──┬──> (N) user_progress
            ├──> (N) bookmarks
            ├──> (N) notes
            ├──> (N) activity_log
            └──> (N) user_achievements

tracks (1) ──> (N) modules
modules (1) ──> (N) lessons
lessons (1) ──> (N) user_progress
lessons (1) ──> (N) discussion_threads

discussion_threads (1) ──> (N) discussion_replies
discussion_replies (self-referential for nested replies)
```

### 2.4 Database Performance Optimizations

**Indexing Strategy:**
- Primary keys: UUID (globally unique, no sequential leakage)
- Foreign keys: All indexed for JOIN performance
- User queries: Index on `user_id` + `created_at DESC` for activity feeds
- Search: GIN indexes for JSONB fields and text search
- Composite indexes: `(user_id, lesson_id)` for progress lookups

**Caching Strategy:**
- Materialized views for analytics (refresh daily)
- Supabase built-in query caching (5-minute TTL)
- React Query client-side caching (5-minute stale time)

**Query Optimization:**
- Avoid N+1 queries: Use JOINs or batched queries
- Paginate large result sets (limit 20 per page)
- Use `EXPLAIN ANALYZE` to profile slow queries

---

## 3. API Design

### 3.1 API Architecture

**Framework:** Next.js API Routes (serverless functions on Vercel)

**Base URL:** `https://vibeengineer.com/api`

**Authentication:** JWT tokens (Supabase Auth) in `Authorization: Bearer <token>` header

**Response Format:**
```typescript
// Success response
{
  "success": true,
  "data": {...},
  "meta": {
    "timestamp": "2026-02-28T12:00:00Z",
    "requestId": "uuid"
  }
}

// Error response
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "User not authenticated",
    "details": {...}
  },
  "meta": {
    "timestamp": "2026-02-28T12:00:00Z",
    "requestId": "uuid"
  }
}
```

### 3.2 API Endpoints

#### 3.2.1 Authentication Endpoints

**Note:** Most auth handled by Supabase client-side. These are supplementary.

```typescript
// POST /api/auth/verify-email
// Verify email address after signup
Request: {
  token: string
}
Response: {
  success: true,
  data: {
    emailVerified: boolean
  }
}
Errors: 400 (invalid token), 404 (token expired)

// POST /api/auth/reset-password
// Initiate password reset
Request: {
  email: string
}
Response: {
  success: true,
  data: {
    message: "Password reset email sent"
  }
}
Errors: 404 (email not found), 429 (rate limited)
```

#### 3.2.2 User Endpoints

```typescript
// GET /api/user/profile
// Get current user profile
Auth: Required
Response: {
  success: true,
  data: {
    id: UUID,
    email: string,
    fullName: string,
    username: string,
    avatarUrl: string,
    role: 'free' | 'premium' | 'admin',
    subscriptionStatus: 'active' | 'canceled' | null,
    subscriptionPlan: 'monthly' | 'annual' | null,
    subscriptionEndDate: ISO8601 | null,
    preferredTrack: 'full-stack' | 'ios',
    createdAt: ISO8601
  }
}
Errors: 401 (unauthorized)

// PATCH /api/user/profile
// Update user profile
Auth: Required
Request: {
  fullName?: string,
  username?: string,
  avatarUrl?: string,
  preferredTrack?: 'full-stack' | 'ios',
  learningGoal?: string
}
Response: {
  success: true,
  data: UserProfile
}
Errors: 400 (validation error), 401 (unauthorized), 409 (username taken)

// DELETE /api/user/account
// Delete user account (soft delete)
Auth: Required
Request: {
  confirmEmail: string
}
Response: {
  success: true,
  data: {
    message: "Account deleted. Data will be purged in 30 days."
  }
}
Errors: 400 (email mismatch), 401 (unauthorized)

// GET /api/user/progress
// Get user's progress summary across all tracks
Auth: Required
Response: {
  success: true,
  data: {
    tracks: [
      {
        trackId: string,
        trackTitle: string,
        lessonsCompleted: number,
        totalLessons: number,
        percentComplete: number,
        currentLesson: LessonSummary | null,
        totalTimeSpent: number // minutes
      }
    ],
    streak: {
      current: number,
      longest: number,
      lastActivityDate: ISO8601
    },
    recentActivity: ActivityEvent[]
  }
}

// GET /api/user/subscription
// Get current subscription details
Auth: Required
Response: {
  success: true,
  data: {
    status: 'active' | 'canceled' | 'past_due' | null,
    plan: 'monthly' | 'annual' | null,
    amount: number,
    currency: string,
    currentPeriodStart: ISO8601,
    currentPeriodEnd: ISO8601,
    cancelAt: ISO8601 | null,
    paymentMethod: {
      brand: string,
      last4: string,
      expiryMonth: number,
      expiryYear: number
    } | null
  }
}
```

#### 3.2.3 Curriculum Endpoints

```typescript
// GET /api/tracks
// List all tracks (cached, public)
Auth: Optional
Response: {
  success: true,
  data: {
    tracks: [
      {
        id: string,
        slug: string,
        title: string,
        description: string,
        totalLessons: number,
        totalDuration: number,
        iconUrl: string,
        isPublished: boolean
      }
    ]
  }
}

// GET /api/tracks/[slug]
// Get track details with modules
Auth: Optional
Params: slug (full-stack | ios)
Response: {
  success: true,
  data: {
    track: Track,
    modules: [
      {
        id: UUID,
        slug: string,
        title: string,
        description: string,
        sequence: number,
        totalLessons: number,
        lessonsCompleted?: number, // if authenticated
        lessons: LessonSummary[]
      }
    ],
    userProgress?: {
      lessonsCompleted: number,
      percentComplete: number
    }
  }
}

// GET /api/lessons/[slug]
// Get lesson details (check access control)
Auth: Required
Params: slug (lesson slug)
Response: {
  success: true,
  data: {
    lesson: {
      id: UUID,
      title: string,
      description: string,
      trackId: string,
      moduleId: UUID,
      sequence: number,
      estimatedDuration: number,
      difficulty: 'beginner' | 'intermediate' | 'advanced',
      learningObjectives: string[],
      videoUrl: string | null, // Signed URL if user has access
      videoDuration: number,
      contentMarkdown: string,
      codeTemplate: {
        language: string,
        files: [{name: string, content: string}]
      },
      exercises: Exercise[],
      resources: Resource[],
      tags: string[],
      isFree: boolean
    },
    userProgress?: {
      status: 'not_started' | 'in_progress' | 'completed',
      videoProgress: number,
      lastVideoTimestamp: number,
      exercisesCompleted: number,
      timeSpent: number
    },
    nextLesson?: LessonSummary,
    prevLesson?: LessonSummary
  }
}
Errors: 401 (unauthorized), 403 (no access, show paywall), 404 (not found)

// GET /api/lessons/[slug]/check-access
// Verify user has access (for paywall logic)
Auth: Required
Response: {
  success: true,
  data: {
    hasAccess: boolean,
    reason: 'free_lesson' | 'premium_subscription' | 'locked',
    subscriptionRequired: boolean
  }
}
```

#### 3.2.4 Progress Endpoints

```typescript
// POST /api/progress/[lessonId]/video
// Update video watch progress
Auth: Required
Params: lessonId (UUID)
Request: {
  timestamp: number, // seconds
  progressPercent: number
}
Response: {
  success: true,
  data: {
    videoProgress: number,
    lastTimestamp: number,
    lessonStatus: 'not_started' | 'in_progress' | 'completed'
  }
}
Errors: 401, 403 (no access), 404

// POST /api/progress/[lessonId]/exercise
// Submit exercise answer and get grading result
Auth: Required
Params: lessonId (UUID)
Request: {
  exerciseId: string,
  answer: string | string[], // code or quiz answer(s)
  language?: string // for coding exercises
}
Response: {
  success: true,
  data: {
    passed: boolean,
    score: number,
    totalTests: number,
    passedTests: number,
    failedTests: [{input: any, expected: any, actual: any}],
    feedback: string,
    hint?: string // if failed, show progressive hint
  }
}
Errors: 400 (validation), 401, 403, 404

// POST /api/progress/[lessonId]/complete
// Mark lesson as completed (manual trigger if auto-complete fails)
Auth: Required
Params: lessonId (UUID)
Response: {
  success: true,
  data: {
    lessonCompleted: boolean,
    completedAt: ISO8601,
    achievements?: Achievement[] // if any unlocked
  }
}
Errors: 400 (criteria not met), 401, 403, 404

// POST /api/progress/[lessonId]/save-code
// Save code snapshot (for history)
Auth: Required
Request: {
  code: string,
  language: string,
  filename?: string
}
Response: {
  success: true,
  data: {
    snapshotId: UUID,
    savedAt: ISO8601
  }
}
```

#### 3.2.5 Bookmarks & Notes

```typescript
// POST /api/bookmarks/[lessonId]
// Add bookmark
Auth: Required
Response: {
  success: true,
  data: {bookmarkId: UUID, createdAt: ISO8601}
}
Errors: 401, 409 (already bookmarked)

// DELETE /api/bookmarks/[lessonId]
// Remove bookmark
Auth: Required
Response: {success: true}
Errors: 401, 404

// GET /api/bookmarks
// List all user bookmarks
Auth: Required
Response: {
  success: true,
  data: {
    bookmarks: [{
      lesson: LessonSummary,
      bookmarkedAt: ISO8601
    }]
  }
}

// GET /api/notes/[lessonId]
// Get notes for lesson
Auth: Required
Response: {
  success: true,
  data: {
    notes: {
      content: string,
      updatedAt: ISO8601
    } | null
  }
}

// PUT /api/notes/[lessonId]
// Update notes
Auth: Required
Request: {content: string}
Response: {
  success: true,
  data: {
    notes: {content: string, updatedAt: ISO8601}
  }
}
Errors: 400 (content too long >10k chars)

// GET /api/notes/search
// Search all notes
Auth: Required
Query: q (search term)
Response: {
  success: true,
  data: {
    results: [{
      lesson: LessonSummary,
      noteContent: string,
      matchedSnippet: string
    }]
  }
}
```

#### 3.2.6 Payment Endpoints (Stripe)

```typescript
// POST /api/stripe/checkout
// Create Stripe Checkout session
Auth: Required
Request: {
  plan: 'monthly' | 'annual',
  successUrl: string,
  cancelUrl: string
}
Response: {
  success: true,
  data: {
    checkoutUrl: string, // Redirect user here
    sessionId: string
  }
}
Errors: 400 (invalid plan), 401

// POST /api/stripe/portal
// Create Stripe Customer Portal session (manage subscription)
Auth: Required
Request: {
  returnUrl: string
}
Response: {
  success: true,
  data: {
    portalUrl: string // Redirect user here
  }
}
Errors: 401, 404 (no subscription)

// POST /api/stripe/webhook
// Handle Stripe webhook events (internal, not called by client)
Auth: Stripe signature validation
Request: Stripe event payload
Response: {received: true}
Errors: 400 (invalid signature)

Events handled:
- checkout.session.completed → Grant access
- customer.subscription.created → Update subscription in DB
- customer.subscription.updated → Update subscription status
- customer.subscription.deleted → Revoke access
- invoice.payment_succeeded → Confirm renewal
- invoice.payment_failed → Start dunning process
```

#### 3.2.7 Code Execution Endpoints

```typescript
// POST /api/execute/web
// Execute JavaScript/TypeScript in Web Containers
Auth: Required
Request: {
  code: string,
  language: 'javascript' | 'typescript',
  files?: [{name: string, content: string}],
  lessonId?: UUID // for analytics
}
Response: {
  success: true,
  data: {
    output: string, // stdout
    error: string | null, // stderr
    executionTime: number, // ms
    exitCode: number
  }
}
Errors: 400 (syntax error), 401, 408 (timeout), 429 (rate limit)

// POST /api/execute/swift
// Execute Swift code in cloud VM
Auth: Required
Request: {
  code: string,
  lessonId?: UUID
}
Response: {
  success: true,
  data: {
    output: string,
    error: string | null,
    executionTime: number,
    compilationSuccess: boolean
  }
}
Errors: 400, 401, 408, 429

// POST /api/execute/backend
// Execute backend code (Node.js, databases) in Docker VM
Auth: Required
Request: {
  code: string,
  language: 'nodejs' | 'python',
  environment?: {
    database?: 'postgres' | 'redis',
    packages?: string[]
  },
  lessonId?: UUID
}
Response: {
  success: true,
  data: {
    output: string,
    error: string | null,
    executionTime: number,
    logs: string[]
  }
}
Errors: 400, 401, 408, 429
```

#### 3.2.8 Admin Endpoints

**All require `role: admin` or `role: instructor`**

```typescript
// GET /api/admin/lessons
// List all lessons (including drafts, unpublished)
Auth: Admin
Query: {
  trackId?: string,
  moduleId?: UUID,
  status?: 'draft' | 'published' | 'archived'
}
Response: {
  success: true,
  data: {
    lessons: AdminLessonSummary[]
  }
}

// POST /api/admin/lessons
// Create new lesson draft
Auth: Admin
Request: {
  title: string,
  trackId: string,
  moduleId: UUID,
  // ... all lesson fields
}
Response: {
  success: true,
  data: {
    lesson: Lesson
  }
}
Errors: 400, 401, 403

// PATCH /api/admin/lessons/[id]
// Update lesson
Auth: Admin
Request: Partial<Lesson>
Response: {success: true, data: {lesson: Lesson}}
Errors: 400, 401, 403, 404

// POST /api/admin/lessons/[id]/publish
// Publish lesson (move draft to production)
Auth: Admin
Response: {
  success: true,
  data: {
    lesson: Lesson,
    publishedAt: ISO8601
  }
}

// DELETE /api/admin/lessons/[id]
// Soft delete lesson
Auth: Admin
Response: {success: true}

// GET /api/admin/analytics
// Get platform analytics
Auth: Admin
Query: {
  metric?: 'users' | 'lessons' | 'revenue',
  startDate?: ISO8601,
  endDate?: ISO8601
}
Response: {
  success: true,
  data: {
    users: {
      total: number,
      free: number,
      premium: number,
      newThisMonth: number
    },
    lessons: {
      totalViews: number,
      avgCompletionRate: number,
      topPerforming: LessonAnalytics[]
    },
    revenue: {
      mrr: number,
      arr: number,
      churnRate: number
    }
  }
}
```

### 3.3 Rate Limiting

| Endpoint | Limit | Window |
|----------|-------|--------|
| Auth (login, signup) | 5 requests | 15 minutes |
| Code execution | 20 requests | 1 minute |
| API (general) | 100 requests | 1 minute |
| Admin endpoints | 1000 requests | 1 minute |

**Implementation:** Vercel Edge Middleware with Redis (Upstash)

### 3.4 Error Codes

| Code | Status | Description |
|------|--------|-------------|
| `UNAUTHORIZED` | 401 | Missing or invalid auth token |
| `FORBIDDEN` | 403 | User lacks required role or subscription |
| `NOT_FOUND` | 404 | Resource not found |
| `VALIDATION_ERROR` | 400 | Request validation failed |
| `RATE_LIMIT` | 429 | Too many requests |
| `TIMEOUT` | 408 | Code execution timeout |
| `INTERNAL_ERROR` | 500 | Server error (logged to Sentry) |

---

## 4. Frontend Architecture

### 4.1 Next.js 15 App Router Structure

```
app/
├── (marketing)/                 # Marketing pages (public)
│   ├── layout.tsx              # Marketing layout (header, footer)
│   ├── page.tsx                # Landing page (/)
│   ├── pricing/
│   │   └── page.tsx            # Pricing page
│   ├── about/
│   │   └── page.tsx            # About page
│   └── blog/
│       ├── page.tsx            # Blog index
│       └── [slug]/
│           └── page.tsx        # Blog post
│
├── (app)/                       # Authenticated app (requires login)
│   ├── layout.tsx              # App layout (sidebar, nav, auth check)
│   ├── dashboard/
│   │   └── page.tsx            # Dashboard (track selection, progress overview)
│   ├── lessons/
│   │   └── [slug]/
│   │       └── page.tsx        # Lesson page (video + editor + sidebar)
│   ├── tracks/
│   │   └── [slug]/
│   │       └── page.tsx        # Track overview (modules, lessons)
│   ├── bookmarks/
│   │   └── page.tsx            # Bookmarked lessons
│   ├── notes/
│   │   └── page.tsx            # All notes (searchable)
│   └── settings/
│       └── page.tsx            # User settings (profile, subscription)
│
├── admin/                       # Admin CMS (requires admin role)
│   ├── layout.tsx              # Admin layout
│   ├── page.tsx                # Admin dashboard
│   ├── lessons/
│   │   ├── page.tsx            # Lesson list (CMS)
│   │   ├── new/
│   │   │   └── page.tsx        # Create lesson
│   │   └── [id]/
│   │       └── edit/
│   │           └── page.tsx    # Edit lesson
│   ├── curriculum/
│   │   └── page.tsx            # Curriculum management (drag-and-drop)
│   └── analytics/
│       └── page.tsx            # Platform analytics
│
├── api/                         # API routes (see section 3)
│   ├── auth/
│   ├── user/
│   ├── lessons/
│   ├── progress/
│   ├── stripe/
│   └── execute/
│
├── login/
│   └── page.tsx                # Login page
├── signup/
│   └── page.tsx                # Signup page
├── success/
│   └── page.tsx                # Payment success redirect
└── middleware.ts               # Auth middleware (protect routes)

components/
├── ui/                          # Shared UI components (buttons, modals, etc.)
│   ├── button.tsx
│   ├── modal.tsx
│   ├── card.tsx
│   ├── input.tsx
│   └── toast.tsx
│
├── lesson/                      # Lesson-specific components
│   ├── video-player.tsx        # Video player (Cloudflare Stream)
│   ├── code-editor.tsx         # Monaco editor wrapper
│   ├── live-preview.tsx        # Live preview pane (Web Containers)
│   ├── exercise-interface.tsx  # Exercise UI (coding challenges, quizzes)
│   ├── progress-sidebar.tsx    # Lesson outline + progress
│   └── markdown-renderer.tsx   # Render lesson content (markdown)
│
├── dashboard/
│   ├── track-card.tsx          # Track selection card
│   ├── progress-chart.tsx      # Progress visualization
│   └── activity-feed.tsx       # Recent activity
│
├── marketing/
│   ├── hero.tsx                # Landing page hero
│   ├── pricing-table.tsx       # Pricing comparison
│   └── testimonial.tsx         # User testimonial
│
├── admin/
│   ├── lesson-form.tsx         # Lesson authoring form
│   ├── exercise-builder.tsx    # Exercise editor
│   └── curriculum-tree.tsx     # Drag-and-drop curriculum
│
└── paywall-modal.tsx           # Subscription gate

lib/
├── supabase/
│   ├── client.ts               # Supabase client (browser)
│   ├── server.ts               # Supabase client (server-side)
│   └── middleware.ts           # Auth middleware helper
│
├── stripe/
│   ├── client.ts               # Stripe client
│   └── webhook.ts              # Webhook handler
│
├── api/
│   ├── lessons.ts              # Lesson API client
│   ├── progress.ts             # Progress API client
│   ├── user.ts                 # User API client
│   └── execute.ts              # Code execution API client
│
├── auth.ts                      # Auth helpers (getUser, requireAuth)
├── utils.ts                     # Utility functions
└── constants.ts                 # Constants (API URLs, etc.)

stores/                          # Zustand stores (global state)
├── user-store.ts               # User state (profile, subscription)
├── lesson-store.ts             # Current lesson state (video timestamp, code)
└── ui-store.ts                 # UI state (modals, toasts)

hooks/                           # Custom React hooks
├── use-user.ts                 # Get current user
├── use-lesson.ts               # Fetch lesson data
├── use-progress.ts             # Track/update progress
└── use-subscription.ts         # Check subscription status

styles/
├── globals.css                 # Global styles (Tailwind directives)
└── themes/                     # Theme variables (light/dark mode)

public/
├── images/
├── icons/
└── fonts/

types/
├── database.ts                 # Supabase database types (auto-generated)
├── api.ts                      # API request/response types
└── lesson.ts                   # Lesson-related types
```

### 4.2 State Management

**Zustand (Global State):**
```typescript
// stores/user-store.ts
import { create } from 'zustand'

interface UserState {
  user: User | null
  subscription: Subscription | null
  isLoading: boolean
  setUser: (user: User) => void
  setSubscription: (subscription: Subscription) => void
  logout: () => void
}

export const useUserStore = create<UserState>((set) => ({
  user: null,
  subscription: null,
  isLoading: true,
  setUser: (user) => set({ user, isLoading: false }),
  setSubscription: (subscription) => set({ subscription }),
  logout: () => set({ user: null, subscription: null })
}))

// stores/lesson-store.ts
interface LessonState {
  currentLesson: Lesson | null
  videoTimestamp: number
  code: string
  codeLanguage: string
  updateTimestamp: (timestamp: number) => void
  updateCode: (code: string) => void
  resetLesson: () => void
}

export const useLessonStore = create<LessonState>((set) => ({
  currentLesson: null,
  videoTimestamp: 0,
  code: '',
  codeLanguage: 'javascript',
  updateTimestamp: (timestamp) => set({ videoTimestamp: timestamp }),
  updateCode: (code) => set({ code }),
  resetLesson: () => set({ videoTimestamp: 0, code: '', currentLesson: null })
}))
```

**React Query (Server State):**
```typescript
// hooks/use-lesson.ts
import { useQuery } from '@tanstack/react-query'
import { getLessonBySlug } from '@/lib/api/lessons'

export function useLesson(slug: string) {
  return useQuery({
    queryKey: ['lesson', slug],
    queryFn: () => getLessonBySlug(slug),
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
    retry: 2
  })
}

// hooks/use-progress.ts
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateVideoProgress } from '@/lib/api/progress'

export function useUpdateVideoProgress(lessonId: string) {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (data: {timestamp: number, progress: number}) =>
      updateVideoProgress(lessonId, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['lesson', lessonId])
      queryClient.invalidateQueries(['user-progress'])
    }
  })
}
```

**URL State:**
```typescript
// Lesson page: /lessons/react-state-management?t=120
// Video timestamp in query param, synced with player

import { useSearchParams, useRouter } from 'next/navigation'

function LessonPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const timestamp = parseInt(searchParams.get('t') || '0')
  
  const updateTimestamp = (newTimestamp: number) => {
    const params = new URLSearchParams(searchParams)
    params.set('t', newTimestamp.toString())
    router.replace(`?${params.toString()}`, { scroll: false })
  }
  
  // ...
}
```

### 4.3 Component Architecture

**Lesson Page Layout:**
```
┌────────────────────────────────────────────────────────────────────┐
│  Header (Logo, User Menu, Progress %)                             │
├────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌──────────────────────────────┐  ┌──────────────────────────┐   │
│  │   Video Player               │  │  Progress Sidebar        │   │
│  │   (Cloudflare Stream)        │  │  - Lesson outline        │   │
│  │                              │  │  - Completed lessons     │   │
│  │   [Play] [00:45 / 15:30]    │  │  - Next lesson CTA       │   │
│  └──────────────────────────────┘  └──────────────────────────┘   │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │   Written Content (Markdown)                                 │  │
│  │   # React State Management                                   │  │
│  │   State is the heart of React...                             │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  ┌──────────────────────────┐  ┌──────────────────────────────┐   │
│  │   Code Editor (Monaco)   │  │  Live Preview / Output       │   │
│  │   const [count, setCount]│  │  [Preview of running code]   │   │
│  │   = useState(0)          │  │                              │   │
│  │                          │  │  Console:                    │   │
│  │   [Run Code] [Reset]     │  │  > Hello World               │   │
│  └──────────────────────────┘  └──────────────────────────────┘   │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │   Exercises                                                   │  │
│  │   1. Create a counter component                               │  │
│  │   [Show Exercise] [Submit]                                    │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │   [← Previous Lesson]              [Next Lesson →]           │  │
│  └──────────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────────┘
```

**Key Components:**

```typescript
// components/lesson/video-player.tsx
import { useRef, useEffect } from 'react'
import { useLessonStore } from '@/stores/lesson-store'
import { useUpdateVideoProgress } from '@/hooks/use-progress'

interface VideoPlayerProps {
  videoUrl: string
  lessonId: string
  initialTimestamp?: number
}

export function VideoPlayer({ videoUrl, lessonId, initialTimestamp = 0 }: VideoPlayerProps) {
  const playerRef = useRef<CloudflareStreamPlayer>(null)
  const updateTimestamp = useLessonStore((state) => state.updateTimestamp)
  const { mutate: saveProgress } = useUpdateVideoProgress(lessonId)
  
  useEffect(() => {
    const player = playerRef.current
    if (!player) return
    
    // Resume from last position
    player.currentTime = initialTimestamp
    
    // Track progress every 5 seconds
    const interval = setInterval(() => {
      const timestamp = player.currentTime
      const progress = (timestamp / player.duration) * 100
      
      updateTimestamp(timestamp)
      saveProgress({ timestamp, progress })
    }, 5000)
    
    return () => clearInterval(interval)
  }, [])
  
  return (
    <div className="video-player-wrapper">
      <stream 
        ref={playerRef}
        src={videoUrl}
        controls
        preload="auto"
      />
    </div>
  )
}

// components/lesson/code-editor.tsx
import Editor from '@monaco-editor/react'
import { useLessonStore } from '@/stores/lesson-store'

interface CodeEditorProps {
  initialCode: string
  language: string
  onRun: (code: string) => void
}

export function CodeEditor({ initialCode, language, onRun }: CodeEditorProps) {
  const { code, updateCode } = useLessonStore()
  
  return (
    <div className="code-editor-wrapper">
      <Editor
        height="400px"
        language={language}
        value={code || initialCode}
        onChange={(value) => updateCode(value || '')}
        theme="vs-dark"
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          lineNumbers: 'on',
          autoIndent: 'full'
        }}
      />
      <div className="editor-actions">
        <button onClick={() => onRun(code || initialCode)}>
          Run Code
        </button>
        <button onClick={() => updateCode(initialCode)}>
          Reset
        </button>
      </div>
    </div>
  )
}
```

### 4.4 Performance Optimizations

**Static Generation (ISR):**
```typescript
// app/(marketing)/page.tsx (Landing page)
export const revalidate = 3600 // Revalidate every 1 hour

export default async function HomePage() {
  const tracks = await fetchTracks() // Fetched at build time
  return <LandingPage tracks={tracks} />
}
```

**Dynamic Rendering:**
```typescript
// app/(app)/lessons/[slug]/page.tsx (Lesson page)
// No static generation (user-specific data)

export default async function LessonPage({ params }: { params: { slug: string } }) {
  const lesson = await fetchLesson(params.slug)
  const userProgress = await fetchUserProgress(params.slug)
  
  return <Lesson lesson={lesson} progress={userProgress} />
}
```

**Code Splitting:**
```typescript
// Lazy load heavy components
import dynamic from 'next/dynamic'

const CodeEditor = dynamic(() => import('@/components/lesson/code-editor'), {
  loading: () => <p>Loading editor...</p>,
  ssr: false // Monaco editor doesn't support SSR
})

const VideoPlayer = dynamic(() => import('@/components/lesson/video-player'), {
  loading: () => <div className="skeleton video-skeleton" />,
  ssr: false
})
```

**Image Optimization:**
```typescript
import Image from 'next/image'

<Image
  src="/images/track-fullstack.jpg"
  alt="Full-Stack Track"
  width={400}
  height={300}
  loading="lazy"
  placeholder="blur"
/>
```

**React Query Caching:**
```typescript
// lib/query-client.ts
import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
      refetchOnWindowFocus: false,
      retry: 2
    }
  }
})
```

---

## 5. Code Execution Architecture

### 5.1 Overview

**Two execution environments:**
1. **Web Containers:** Client-side JS/TS execution (in-browser)
2. **Cloud VMs:** Server-side Swift, backend code execution

### 5.2 Web Containers (JavaScript/TypeScript)

**Technology:** StackBlitz Web Containers or CodeSandbox Sandpack

**Architecture:**
```
User writes code in Monaco Editor
     ↓
Code sent to Web Container (browser-side)
     ↓
Web Container executes in isolated environment
     ↓
Output (stdout, stderr) displayed in UI
```

**Implementation:**
```typescript
// lib/web-containers.ts
import { WebContainer } from '@webcontainer/api'

let webContainerInstance: WebContainer | null = null

export async function getWebContainer(): Promise<WebContainer> {
  if (!webContainerInstance) {
    webContainerInstance = await WebContainer.boot()
  }
  return webContainerInstance
}

export async function executeJavaScript(code: string): Promise<{output: string, error: string | null}> {
  const container = await getWebContainer()
  
  // Write code to virtual filesystem
  await container.fs.writeFile('/index.js', code)
  
  // Execute code
  const process = await container.spawn('node', ['/index.js'])
  
  let output = ''
  let error = ''
  
  process.output.pipeTo(new WritableStream({
    write(chunk) {
      output += chunk
    }
  }))
  
  const exitCode = await process.exit
  
  if (exitCode !== 0) {
    error = 'Execution failed with exit code ' + exitCode
  }
  
  return { output, error }
}
```

**Features:**
- In-browser Node.js runtime (no server cost)
- Virtual filesystem (can write files, import modules)
- npm package support (limited to browser-compatible packages)
- Instant execution (<500ms latency)

**Limitations:**
- No native modules (e.g., `fs` writes to virtual FS, not real disk)
- No external network requests (unless whitelisted)
- Memory limit: 512MB (browser tab limit)
- Cannot run native binaries

### 5.3 Cloud VMs (Swift, Backend Code)

**Technology:** AWS EC2 or GCP Compute Engine (macOS VMs for Swift)

**Architecture:**
```
User writes Swift code in Monaco Editor
     ↓
Code sent to API route (/api/execute/swift)
     ↓
API enqueues job in Redis queue
     ↓
Worker pulls job, spins up Docker container
     ↓
Swift code compiled and executed in container
     ↓
Output returned to API, sent back to client
     ↓
Output displayed in UI
```

**Implementation:**
```typescript
// api/execute/swift/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { enqueueJob, getJobResult } from '@/lib/execution-queue'

export async function POST(request: NextRequest) {
  const { code, lessonId } = await request.json()
  const userId = await getUserId(request)
  
  // Enqueue job
  const jobId = await enqueueJob({
    type: 'swift',
    code,
    userId,
    lessonId
  })
  
  // Poll for result (or use WebSockets for real-time updates)
  const result = await getJobResult(jobId, { timeout: 10000 })
  
  return NextResponse.json({
    success: true,
    data: {
      output: result.stdout,
      error: result.stderr,
      executionTime: result.executionTime,
      compilationSuccess: result.exitCode === 0
    }
  })
}

// worker/swift-executor.ts (separate process)
import Docker from 'dockerode'

const docker = new Docker()

export async function executeSwift(code: string): Promise<ExecutionResult> {
  const container = await docker.createContainer({
    Image: 'swift:5.9',
    Cmd: ['swift', '-'],
    Tty: false,
    AttachStdin: true,
    AttachStdout: true,
    AttachStderr: true,
    OpenStdin: true,
    StdinOnce: true,
    HostConfig: {
      Memory: 512 * 1024 * 1024, // 512MB
      CpuQuota: 50000, // 50% of one core
      NetworkMode: 'none', // No network access
      AutoRemove: true
    }
  })
  
  await container.start()
  
  // Write code to stdin
  const stream = await container.attach({
    stream: true,
    stdin: true,
    stdout: true,
    stderr: true
  })
  
  stream.write(code)
  stream.end()
  
  let stdout = ''
  let stderr = ''
  
  stream.on('data', (chunk) => {
    const str = chunk.toString()
    if (chunk[0] === 1) stdout += str.slice(8)
    if (chunk[0] === 2) stderr += str.slice(8)
  })
  
  // Wait for container to finish (with timeout)
  const exitCode = await Promise.race([
    container.wait(),
    new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Timeout')), 5000)
    )
  ])
  
  await container.remove()
  
  return {
    stdout,
    stderr,
    exitCode: exitCode.StatusCode,
    executionTime: Date.now() - startTime
  }
}
```

**Security:**
- **Isolation:** Each execution in separate Docker container
- **Resource limits:**
  - CPU: 50% of one core
  - Memory: 512MB
  - Disk: 100MB (ephemeral, deleted after execution)
  - Network: Disabled by default
- **Timeout:** 5 seconds (kills container if exceeded)
- **Sandboxing:** Docker seccomp profiles, no privileged access

**Scaling:**
- Auto-scale worker pool based on queue length
- Pre-warmed containers (reduce cold start time to <1s)
- Container reuse for same user session (cache dependencies)

### 5.4 Code Execution Flow (Full-Stack Lessons)

**Live Preview (React, Next.js):**
```
User writes React code in Monaco Editor
     ↓
Code sent to Web Container
     ↓
Web Container runs Next.js dev server (virtual)
     ↓
Preview iframe loads localhost:3000 (inside Web Container)
     ↓
User sees live preview (updates on code change)
```

**Implementation:**
```typescript
// components/lesson/live-preview.tsx
import { useEffect, useState } from 'react'
import { getWebContainer } from '@/lib/web-containers'

export function LivePreview({ code }: { code: string }) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  
  useEffect(() => {
    let container: WebContainer
    
    async function startPreview() {
      container = await getWebContainer()
      
      // Write files
      await container.fs.writeFile('/src/App.jsx', code)
      await container.fs.writeFile('/package.json', JSON.stringify({
        name: 'preview',
        dependencies: { react: '^18.0.0', 'react-dom': '^18.0.0' }
      }))
      
      // Install dependencies
      await container.spawn('npm', ['install'])
      
      // Start dev server
      const server = await container.spawn('npm', ['run', 'dev'])
      
      server.output.pipeTo(new WritableStream({
        write(chunk) {
          const match = chunk.match(/Local:\s+(http:\/\/.+)/)
          if (match) {
            setPreviewUrl(match[1])
          }
        }
      }))
    }
    
    startPreview()
    
    return () => {
      container?.teardown()
    }
  }, [code])
  
  if (!previewUrl) return <div>Loading preview...</div>
  
  return (
    <iframe 
      src={previewUrl} 
      className="live-preview-iframe"
      sandbox="allow-scripts allow-same-origin"
    />
  )
}
```

### 5.5 Exercise Grading

**Coding Exercises:**
```typescript
// api/progress/[lessonId]/exercise/route.ts
import { executeCode } from '@/lib/execute'
import { getExercise } from '@/lib/lessons'

export async function POST(request: NextRequest, { params }: { params: { lessonId: string } }) {
  const { exerciseId, answer, language } = await request.json()
  const exercise = await getExercise(params.lessonId, exerciseId)
  
  if (exercise.type === 'coding') {
    // Run test cases
    let passed = 0
    let failed = []
    
    for (const testCase of exercise.testCases) {
      const testCode = `
        ${answer}
        
        const result = ${exercise.testFunction}(${testCase.input})
        console.log(JSON.stringify(result))
      `
      
      const { output, error } = await executeCode(testCode, language)
      
      if (error) {
        failed.push({ input: testCase.input, error })
      } else {
        const result = JSON.parse(output.trim())
        if (JSON.stringify(result) === JSON.stringify(testCase.expected)) {
          passed++
        } else {
          failed.push({ input: testCase.input, expected: testCase.expected, actual: result })
        }
      }
    }
    
    const score = (passed / exercise.testCases.length) * 100
    
    return NextResponse.json({
      success: true,
      data: {
        passed: score >= 80,
        score,
        totalTests: exercise.testCases.length,
        passedTests: passed,
        failedTests: failed.length,
        failures: failed
      }
    })
  }
  
  // Quiz exercises (multiple choice)
  if (exercise.type === 'quiz') {
    const correct = exercise.correctAnswers
    const userAnswers = Array.isArray(answer) ? answer : [answer]
    const isCorrect = JSON.stringify(userAnswers.sort()) === JSON.stringify(correct.sort())
    
    return NextResponse.json({
      success: true,
      data: {
        passed: isCorrect,
        score: isCorrect ? 100 : 0,
        explanation: exercise.explanation
      }
    })
  }
}
```

---

## 6. Authentication & Authorization

### 6.1 Authentication Flow

**Supabase Auth Handles:**
- User signup (email/password, OAuth)
- Email verification
- Password reset
- Session management (JWT tokens)

**Custom Logic:**
- Role assignment (free, premium, admin)
- Subscription status checks
- Access control (lesson paywall)

### 6.2 Authentication Implementation

**Signup Flow:**
```
User fills signup form → Supabase.auth.signUp()
     ↓
Supabase creates auth.users record
     ↓
Trigger creates public.users record (role: 'free')
     ↓
Verification email sent
     ↓
User clicks verification link
     ↓
Email verified, redirected to dashboard
```

**Login Flow:**
```
User fills login form → Supabase.auth.signInWithPassword()
     ↓
Supabase validates credentials
     ↓
JWT token returned, stored in cookie
     ↓
Redirected to dashboard
     ↓
Middleware checks token on protected routes
```

**Implementation:**
```typescript
// lib/auth.ts
import { createClient } from '@/lib/supabase/client'

export async function signUp(email: string, password: string) {
  const supabase = createClient()
  
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${window.location.origin}/auth/callback`
    }
  })
  
  if (error) throw error
  
  return data
}

export async function signIn(email: string, password: string) {
  const supabase = createClient()
  
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  })
  
  if (error) throw error
  
  return data
}

export async function signOut() {
  const supabase = createClient()
  await supabase.auth.signOut()
}

export async function getUser() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

// middleware.ts (Next.js middleware)
import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(req: NextRequest) {
  const res = NextResponse.next()
  const supabase = createMiddlewareClient({ req, res })
  
  const { data: { session } } = await supabase.auth.getSession()
  
  // Protected routes
  if (req.nextUrl.pathname.startsWith('/dashboard') || 
      req.nextUrl.pathname.startsWith('/lessons')) {
    if (!session) {
      return NextResponse.redirect(new URL('/login', req.url))
    }
  }
  
  // Admin routes
  if (req.nextUrl.pathname.startsWith('/admin')) {
    if (!session) {
      return NextResponse.redirect(new URL('/login', req.url))
    }
    
    const { data: user } = await supabase
      .from('users')
      .select('role')
      .eq('id', session.user.id)
      .single()
    
    if (user?.role !== 'admin' && user?.role !== 'instructor') {
      return NextResponse.redirect(new URL('/dashboard', req.url))
    }
  }
  
  return res
}

export const config = {
  matcher: ['/dashboard/:path*', '/lessons/:path*', '/admin/:path*']
}
```

### 6.3 Authorization (Access Control)

**Lesson Access Logic:**
```typescript
// lib/access-control.ts
export async function canAccessLesson(userId: string, lessonId: string): Promise<{
  hasAccess: boolean
  reason: 'free_lesson' | 'premium_subscription' | 'admin' | 'locked'
}> {
  const supabase = createClient()
  
  // Get lesson
  const { data: lesson } = await supabase
    .from('lessons')
    .select('is_free')
    .eq('id', lessonId)
    .single()
  
  if (!lesson) {
    return { hasAccess: false, reason: 'locked' }
  }
  
  // Free lesson accessible to all
  if (lesson.is_free) {
    return { hasAccess: true, reason: 'free_lesson' }
  }
  
  // Check user subscription
  const { data: user } = await supabase
    .from('users')
    .select('role, subscription_status')
    .eq('id', userId)
    .single()
  
  // Admins have full access
  if (user?.role === 'admin' || user?.role === 'instructor') {
    return { hasAccess: true, reason: 'admin' }
  }
  
  // Premium users have full access
  if (user?.subscription_status === 'active') {
    return { hasAccess: true, reason: 'premium_subscription' }
  }
  
  // No access
  return { hasAccess: false, reason: 'locked' }
}

// Usage in lesson page
export default async function LessonPage({ params }: { params: { slug: string } }) {
  const user = await getUser()
  const lesson = await getLessonBySlug(params.slug)
  const access = await canAccessLesson(user.id, lesson.id)
  
  if (!access.hasAccess) {
    return <PaywallModal />
  }
  
  return <Lesson lesson={lesson} />
}
```

### 6.4 Video URL Signing (Content Protection)

**Generate signed URLs (prevent direct video access):**
```typescript
// lib/cloudflare-stream.ts
import jwt from 'jsonwebtoken'

export function generateSignedVideoUrl(videoId: string, userId: string): string {
  const token = jwt.sign(
    { 
      sub: videoId,
      kid: process.env.CLOUDFLARE_STREAM_KEY_ID,
      exp: Math.floor(Date.now() / 1000) + 3600 // 1 hour expiry
    },
    process.env.CLOUDFLARE_STREAM_SIGNING_KEY!,
    { algorithm: 'RS256' }
  )
  
  return `https://customer-${process.env.CLOUDFLARE_ACCOUNT_ID}.cloudflarestream.com/${videoId}/iframe?token=${token}`
}

// Usage in API route
export async function GET(req: NextRequest, { params }: { params: { lessonId: string } }) {
  const user = await getUser(req)
  const lesson = await getLesson(params.lessonId)
  
  const access = await canAccessLesson(user.id, params.lessonId)
  if (!access.hasAccess) {
    return NextResponse.json({ error: 'No access' }, { status: 403 })
  }
  
  const signedUrl = generateSignedVideoUrl(lesson.video_url, user.id)
  
  return NextResponse.json({
    success: true,
    data: { videoUrl: signedUrl }
  })
}
```

---

## 7. Payment Integration (Stripe)

### 7.1 Stripe Setup

**Products:**
- **Monthly Subscription:** `prod_monthly` → Price: `price_monthly_50` ($50/month)
- **Annual Subscription:** `prod_annual` → Price: `price_annual_250` ($250/year)

**Configuration:**
```bash
# .env.local
STRIPE_SECRET_KEY=sk_live_...
STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_MONTHLY_PRICE_ID=price_monthly_50
STRIPE_ANNUAL_PRICE_ID=price_annual_250
```

### 7.2 Checkout Flow

**Implementation:**
```typescript
// api/stripe/checkout/route.ts
import Stripe from 'stripe'
import { NextRequest, NextResponse } from 'next/server'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16'
})

export async function POST(request: NextRequest) {
  const { plan, successUrl, cancelUrl } = await request.json()
  const user = await getUser(request)
  
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  
  const priceId = plan === 'annual' 
    ? process.env.STRIPE_ANNUAL_PRICE_ID 
    : process.env.STRIPE_MONTHLY_PRICE_ID
  
  // Get or create Stripe customer
  let customerId = user.stripe_customer_id
  
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: user.email,
      metadata: { userId: user.id }
    })
    
    customerId = customer.id
    
    // Save customer ID to database
    await supabase
      .from('users')
      .update({ stripe_customer_id: customerId })
      .eq('id', user.id)
  }
  
  // Create Checkout session
  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    payment_method_types: ['card'],
    line_items: [
      {
        price: priceId,
        quantity: 1
      }
    ],
    mode: 'subscription',
    success_url: successUrl,
    cancel_url: cancelUrl,
    metadata: {
      userId: user.id,
      plan
    }
  })
  
  return NextResponse.json({
    success: true,
    data: {
      checkoutUrl: session.url,
      sessionId: session.id
    }
  })
}
```

**Frontend (Paywall Modal):**
```typescript
// components/paywall-modal.tsx
import { useState } from 'react'
import { loadStripe } from '@stripe/stripe-js'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

export function PaywallModal({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  const [loading, setLoading] = useState(false)
  
  async function handleSubscribe(plan: 'monthly' | 'annual') {
    setLoading(true)
    
    const response = await fetch('/api/stripe/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        plan,
        successUrl: `${window.location.origin}/success?session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: window.location.href
      })
    })
    
    const { data } = await response.json()
    
    // Redirect to Stripe Checkout
    window.location.href = data.checkoutUrl
  }
  
  if (!isOpen) return null
  
  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>Unlock All 75 Lessons</h2>
        <p>Get access to both Full-Stack and iOS tracks, all future content, and community features.</p>
        
        <div className="pricing-options">
          <div className="price-card">
            <h3>Monthly</h3>
            <p className="price">$50/month</p>
            <button onClick={() => handleSubscribe('monthly')} disabled={loading}>
              Subscribe Monthly
            </button>
          </div>
          
          <div className="price-card recommended">
            <h3>Annual</h3>
            <p className="price">$250/year</p>
            <p className="savings">Save 58%</p>
            <button onClick={() => handleSubscribe('annual')} disabled={loading}>
              Subscribe Annually
            </button>
          </div>
        </div>
        
        <p className="guarantee">30-day money-back guarantee</p>
        <button onClick={onClose}>Maybe Later</button>
      </div>
    </div>
  )
}
```

### 7.3 Webhook Handling

**Implementation:**
```typescript
// api/stripe/webhook/route.ts
import Stripe from 'stripe'
import { NextRequest, NextResponse } from 'next/server'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

export async function POST(request: NextRequest) {
  const body = await request.text()
  const sig = request.headers.get('stripe-signature')!
  
  let event: Stripe.Event
  
  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (err) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }
  
  const supabase = createClient()
  
  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session
      const userId = session.metadata?.userId
      const plan = session.metadata?.plan
      
      if (!userId) break
      
      // Grant premium access
      await supabase
        .from('users')
        .update({
          role: 'premium',
          subscription_status: 'active',
          subscription_plan: plan,
          stripe_subscription_id: session.subscription,
          subscription_start_date: new Date().toISOString()
        })
        .eq('id', userId)
      
      // Log event
      console.log(`User ${userId} subscribed to ${plan} plan`)
      break
    }
    
    case 'customer.subscription.updated': {
      const subscription = event.data.object as Stripe.Subscription
      const customerId = subscription.customer as string
      
      // Get user by customer ID
      const { data: user } = await supabase
        .from('users')
        .select('id')
        .eq('stripe_customer_id', customerId)
        .single()
      
      if (!user) break
      
      // Update subscription status
      await supabase
        .from('users')
        .update({
          subscription_status: subscription.status,
          subscription_end_date: new Date(subscription.current_period_end * 1000).toISOString(),
          subscription_cancel_at: subscription.cancel_at 
            ? new Date(subscription.cancel_at * 1000).toISOString()
            : null
        })
        .eq('id', user.id)
      
      break
    }
    
    case 'customer.subscription.deleted': {
      const subscription = event.data.object as Stripe.Subscription
      const customerId = subscription.customer as string
      
      const { data: user } = await supabase
        .from('users')
        .select('id')
        .eq('stripe_customer_id', customerId)
        .single()
      
      if (!user) break
      
      // Revoke access
      await supabase
        .from('users')
        .update({
          role: 'free',
          subscription_status: 'canceled',
          subscription_end_date: new Date().toISOString()
        })
        .eq('id', user.id)
      
      console.log(`User ${user.id} subscription canceled`)
      break
    }
    
    case 'invoice.payment_failed': {
      const invoice = event.data.object as Stripe.Invoice
      const customerId = invoice.customer as string
      
      const { data: user } = await supabase
        .from('users')
        .select('id, email')
        .eq('stripe_customer_id', customerId)
        .single()
      
      if (!user) break
      
      // Update status to past_due
      await supabase
        .from('users')
        .update({ subscription_status: 'past_due' })
        .eq('id', user.id)
      
      // Send dunning email
      await sendEmail(user.email, 'payment-failed', {
        updatePaymentUrl: `${process.env.NEXT_PUBLIC_APP_URL}/settings`
      })
      
      break
    }
  }
  
  return NextResponse.json({ received: true })
}
```

### 7.4 Customer Portal (Manage Subscription)

**Implementation:**
```typescript
// api/stripe/portal/route.ts
export async function POST(request: NextRequest) {
  const user = await getUser(request)
  
  if (!user?.stripe_customer_id) {
    return NextResponse.json({ error: 'No subscription found' }, { status: 404 })
  }
  
  const { returnUrl } = await request.json()
  
  const session = await stripe.billingPortal.sessions.create({
    customer: user.stripe_customer_id,
    return_url: returnUrl
  })
  
  return NextResponse.json({
    success: true,
    data: { portalUrl: session.url }
  })
}

// Usage in settings page
async function openCustomerPortal() {
  const response = await fetch('/api/stripe/portal', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      returnUrl: window.location.href
    })
  })
  
  const { data } = await response.json()
  window.location.href = data.portalUrl
}
```

---

## 8. Admin CMS Architecture

### 8.1 CMS Overview

**Purpose:** Allow instructors to create, edit, and publish lessons without developer involvement.

**Access:** `/admin` routes (requires `role: admin` or `role: instructor`)

### 8.2 Lesson Authoring Interface

**Components:**
```
Admin Lesson Editor
├── Basic Info Tab
│   ├── Title input
│   ├── Track selector
│   ├── Module selector
│   ├── Duration input
│   └── Tags (multi-select)
├── Content Tab
│   ├── Video URL input
│   ├── Captions upload
│   ├── Markdown editor (Tiptap/Lexical)
│   └── Resources list
├── Code Tab
│   ├── Language selector
│   ├── Monaco editor (starter code)
│   └── Multi-file support (add/remove files)
├── Exercises Tab
│   ├── Add Exercise button
│   ├── Exercise list (drag-and-drop reorder)
│   └── Exercise editor (coding challenge / quiz)
└── Actions
    ├── Save Draft
    ├── Preview
    ├── Publish
    └── Delete
```

**Implementation:**
```typescript
// app/admin/lessons/[id]/edit/page.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { LessonForm } from '@/components/admin/lesson-form'

export default function EditLessonPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [activeTab, setActiveTab] = useState('basic')
  
  async function handleSave(draft: boolean = true) {
    const endpoint = `/api/admin/lessons/${params.id}`
    
    const response = await fetch(endpoint, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...lesson, is_published: !draft })
    })
    
    if (response.ok) {
      toast.success(draft ? 'Draft saved' : 'Lesson published')
      if (!draft) router.push('/admin/lessons')
    }
  }
  
  return (
    <div className="admin-lesson-editor">
      <header>
        <h1>Edit Lesson: {lesson?.title}</h1>
        <div className="actions">
          <button onClick={() => handleSave(true)}>Save Draft</button>
          <button onClick={() => window.open(`/lessons/${lesson?.slug}`)}>Preview</button>
          <button onClick={() => handleSave(false)}>Publish</button>
        </div>
      </header>
      
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="basic">Basic Info</TabsTrigger>
          <TabsTrigger value="content">Content</TabsTrigger>
          <TabsTrigger value="code">Code</TabsTrigger>
          <TabsTrigger value="exercises">Exercises</TabsTrigger>
        </TabsList>
        
        <TabsContent value="basic">
          <BasicInfoForm lesson={lesson} onChange={setLesson} />
        </TabsContent>
        
        <TabsContent value="content">
          <ContentEditor lesson={lesson} onChange={setLesson} />
        </TabsContent>
        
        <TabsContent value="code">
          <CodeTemplateEditor lesson={lesson} onChange={setLesson} />
        </TabsContent>
        
        <TabsContent value="exercises">
          <ExerciseBuilder lesson={lesson} onChange={setLesson} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
```

### 8.3 Exercise Builder

**Coding Exercise Editor:**
```typescript
// components/admin/exercise-builder.tsx
export function CodingExerciseEditor({ exercise, onChange }: Props) {
  const [testCases, setTestCases] = useState(exercise.testCases || [])
  
  function addTestCase() {
    setTestCases([...testCases, { input: '', expected: '' }])
  }
  
  function updateTestCase(index: number, field: 'input' | 'expected', value: string) {
    const updated = [...testCases]
    updated[index][field] = value
    setTestCases(updated)
    onChange({ ...exercise, testCases: updated })
  }
  
  return (
    <div className="coding-exercise-editor">
      <h3>Coding Exercise</h3>
      
      <label>Problem Statement</label>
      <MarkdownEditor 
        value={exercise.problemStatement}
        onChange={(value) => onChange({ ...exercise, problemStatement: value })}
      />
      
      <label>Starter Code</label>
      <MonacoEditor
        language={exercise.language}
        value={exercise.starterCode}
        onChange={(value) => onChange({ ...exercise, starterCode: value })}
      />
      
      <label>Test Cases</label>
      {testCases.map((testCase, index) => (
        <div key={index} className="test-case">
          <input
            placeholder="Input"
            value={testCase.input}
            onChange={(e) => updateTestCase(index, 'input', e.target.value)}
          />
          <input
            placeholder="Expected Output"
            value={testCase.expected}
            onChange={(e) => updateTestCase(index, 'expected', e.target.value)}
          />
          <button onClick={() => {
            setTestCases(testCases.filter((_, i) => i !== index))
          }}>Remove</button>
        </div>
      ))}
      <button onClick={addTestCase}>Add Test Case</button>
      
      <label>Solution Code (Hidden from Students)</label>
      <MonacoEditor
        language={exercise.language}
        value={exercise.solutionCode}
        onChange={(value) => onChange({ ...exercise, solutionCode: value })}
      />
    </div>
  )
}
```

### 8.4 Curriculum Management (Drag-and-Drop)

**Implementation:**
```typescript
// app/admin/curriculum/page.tsx
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'

export default function CurriculumPage() {
  const [tracks, setTracks] = useState<Track[]>([])
  
  async function handleDragEnd(result: DropResult) {
    if (!result.destination) return
    
    const { source, destination, draggableId } = result
    
    // Reorder lessons within module
    if (source.droppableId === destination.droppableId) {
      const moduleId = source.droppableId
      const module = tracks
        .flatMap(t => t.modules)
        .find(m => m.id === moduleId)
      
      if (!module) return
      
      const lessons = Array.from(module.lessons)
      const [removed] = lessons.splice(source.index, 1)
      lessons.splice(destination.index, 0, removed)
      
      // Update lesson sequences
      const updates = lessons.map((lesson, index) => ({
        id: lesson.id,
        sequence: index + 1
      }))
      
      await fetch('/api/admin/lessons/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ updates })
      })
      
      // Refresh data
      fetchTracks()
    }
  }
  
  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      {tracks.map(track => (
        <div key={track.id} className="track">
          <h2>{track.title}</h2>
          {track.modules.map(module => (
            <div key={module.id} className="module">
              <h3>{module.title}</h3>
              <Droppable droppableId={module.id}>
                {(provided) => (
                  <ul ref={provided.innerRef} {...provided.droppableProps}>
                    {module.lessons.map((lesson, index) => (
                      <Draggable key={lesson.id} draggableId={lesson.id} index={index}>
                        {(provided) => (
                          <li
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                          >
                            {lesson.title}
                          </li>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </ul>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      ))}
    </DragDropContext>
  )
}
```

---

## 9. Analytics & Monitoring

### 9.1 PostHog Integration

**Setup:**
```typescript
// lib/posthog.ts
import posthog from 'posthog-js'

export function initPostHog() {
  if (typeof window !== 'undefined') {
    posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY!, {
      api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://app.posthog.com',
      loaded: (posthog) => {
        if (process.env.NODE_ENV === 'development') posthog.debug()
      }
    })
  }
}

// Track custom event
export function trackEvent(eventName: string, properties?: Record<string, any>) {
  posthog.capture(eventName, properties)
}

// Identify user
export function identifyUser(userId: string, properties?: Record<string, any>) {
  posthog.identify(userId, properties)
}
```

**Usage:**
```typescript
// app/layout.tsx
'use client'

import { useEffect } from 'react'
import { initPostHog } from '@/lib/posthog'

export default function RootLayout({ children }: { children: React.Node }) {
  useEffect(() => {
    initPostHog()
  }, [])
  
  return <html>{children}</html>
}

// Track lesson started
import { trackEvent } from '@/lib/posthog'

function LessonPage({ lesson }: { lesson: Lesson }) {
  useEffect(() => {
    trackEvent('lesson_started', {
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      trackId: lesson.trackId
    })
  }, [lesson])
  
  // ...
}
```

### 9.2 Key Events to Track

**User Journey:**
```typescript
// Signup flow
trackEvent('signup_started')
trackEvent('signup_completed', { userId, email })
trackEvent('email_verified', { userId })

// Learning activity
trackEvent('lesson_started', { lessonId, userId })
trackEvent('video_played', { lessonId, timestamp })
trackEvent('video_completed', { lessonId, totalWatchTime })
trackEvent('code_executed', { lessonId, language, executionTime })
trackEvent('exercise_submitted', { lessonId, exerciseId, passed })
trackEvent('lesson_completed', { lessonId, timeSpent })

// Subscription
trackEvent('paywall_viewed', { lessonId })
trackEvent('checkout_started', { plan })
trackEvent('checkout_completed', { plan, amount, userId })
trackEvent('subscription_cancelled', { userId, reason })
```

### 9.3 Sentry Error Tracking

**Setup:**
```typescript
// sentry.client.config.ts
import * as Sentry from '@sentry/nextjs'

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  tracesSampleRate: 1.0,
  environment: process.env.NODE_ENV,
  integrations: [
    new Sentry.BrowserTracing(),
    new Sentry.Replay()
  ],
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0
})

// Usage
try {
  await executeCode(code)
} catch (error) {
  Sentry.captureException(error, {
    tags: { component: 'code-executor', lessonId },
    extra: { code, language }
  })
  throw error
}
```

### 9.4 Performance Monitoring

**Vercel Analytics:**
```typescript
// app/layout.tsx
import { Analytics } from '@vercel/analytics/react'

export default function RootLayout({ children }: { children: React.Node }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
```

**Custom Web Vitals Tracking:**
```typescript
// app/layout.tsx
import { useReportWebVitals } from 'next/web-vitals'

export function WebVitalsReporter() {
  useReportWebVitals((metric) => {
    trackEvent('web_vitals', {
      name: metric.name,
      value: metric.value,
      rating: metric.rating
    })
  })
  
  return null
}
```

---

## 10. Security Considerations

### 10.1 Content Protection

**Video DRM:**
- Cloudflare Stream signed URLs (1-hour expiration)
- Domain restrictions (only vibeengineer.com can embed)
- Watermark user email on video player (client-side overlay)

**Implementation:**
```typescript
// components/lesson/video-player.tsx
export function VideoPlayer({ videoUrl, userEmail }: Props) {
  return (
    <div className="video-player-wrapper">
      <stream src={videoUrl} controls />
      <div className="video-watermark">
        {userEmail}
      </div>
    </div>
  )
}

// CSS
.video-watermark {
  position: absolute;
  bottom: 60px;
  right: 20px;
  color: rgba(255, 255, 255, 0.3);
  font-size: 12px;
  pointer-events: none;
  user-select: none;
}
```

### 10.2 Code Execution Security

**Sandboxing:**
- Web Containers: In-browser isolation (no host access)
- Cloud VMs: Docker containers with seccomp profiles
- Resource limits: CPU (50%), Memory (512MB), Timeout (5s)
- Network: Disabled by default (whitelist-only)

**Rate Limiting:**
```typescript
// middleware.ts (rate limiting)
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(20, '1 m'), // 20 requests per minute
  analytics: true
})

export async function middleware(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith('/api/execute')) {
    const userId = await getUserId(request)
    const { success } = await ratelimit.limit(userId)
    
    if (!success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429 }
      )
    }
  }
  
  return NextResponse.next()
}
```

### 10.3 Input Validation

**XSS Prevention:**
```typescript
// Sanitize user-generated content (notes, forum posts)
import DOMPurify from 'isomorphic-dompurify'

export function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br', 'ul', 'ol', 'li', 'code', 'pre'],
    ALLOWED_ATTR: ['href', 'target']
  })
}

// Usage in notes API
const sanitizedContent = sanitizeHtml(content)
await supabase.from('notes').update({ content: sanitizedContent }).eq('id', noteId)
```

**SQL Injection Prevention:**
- Use Supabase ORM (parameterized queries)
- Never concatenate user input into SQL

**CSRF Protection:**
- Next.js built-in CSRF protection (SameSite cookies)
- Verify Origin header on state-changing requests

### 10.4 Payment Security

**Stripe Webhook Signature Verification:**
```typescript
// Always verify webhook signatures
const sig = request.headers.get('stripe-signature')!

try {
  event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
} catch (err) {
  return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
}
```

**PCI Compliance:**
- No credit card data stored (Stripe handles all payment data)
- Use Stripe Checkout (hosted payment page)
- HTTPS enforced (all traffic encrypted)

---

## 11. Deployment & CI/CD

### 11.1 Infrastructure

**Hosting:**
- **Frontend:** Vercel (Next.js app, serverless functions)
- **Database:** Supabase (managed Postgres, auth, storage)
- **Video:** Cloudflare Stream (CDN, DRM, transcoding)
- **Code Execution VMs:** AWS EC2 or GCP Compute Engine

**Environments:**
- **Development:** Local (localhost:3000)
- **Staging:** Vercel preview deployments (preview-*.vercel.app)
- **Production:** vibeengineer.com

### 11.2 CI/CD Pipeline

**GitHub Actions Workflow:**
```yaml
# .github/workflows/ci.yml
name: CI/CD Pipeline

on:
  push:
    branches: [main, staging]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Lint
        run: npm run lint
      
      - name: Type check
        run: npm run type-check
      
      - name: Run unit tests
        run: npm run test
      
      - name: Run E2E tests
        run: npm run test:e2e
        env:
          SUPABASE_URL: ${{ secrets.SUPABASE_URL }}
          SUPABASE_ANON_KEY: ${{ secrets.SUPABASE_ANON_KEY }}
  
  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v3
      
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
      
      - name: Run database migrations
        run: npx supabase db push
        env:
          SUPABASE_ACCESS_TOKEN: ${{ secrets.SUPABASE_ACCESS_TOKEN }}
      
      - name: Notify PostHog of deployment
        run: |
          curl -X POST https://app.posthog.com/api/projects/${{ secrets.POSTHOG_PROJECT_ID }}/annotations/ \
            -H "Authorization: Bearer ${{ secrets.POSTHOG_API_KEY }}" \
            -H "Content-Type: application/json" \
            -d '{"content": "Production deployment", "scope": "organization"}'
```

### 11.3 Database Migrations

**Supabase Migrations:**
```bash
# Create migration
npx supabase migration new add_user_achievements

# Apply migration (local)
npx supabase db reset

# Apply migration (production)
npx supabase db push
```

**Migration File:**
```sql
-- supabase/migrations/20260228_add_user_achievements.sql

CREATE TABLE IF NOT EXISTS public.user_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  achievement_id UUID NOT NULL REFERENCES public.achievements(id) ON DELETE CASCADE,
  earned_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, achievement_id)
);

CREATE INDEX idx_user_achievements_user_id ON public.user_achievements(user_id);
```

### 11.4 Environment Variables

**Required Env Vars:**
```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx...
SUPABASE_SERVICE_ROLE_KEY=eyJxxx...

# Stripe
STRIPE_SECRET_KEY=sk_live_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_MONTHLY_PRICE_ID=price_xxx
STRIPE_ANNUAL_PRICE_ID=price_xxx

# Cloudflare Stream
CLOUDFLARE_ACCOUNT_ID=xxx
CLOUDFLARE_STREAM_KEY_ID=xxx
CLOUDFLARE_STREAM_SIGNING_KEY=xxx

# PostHog
NEXT_PUBLIC_POSTHOG_KEY=phc_xxx
NEXT_PUBLIC_POSTHOG_HOST=https://app.posthog.com

# Sentry
NEXT_PUBLIC_SENTRY_DSN=https://xxx@sentry.io/xxx

# App
NEXT_PUBLIC_APP_URL=https://vibeengineer.com
```

### 11.5 Rollback Strategy

**Vercel Rollback:**
```bash
# List deployments
vercel ls

# Rollback to previous deployment
vercel rollback <deployment-url>
```

**Database Rollback:**
```bash
# Revert migration
npx supabase db reset --version <previous-migration-timestamp>
```

**Manual Rollback:**
1. Identify last stable deployment (check Sentry for error spike)
2. Rollback Vercel deployment
3. Revert database migrations if schema changed
4. Notify team in Slack
5. Post-mortem: Document what went wrong, how to prevent

---

## 12. Scalability Plan

### 12.1 MVP (0-1K Users)

**Infrastructure:**
- Vercel (single region: US East)
- Supabase free tier (500MB DB, 2GB storage, 50K MAU)
- Cloudflare Stream (pay-as-you-go)

**Database:**
- Single Postgres instance (no read replicas needed)
- Basic indexes on foreign keys, user_id, lesson_id
- No caching layer (Supabase built-in caching sufficient)

**Expected Load:**
- ~100 concurrent users
- ~1,000 lesson views/day
- ~500 code executions/day
- Database queries: <50ms p95

**Cost Estimate:**
- Vercel: $20/mo (Hobby tier)
- Supabase: Free tier
- Cloudflare Stream: ~$50/mo (10 hours video, 1K views)
- **Total: ~$70/mo**

### 12.2 Growth (1K-10K Users)

**Infrastructure Upgrades:**
- **Vercel:** Pro tier ($20/user/mo, 3 team members = $60/mo)
- **Supabase:** Pro tier ($25/mo, 8GB DB, 100GB storage)
- **CDN:** Cloudflare for static assets (free tier)
- **Redis:** Upstash (caching, rate limiting) - $10/mo

**Database Optimizations:**
- Add materialized views for analytics queries
- Enable Supabase read replicas (offload read-heavy queries)
- Implement query result caching (Redis, 5-minute TTL)

**Performance:**
- API response time: <200ms p95
- Database queries: <30ms p95 (with read replicas)
- Code execution: <2s p95 (pre-warmed containers)

**Expected Load:**
- ~1,000 concurrent users
- ~10,000 lesson views/day
- ~5,000 code executions/day

**Cost Estimate:**
- Vercel Pro: $60/mo
- Supabase Pro: $25/mo
- Cloudflare Stream: ~$300/mo (50 hours video, 10K views)
- Upstash Redis: $10/mo
- **Total: ~$400/mo**

### 12.3 Scale (10K+ Users)

**Infrastructure Upgrades:**
- **Vercel:** Enterprise tier (custom pricing, dedicated support)
- **Supabase:** Team tier ($599/mo, dedicated resources, 24/7 support)
- **Multi-region deployment:**
  - Vercel edge functions (auto-deployed to all regions)
  - Supabase read replicas in US, EU (reduce latency)
- **Separate services:**
  - Admin CMS: Separate Vercel project (isolate admin traffic)
  - Code execution: Dedicated VM pool (AWS/GCP, auto-scaling)
  - Background jobs: Inngest or Trigger.dev (async processing)

**Database Sharding:**
- Partition `user_progress`, `activity_log` by user_id (horizontal scaling)
- Archive old activity logs (>1 year) to S3 (reduce DB size)

**Caching Strategy:**
- **Lesson content:** Cache in CDN (1-hour TTL, invalidate on publish)
- **User progress:** Cache in Redis (5-minute TTL)
- **Video URLs:** Generate signed URLs, cache for 30 minutes

**Performance:**
- API response time: <100ms p95 (edge functions + caching)
- Database queries: <20ms p95 (read replicas + sharding)
- Code execution: <1s p95 (dedicated VM pool, pre-warmed)

**Expected Load:**
- ~5,000 concurrent users
- ~50,000 lesson views/day
- ~25,000 code executions/day

**Cost Estimate:**
- Vercel Enterprise: ~$500/mo
- Supabase Team: $599/mo
- Cloudflare Stream: ~$1,000/mo (200 hours video, 50K views)
- Upstash Redis: $50/mo
- Code execution VMs: ~$500/mo (AWS EC2, auto-scaling)
- Monitoring (Sentry, PostHog): ~$200/mo
- **Total: ~$2,850/mo**

### 12.4 Scaling Triggers

| Metric | Action |
|--------|--------|
| Database CPU >70% | Upgrade Supabase tier, add read replicas |
| API response time >500ms | Add Redis caching, enable CDN |
| Code execution queue >100 jobs | Scale worker pool, pre-warm containers |
| Storage >80% capacity | Archive old data, upgrade Supabase storage |
| Monthly users >10K | Move to Supabase Team tier, multi-region deploy |

---

## 13. Technology Stack Summary

### 13.1 Frontend

| Technology | Purpose | Version |
|------------|---------|---------|
| Next.js | React framework, SSR, API routes | 15.x |
| React | UI library | 18.x |
| TypeScript | Type safety | 5.x |
| Tailwind CSS | Styling | 4.x |
| Radix UI | Headless components | Latest |
| Monaco Editor | Code editor | Latest |
| React Query | Server state management | 5.x |
| Zustand | Client state management | 4.x |
| Web Containers | In-browser code execution | Latest |

### 13.2 Backend

| Technology | Purpose | Version |
|------------|---------|---------|
| Supabase | Database, auth, storage | Latest |
| Postgres | Database | 15+ |
| Stripe | Payments | API v2023-10-16 |
| Cloudflare Stream | Video hosting | Latest |
| Docker | Code execution sandboxing | Latest |

### 13.3 Infrastructure

| Service | Purpose | Tier |
|---------|---------|------|
| Vercel | Hosting, serverless functions | Pro → Enterprise |
| Supabase | Managed Postgres, auth | Free → Pro → Team |
| Cloudflare Stream | Video CDN, DRM | Pay-as-you-go |
| Upstash Redis | Caching, rate limiting | Free → Pro |
| AWS/GCP | Code execution VMs | On-demand |

### 13.4 Monitoring & Analytics

| Tool | Purpose |
|------|---------|
| PostHog | Product analytics, A/B testing |
| Sentry | Error tracking, performance monitoring |
| Vercel Analytics | Web Vitals, Core Web Vitals |

---

## 14. Implementation Guidelines

### 14.1 Development Workflow

**Phases:**
1. **Week 1-2:** Setup (Next.js app, Supabase, Stripe sandbox)
2. **Week 3-4:** Core features (auth, curriculum, progress tracking)
3. **Week 5-6:** Lesson experience (video, code editor, exercises)
4. **Week 7:** Payments & paywall
5. **Week 8:** QA, testing, launch prep

**Git Branching:**
- `main` → Production (auto-deploys to Vercel)
- `staging` → Staging (preview deployments)
- `feature/*` → Feature branches (PR to staging)

**Code Review:**
- All PRs require 1 approval
- Automated checks: Lint, type-check, tests must pass
- E2E tests run on staging before merge to main

### 14.2 Testing Strategy

**Unit Tests (Vitest):**
- Test API route handlers
- Test utility functions (auth helpers, access control logic)
- Test React hooks (custom hooks like `useLesson`, `useProgress`)

**Integration Tests:**
- Test Stripe webhook handling (mock Stripe events)
- Test code execution API (mock Web Containers, VMs)
- Test Supabase queries (use test database)

**E2E Tests (Playwright):**
- Signup → Free lesson → Paywall → Checkout flow
- Lesson page: Video playback, code execution, exercise submission
- Admin CMS: Create lesson, publish, verify visible to users

### 14.3 Code Organization

**API Route Structure:**
```typescript
// api/lessons/[slug]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getUser } from '@/lib/auth'
import { canAccessLesson } from '@/lib/access-control'
import { getLessonBySlug } from '@/lib/api/lessons'

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const user = await getUser(request)
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const lesson = await getLessonBySlug(params.slug)
    if (!lesson) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }
    
    const access = await canAccessLesson(user.id, lesson.id)
    if (!access.hasAccess) {
      return NextResponse.json({ error: 'Forbidden', reason: access.reason }, { status: 403 })
    }
    
    return NextResponse.json({ success: true, data: { lesson } })
  } catch (error) {
    console.error('Error fetching lesson:', error)
    Sentry.captureException(error)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
```

**Component Structure:**
```typescript
// components/lesson/video-player.tsx
import { useEffect, useRef } from 'react'

interface VideoPlayerProps {
  videoUrl: string
  lessonId: string
  initialTimestamp?: number
  onProgressUpdate: (timestamp: number, progress: number) => void
}

export function VideoPlayer({
  videoUrl,
  lessonId,
  initialTimestamp = 0,
  onProgressUpdate
}: VideoPlayerProps) {
  const playerRef = useRef<HTMLVideoElement>(null)
  
  useEffect(() => {
    const player = playerRef.current
    if (!player) return
    
    player.currentTime = initialTimestamp
    
    const interval = setInterval(() => {
      const timestamp = player.currentTime
      const progress = (timestamp / player.duration) * 100
      onProgressUpdate(timestamp, progress)
    }, 5000)
    
    return () => clearInterval(interval)
  }, [initialTimestamp, onProgressUpdate])
  
  return (
    <div className="video-player">
      <video ref={playerRef} src={videoUrl} controls />
    </div>
  )
}
```

### 14.4 Performance Checklist

- [ ] Enable static generation for marketing pages (ISR)
- [ ] Lazy load Monaco editor, video player (dynamic imports)
- [ ] Optimize images (Next.js Image component, WebP format)
- [ ] Implement React Query caching (5-minute stale time)
- [ ] Add database indexes (user_id, lesson_id, created_at)
- [ ] Enable Cloudflare CDN for static assets
- [ ] Compress API responses (gzip)
- [ ] Minify JavaScript bundle (Vercel default)
- [ ] Preload critical fonts (font-display: swap)
- [ ] Monitor Core Web Vitals (Vercel Analytics)

### 14.5 Security Checklist

- [ ] Enable HTTPS (Vercel enforces by default)
- [ ] Implement rate limiting (Upstash Redis)
- [ ] Validate all user input (Zod schemas)
- [ ] Sanitize user-generated content (DOMPurify)
- [ ] Use parameterized queries (Supabase ORM)
- [ ] Verify Stripe webhook signatures
- [ ] Enable Supabase Row Level Security (RLS)
- [ ] Generate signed video URLs (1-hour expiry)
- [ ] Sandbox code execution (Docker, resource limits)
- [ ] Enable CSRF protection (Next.js default)
- [ ] Set secure cookie flags (httpOnly, sameSite)
- [ ] Implement CORS (restrict API access to app domain)

---

## Conclusion

This architecture document provides a comprehensive technical blueprint for building the VibeEngineer platform. The design prioritizes:

1. **Rapid MVP delivery:** Leverage BaaS (Supabase, Stripe, Cloudflare) to avoid building infrastructure
2. **Scalability:** Start simple, scale incrementally (free tier → pro → enterprise)
3. **Security:** Multi-layered protection (auth, DRM, sandboxing, rate limiting)
4. **Developer experience:** Modern stack (Next.js, TypeScript, React Query) for fast iteration
5. **User experience:** Fast load times (<2s), instant code execution (<500ms), smooth video playback