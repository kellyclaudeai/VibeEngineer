-- ============================================================================
-- VibeEngineer Initial Database Schema
-- Created: 2026-02-28
-- Description: Complete database schema for VibeEngineer MVP
-- ============================================================================

-- ============================================================================
-- USERS & AUTHENTICATION
-- ============================================================================

-- Supabase Auth manages auth.users table automatically
-- We extend it with our custom users table

CREATE TABLE IF NOT EXISTS public.users (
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
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_username ON public.users(username);
CREATE INDEX IF NOT EXISTS idx_users_stripe_customer_id ON public.users(stripe_customer_id);
CREATE INDEX IF NOT EXISTS idx_users_role ON public.users(role);
CREATE INDEX IF NOT EXISTS idx_users_subscription_status ON public.users(subscription_status);

-- ============================================================================
-- CURRICULUM STRUCTURE
-- ============================================================================

-- Tracks (Full-Stack, iOS)
CREATE TABLE IF NOT EXISTS public.tracks (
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
CREATE TABLE IF NOT EXISTS public.modules (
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

CREATE INDEX IF NOT EXISTS idx_modules_track_id ON public.modules(track_id);
CREATE INDEX IF NOT EXISTS idx_modules_sequence ON public.modules(track_id, sequence);

-- Lessons (40 per Full-Stack, 35 per iOS)
CREATE TABLE IF NOT EXISTS public.lessons (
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

CREATE INDEX IF NOT EXISTS idx_lessons_module_id ON public.lessons(module_id);
CREATE INDEX IF NOT EXISTS idx_lessons_track_id ON public.lessons(track_id);
CREATE INDEX IF NOT EXISTS idx_lessons_slug ON public.lessons(slug);
CREATE INDEX IF NOT EXISTS idx_lessons_is_published ON public.lessons(is_published);
CREATE INDEX IF NOT EXISTS idx_lessons_is_free ON public.lessons(is_free);
CREATE INDEX IF NOT EXISTS idx_lessons_sequence ON public.lessons(module_id, sequence);
CREATE INDEX IF NOT EXISTS idx_lessons_tags ON public.lessons USING GIN(tags);

-- ============================================================================
-- USER PROGRESS
-- ============================================================================

-- User progress per lesson
CREATE TABLE IF NOT EXISTS public.user_progress (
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

CREATE INDEX IF NOT EXISTS idx_user_progress_user_id ON public.user_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_lesson_id ON public.user_progress(lesson_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_status ON public.user_progress(user_id, status);
CREATE INDEX IF NOT EXISTS idx_user_progress_last_viewed ON public.user_progress(user_id, last_viewed_at DESC);

-- Bookmarks
CREATE TABLE IF NOT EXISTS public.bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  lesson_id UUID NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(user_id, lesson_id)
);

CREATE INDEX IF NOT EXISTS idx_bookmarks_user_id ON public.bookmarks(user_id);
CREATE INDEX IF NOT EXISTS idx_bookmarks_lesson_id ON public.bookmarks(lesson_id);

-- Notes (personal notes per lesson)
CREATE TABLE IF NOT EXISTS public.notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  lesson_id UUID NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(user_id, lesson_id)
);

CREATE INDEX IF NOT EXISTS idx_notes_user_id ON public.notes(user_id);
CREATE INDEX IF NOT EXISTS idx_notes_lesson_id ON public.notes(lesson_id);
CREATE INDEX IF NOT EXISTS idx_notes_content_search ON public.notes USING GIN(to_tsvector('english', content));

-- ============================================================================
-- ACTIVITY & ANALYTICS
-- ============================================================================

-- Activity log (for streak calculations, analytics)
CREATE TABLE IF NOT EXISTS public.activity_log (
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

CREATE INDEX IF NOT EXISTS idx_activity_log_user_id ON public.activity_log(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_log_event_type ON public.activity_log(event_type);
CREATE INDEX IF NOT EXISTS idx_activity_log_lesson_id ON public.activity_log(lesson_id);
CREATE INDEX IF NOT EXISTS idx_activity_log_created_at ON public.activity_log(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_log_user_date ON public.activity_log(user_id, created_at DESC);

-- User streaks (denormalized for performance)
CREATE TABLE IF NOT EXISTS public.user_streaks (
  user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  current_streak INT DEFAULT 0,
  longest_streak INT DEFAULT 0,
  last_activity_date DATE,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Achievements/badges
CREATE TABLE IF NOT EXISTS public.achievements (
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

CREATE TABLE IF NOT EXISTS public.user_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  achievement_id UUID NOT NULL REFERENCES public.achievements(id) ON DELETE CASCADE,
  earned_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(user_id, achievement_id)
);

CREATE INDEX IF NOT EXISTS idx_user_achievements_user_id ON public.user_achievements(user_id);

-- ============================================================================
-- ADMIN & CMS
-- ============================================================================

-- Lesson drafts (before publishing)
CREATE TABLE IF NOT EXISTS public.lesson_drafts (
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

CREATE INDEX IF NOT EXISTS idx_lesson_drafts_lesson_id ON public.lesson_drafts(lesson_id);
CREATE INDEX IF NOT EXISTS idx_lesson_drafts_author_id ON public.lesson_drafts(author_id);

-- Curriculum versions (track major curriculum changes)
CREATE TABLE IF NOT EXISTS public.curriculum_versions (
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
CREATE TABLE IF NOT EXISTS public.discussion_threads (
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

CREATE INDEX IF NOT EXISTS idx_discussion_threads_lesson_id ON public.discussion_threads(lesson_id);
CREATE INDEX IF NOT EXISTS idx_discussion_threads_author_id ON public.discussion_threads(author_id);
CREATE INDEX IF NOT EXISTS idx_discussion_threads_created_at ON public.discussion_threads(created_at DESC);

-- Discussion replies
CREATE TABLE IF NOT EXISTS public.discussion_replies (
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

CREATE INDEX IF NOT EXISTS idx_discussion_replies_thread_id ON public.discussion_replies(thread_id);
CREATE INDEX IF NOT EXISTS idx_discussion_replies_author_id ON public.discussion_replies(author_id);
CREATE INDEX IF NOT EXISTS idx_discussion_replies_parent_reply_id ON public.discussion_replies(parent_reply_id);

-- Vote tracking (prevent duplicate votes)
CREATE TABLE IF NOT EXISTS public.discussion_votes (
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

CREATE INDEX IF NOT EXISTS idx_discussion_votes_user_id ON public.discussion_votes(user_id);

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
DROP TRIGGER IF EXISTS update_users_updated_at ON public.users;
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_tracks_updated_at ON public.tracks;
CREATE TRIGGER update_tracks_updated_at BEFORE UPDATE ON public.tracks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_modules_updated_at ON public.modules;
CREATE TRIGGER update_modules_updated_at BEFORE UPDATE ON public.modules
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_lessons_updated_at ON public.lessons;
CREATE TRIGGER update_lessons_updated_at BEFORE UPDATE ON public.lessons
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_user_progress_updated_at ON public.user_progress;
CREATE TRIGGER update_user_progress_updated_at BEFORE UPDATE ON public.user_progress
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_notes_updated_at ON public.notes;
CREATE TRIGGER update_notes_updated_at BEFORE UPDATE ON public.notes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_discussion_threads_updated_at ON public.discussion_threads;
CREATE TRIGGER update_discussion_threads_updated_at BEFORE UPDATE ON public.discussion_threads
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_discussion_replies_updated_at ON public.discussion_replies;
CREATE TRIGGER update_discussion_replies_updated_at BEFORE UPDATE ON public.discussion_replies
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Calculate lesson completion
CREATE OR REPLACE FUNCTION calculate_lesson_completion()
RETURNS TRIGGER AS $$
BEGIN
  -- Mark as completed if:
  -- - Video watched 90%+ AND
  -- - All exercises completed with 80%+ score
  IF NEW.video_progress_percent >= 90 AND 
     NEW.total_exercises > 0 AND
     NEW.exercises_completed = NEW.total_exercises AND 
     NEW.exercise_score_percent >= 80 AND
     NEW.status != 'completed'
  THEN
    NEW.status = 'completed';
    NEW.completed_at = NOW();
  -- Mark as in_progress if any activity
  ELSIF NEW.status = 'not_started' AND 
        (NEW.video_progress_percent > 0 OR NEW.exercises_completed > 0)
  THEN
    NEW.status = 'in_progress';
    IF NEW.first_started_at IS NULL THEN
      NEW.first_started_at = NOW();
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_lesson_completion ON public.user_progress;
CREATE TRIGGER update_lesson_completion BEFORE UPDATE ON public.user_progress
  FOR EACH ROW EXECUTE FUNCTION calculate_lesson_completion();

-- ============================================================================
-- MATERIALIZED VIEWS (for analytics performance)
-- ============================================================================

-- User progress summary (cached for dashboard)
DROP MATERIALIZED VIEW IF EXISTS user_progress_summary CASCADE;
CREATE MATERIALIZED VIEW user_progress_summary AS
SELECT 
  u.id AS user_id,
  u.email,
  u.role,
  u.subscription_status,
  COUNT(DISTINCT up.lesson_id) FILTER (WHERE up.status = 'completed') AS total_lessons_completed,
  COUNT(DISTINCT up.lesson_id) FILTER (WHERE up.status = 'in_progress') AS total_lessons_in_progress,
  COALESCE(SUM(up.time_spent_minutes), 0) AS total_time_spent_minutes,
  MAX(up.last_viewed_at) AS last_activity_at
FROM public.users u
LEFT JOIN public.user_progress up ON u.id = up.user_id
GROUP BY u.id, u.email, u.role, u.subscription_status;

-- Refresh index
CREATE UNIQUE INDEX IF NOT EXISTS idx_user_progress_summary_user_id ON user_progress_summary (user_id);

-- Lesson analytics (for admin dashboard)
DROP MATERIALIZED VIEW IF EXISTS lesson_analytics CASCADE;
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
WHERE l.is_published = true
GROUP BY l.id, l.title, l.track_id, l.module_id;

CREATE UNIQUE INDEX IF NOT EXISTS idx_lesson_analytics_lesson_id ON lesson_analytics (lesson_id);

-- ============================================================================
-- SEED DATA (Initial tracks and modules)
-- ============================================================================

-- Insert tracks
INSERT INTO public.tracks (id, slug, title, description, sequence, is_published) VALUES
('full-stack', 'full-stack', 'Full-Stack Development', 'Master modern web development from fundamentals to system design', 1, true),
('ios', 'ios', 'iOS Development', 'Build professional iOS apps with Swift and SwiftUI', 2, true)
ON CONFLICT (id) DO NOTHING;

-- Insert modules for Full-Stack track
INSERT INTO public.modules (track_id, slug, title, description, sequence, is_published) VALUES
('full-stack', 'foundations', 'Foundations', 'Computer science fundamentals, data structures, algorithms', 1, true),
('full-stack', 'web-engineering', 'Web Engineering', 'Modern web architecture, React, Next.js, state management', 2, true),
('full-stack', 'backend-systems', 'Backend & Systems', 'Databases, APIs, authentication, scalability', 3, true),
('full-stack', 'system-design', 'System Design', 'Distributed systems, architecture patterns, scalability', 4, true)
ON CONFLICT (track_id, slug) DO NOTHING;

-- Insert modules for iOS track
INSERT INTO public.modules (track_id, slug, title, description, sequence, is_published) VALUES
('ios', 'swift-foundations', 'Swift & iOS Foundations', 'Swift language, iOS SDK, UIKit basics', 1, true),
('ios', 'swiftui-modern-ios', 'SwiftUI & Modern iOS', 'SwiftUI, declarative UI, state management', 2, true),
('ios', 'ios-architecture', 'iOS Architecture', 'MVVM, Combine, advanced patterns', 3, true),
('ios', 'professional-ios', 'Professional iOS Development', 'Testing, performance, App Store deployment', 4, true)
ON CONFLICT (track_id, slug) DO NOTHING;

-- Insert achievements
INSERT INTO public.achievements (slug, title, description, criteria_type, criteria_value) VALUES
('first-steps', 'First Steps', 'Complete your first lesson', 'lesson_count', '{"count": 1}'),
('week-warrior', 'Week Warrior', 'Maintain a 7-day learning streak', 'streak', '{"days": 7}'),
('module-master', 'Module Master', 'Complete any module', 'module_complete', '{"any": true}'),
('full-stack-engineer', 'Full-Stack Engineer', 'Complete the Full-Stack track', 'track_complete', '{"track_id": "full-stack"}'),
('ios-engineer', 'iOS Engineer', 'Complete the iOS track', 'track_complete', '{"track_id": "ios"}'),
('polyglot', 'Polyglot Engineer', 'Complete both tracks', 'tracks_complete', '{"count": 2}')
ON CONFLICT (slug) DO NOTHING;

-- ============================================================================
-- COMMENTS AND DOCUMENTATION
-- ============================================================================

COMMENT ON TABLE public.users IS 'User profiles extending Supabase auth.users';
COMMENT ON TABLE public.tracks IS 'Learning tracks (Full-Stack, iOS)';
COMMENT ON TABLE public.modules IS 'Modules within tracks (4 per track)';
COMMENT ON TABLE public.lessons IS 'Individual lessons with video, code, and exercises';
COMMENT ON TABLE public.user_progress IS 'User progress tracking per lesson';
COMMENT ON TABLE public.bookmarks IS 'User bookmarks for lessons';
COMMENT ON TABLE public.notes IS 'User notes per lesson';
COMMENT ON TABLE public.activity_log IS 'Activity log for analytics and streaks';
COMMENT ON TABLE public.user_streaks IS 'User learning streaks (denormalized)';
COMMENT ON TABLE public.achievements IS 'Achievement definitions';
COMMENT ON TABLE public.user_achievements IS 'User-earned achievements';
COMMENT ON TABLE public.lesson_drafts IS 'Draft lessons before publishing';
COMMENT ON TABLE public.curriculum_versions IS 'Curriculum version history';
COMMENT ON TABLE public.discussion_threads IS 'Discussion threads per lesson (Post-MVP)';
COMMENT ON TABLE public.discussion_replies IS 'Replies to discussion threads';
COMMENT ON TABLE public.discussion_votes IS 'Upvote/downvote tracking';

COMMENT ON MATERIALIZED VIEW user_progress_summary IS 'Cached user progress summary for dashboard performance';
COMMENT ON MATERIALIZED VIEW lesson_analytics IS 'Cached lesson analytics for admin dashboard';

-- ============================================================================
-- END OF MIGRATION
-- ============================================================================
