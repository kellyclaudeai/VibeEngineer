-- ============================================================================
-- Migration: Mark First Lessons as Free (Paywall Story 3-03)
-- Created: 2026-02-28
-- Description: Ensure first lesson of each track is marked as free
-- ============================================================================

-- Mark the first lesson (sequence 1) of each module as free
-- This ensures users get 1 free lesson to try before hitting the paywall

UPDATE public.lessons
SET is_free = true
WHERE sequence = 1
  AND is_published = true;

-- Verify the update
SELECT 
  l.slug,
  l.title,
  l.is_free,
  l.sequence,
  m.title as module_title,
  t.slug as track_slug
FROM public.lessons l
JOIN public.modules m ON l.module_id = m.id
JOIN public.tracks t ON l.track_id = t.id
WHERE l.is_free = true
ORDER BY t.slug, m.sequence, l.sequence;

-- Add comment to table
COMMENT ON COLUMN public.lessons.is_free IS 'True if lesson is available without subscription (free tier). First lesson of each track should be free for trial access.';
