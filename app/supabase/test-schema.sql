-- ============================================================================
-- Database Schema Verification Tests
-- Run this after applying the migration to verify everything works
-- ============================================================================

-- ============================================================================
-- 1. VERIFY ALL TABLES EXIST
-- ============================================================================

SELECT 'Checking tables...' AS test_section;

SELECT 
  table_name,
  CASE 
    WHEN table_name IN (
      'users', 'tracks', 'modules', 'lessons', 'user_progress',
      'bookmarks', 'notes', 'activity_log', 'user_streaks',
      'achievements', 'user_achievements', 'lesson_drafts',
      'curriculum_versions', 'discussion_threads', 'discussion_replies',
      'discussion_votes'
    ) THEN '✅ EXISTS'
    ELSE '❌ UNEXPECTED'
  END AS status
FROM information_schema.tables 
WHERE table_schema = 'public'
  AND table_type = 'BASE TABLE'
ORDER BY table_name;

-- ============================================================================
-- 2. VERIFY INDEXES EXIST
-- ============================================================================

SELECT 'Checking indexes...' AS test_section;

SELECT 
  schemaname,
  tablename,
  indexname,
  indexdef
FROM pg_indexes
WHERE schemaname = 'public'
ORDER BY tablename, indexname;

-- ============================================================================
-- 3. VERIFY FOREIGN KEYS
-- ============================================================================

SELECT 'Checking foreign key constraints...' AS test_section;

SELECT
  tc.table_name,
  kcu.column_name,
  ccu.table_name AS foreign_table_name,
  ccu.column_name AS foreign_column_name,
  tc.constraint_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name
  AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
  ON ccu.constraint_name = tc.constraint_name
  AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY'
  AND tc.table_schema = 'public'
ORDER BY tc.table_name, kcu.column_name;

-- ============================================================================
-- 4. VERIFY RLS POLICIES
-- ============================================================================

SELECT 'Checking RLS policies...' AS test_section;

SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- ============================================================================
-- 5. VERIFY TRIGGERS
-- ============================================================================

SELECT 'Checking triggers...' AS test_section;

SELECT 
  trigger_name,
  event_manipulation,
  event_object_table,
  action_statement
FROM information_schema.triggers
WHERE trigger_schema = 'public'
ORDER BY event_object_table, trigger_name;

-- ============================================================================
-- 6. VERIFY FUNCTIONS
-- ============================================================================

SELECT 'Checking functions...' AS test_section;

SELECT 
  routines.routine_name,
  routines.routine_type,
  parameters.data_type
FROM information_schema.routines
LEFT JOIN information_schema.parameters
  ON routines.specific_name = parameters.specific_name
WHERE routines.specific_schema = 'public'
  AND routines.routine_type = 'FUNCTION'
ORDER BY routines.routine_name;

-- ============================================================================
-- 7. VERIFY MATERIALIZED VIEWS
-- ============================================================================

SELECT 'Checking materialized views...' AS test_section;

SELECT 
  schemaname,
  matviewname,
  hasindexes,
  ispopulated
FROM pg_matviews
WHERE schemaname = 'public'
ORDER BY matviewname;

-- ============================================================================
-- 8. VERIFY SEED DATA
-- ============================================================================

SELECT 'Checking seed data...' AS test_section;

-- Check tracks
SELECT 'Tracks:' AS entity, COUNT(*) AS count FROM public.tracks;
SELECT * FROM public.tracks ORDER BY sequence;

-- Check modules
SELECT 'Modules:' AS entity, COUNT(*) AS count FROM public.modules;
SELECT track_id, title, sequence FROM public.modules ORDER BY track_id, sequence;

-- Check achievements
SELECT 'Achievements:' AS entity, COUNT(*) AS count FROM public.achievements;
SELECT slug, title FROM public.achievements ORDER BY created_at;

-- Check lessons (if any from seed.sql)
SELECT 'Lessons:' AS entity, COUNT(*) AS count FROM public.lessons;
SELECT track_id, title, is_free, is_published FROM public.lessons ORDER BY track_id, sequence;

-- ============================================================================
-- 9. TEST BASIC QUERIES
-- ============================================================================

SELECT 'Testing basic queries...' AS test_section;

-- Test: Get all published lessons for a track
SELECT 
  l.slug,
  l.title,
  m.title AS module_title,
  l.is_free
FROM lessons l
JOIN modules m ON l.module_id = m.id
WHERE l.track_id = 'full-stack'
  AND l.is_published = true
ORDER BY l.sequence
LIMIT 5;

-- Test: Simulate user progress insert (will fail without auth context, but tests schema)
-- INSERT INTO user_progress (user_id, lesson_id, status) 
-- VALUES (gen_random_uuid(), (SELECT id FROM lessons LIMIT 1), 'in_progress');

-- ============================================================================
-- 10. VERIFY CONSTRAINTS
-- ============================================================================

SELECT 'Checking table constraints...' AS test_section;

SELECT
  tc.table_name,
  tc.constraint_name,
  tc.constraint_type,
  cc.check_clause
FROM information_schema.table_constraints AS tc
LEFT JOIN information_schema.check_constraints AS cc
  ON tc.constraint_name = cc.constraint_name
WHERE tc.table_schema = 'public'
  AND tc.constraint_type IN ('CHECK', 'UNIQUE', 'PRIMARY KEY')
ORDER BY tc.table_name, tc.constraint_type;

-- ============================================================================
-- 11. TEST TRIGGER FUNCTIONALITY
-- ============================================================================

SELECT 'Testing triggers...' AS test_section;

-- Create a test track to verify updated_at trigger
INSERT INTO tracks (id, slug, title, description, sequence, is_published)
VALUES ('test-track', 'test-track', 'Test Track', 'Test', 999, false)
ON CONFLICT (id) DO NOTHING;

-- Update it and check that updated_at changed
UPDATE tracks SET title = 'Test Track Updated' WHERE id = 'test-track';

-- Verify updated_at was modified
SELECT id, title, created_at, updated_at FROM tracks WHERE id = 'test-track';

-- Clean up
DELETE FROM tracks WHERE id = 'test-track';

-- ============================================================================
-- 12. VERIFY MATERIALIZED VIEW DATA
-- ============================================================================

SELECT 'Checking materialized view data...' AS test_section;

-- User progress summary should exist (even if empty)
SELECT COUNT(*) AS row_count FROM user_progress_summary;
SELECT * FROM user_progress_summary LIMIT 5;

-- Lesson analytics should exist
SELECT COUNT(*) AS row_count FROM lesson_analytics;
SELECT * FROM lesson_analytics ORDER BY total_views DESC LIMIT 5;

-- ============================================================================
-- END OF VERIFICATION
-- ============================================================================

SELECT '✅ Schema verification complete!' AS result;
