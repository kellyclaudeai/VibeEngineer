-- ============================================================================
-- Pending Subscriptions Table
-- Created: 2026-02-28
-- Description: Track pending Stripe Checkout sessions before webhook confirmation
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.pending_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  stripe_session_id TEXT UNIQUE,
  plan_type TEXT CHECK (plan_type IN ('monthly', 'annual')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'expired')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_pending_subscriptions_user_id ON public.pending_subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_pending_subscriptions_stripe_session_id ON public.pending_subscriptions(stripe_session_id);
CREATE INDEX IF NOT EXISTS idx_pending_subscriptions_status ON public.pending_subscriptions(status);

-- RLS Policies
ALTER TABLE public.pending_subscriptions ENABLE ROW LEVEL SECURITY;

-- Users can view their own pending subscriptions
CREATE POLICY "Users can view own pending subscriptions" 
  ON public.pending_subscriptions FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert their own pending subscriptions
CREATE POLICY "Users can insert own pending subscriptions"
  ON public.pending_subscriptions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_pending_subscriptions_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_pending_subscriptions_updated_at_trigger
  BEFORE UPDATE ON public.pending_subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION update_pending_subscriptions_updated_at();
