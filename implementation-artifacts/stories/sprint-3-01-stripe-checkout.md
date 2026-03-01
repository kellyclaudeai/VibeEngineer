# Story 3-01: Stripe Checkout Integration

**Sprint:** 3  
**Story Points:** 8  
**Priority:** P0  
**Assignee:** Amelia (Dev)  
**Dependencies:** Sprint 2 complete (user authentication, lesson page functional)  
**Status:** Ready  

---

## User Story

As a **VibeEngineer learner**,  
I want to **subscribe to VibeEngineer via Stripe Checkout**,  
So that **I can unlock all premium lessons and support the platform**.

---

## Acceptance Criteria

### Functional Requirements

- [ ] **Stripe API keys configured** — Test mode keys stored in `.env.local` and Vercel environment variables
- [ ] **Checkout session API route** — `POST /api/checkout/session` creates Stripe Checkout session
- [ ] **"Subscribe" button functional** — User clicks button → Redirects to Stripe hosted checkout page
- [ ] **Success redirect** — After payment, user redirects to `/checkout/success` page
- [ ] **Cancel redirect** — If user cancels, redirects to `/checkout/cancel` page
- [ ] **Pending subscription stored** — When session is created, store `stripe_customer_id` and `stripe_subscription_id` in `subscriptions` table
- [ ] **Subscription metadata includes user ID** — Stripe session includes `metadata: { userId }` for webhook reconciliation
- [ ] **Price displayed correctly** — Checkout shows "$50/month" pricing (matches pricing page)

### Non-Functional Requirements

- [ ] **Security:** API route requires authentication (user must be logged in)
- [ ] **Security:** Stripe API keys stored in server-side env vars (not exposed to client)
- [ ] **Performance:** Session creation completes <2 seconds
- [ ] **Error handling:** If session creation fails, show user-friendly error toast
- [ ] **Accessibility:** "Subscribe" button has `aria-label="Subscribe to VibeEngineer Premium"`
- [ ] **Responsive:** Checkout button works on mobile (768px+) and desktop

### Definition of Done

- [ ] Code written and tested locally (test card: `4242 4242 4242 4242`)
- [ ] Unit tests added for `POST /api/checkout/session` route
- [ ] Stripe test mode account created and configured
- [ ] Environment variables documented in `.env.example`
- [ ] Success and cancel pages styled (use design system)
- [ ] Manual QA completed (complete payment, verify redirect)
- [ ] Merged to main and deployed to staging

---

## Technical Details

### Implementation Approach

**1. Install Stripe SDK:**
```bash
npm install stripe @stripe/stripe-js
npm install -D @types/stripe
```

**2. Configure Stripe API Keys:**
```bash
# .env.local
STRIPE_SECRET_KEY=sk_test_xxxxxxxxxxxxx
STRIPE_PUBLISHABLE_KEY=pk_test_xxxxxxxxxxxxx
STRIPE_PRICE_ID=price_xxxxxxxxxxxxx  # Monthly subscription price ID from Stripe Dashboard
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxxxxxxxxxxxx
```

**3. Create Stripe Checkout Session API Route:**
```typescript
// app/api/checkout/session/route.ts
import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createServerClient } from '@/lib/supabase/server';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-11-20.acacia',
});

export async function POST(req: NextRequest) {
  try {
    // 1. Authenticate user
    const supabase = createServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    // 2. Check if user already has active subscription
    const { data: existingSubscription } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .single();
    
    if (existingSubscription) {
      return NextResponse.json(
        { error: 'You already have an active subscription' },
        { status: 400 }
      );
    }
    
    // 3. Get or create Stripe customer
    let stripeCustomerId: string;
    
    const { data: profile } = await supabase
      .from('profiles')
      .select('stripe_customer_id')
      .eq('id', user.id)
      .single();
    
    if (profile?.stripe_customer_id) {
      stripeCustomerId = profile.stripe_customer_id;
    } else {
      // Create new Stripe customer
      const customer = await stripe.customers.create({
        email: user.email!,
        metadata: {
          userId: user.id,
        },
      });
      
      stripeCustomerId = customer.id;
      
      // Store customer ID in profiles table
      await supabase
        .from('profiles')
        .update({ stripe_customer_id: stripeCustomerId })
        .eq('id', user.id);
    }
    
    // 4. Create Stripe Checkout session
    const session = await stripe.checkout.sessions.create({
      customer: stripeCustomerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price: process.env.STRIPE_PRICE_ID!, // Monthly subscription price
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/cancel`,
      metadata: {
        userId: user.id,
      },
      subscription_data: {
        metadata: {
          userId: user.id,
        },
      },
    });
    
    // 5. Store pending subscription in database (will be updated by webhook)
    await supabase.from('subscriptions').insert({
      user_id: user.id,
      stripe_customer_id: stripeCustomerId,
      stripe_subscription_id: null, // Will be set by webhook
      status: 'pending',
      price_id: process.env.STRIPE_PRICE_ID!,
      created_at: new Date().toISOString(),
    });
    
    // 6. Return session URL
    return NextResponse.json({ 
      sessionId: session.id,
      url: session.url 
    });
    
  } catch (error: any) {
    console.error('Stripe session creation error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create checkout session' },
      { status: 500 }
    );
  }
}
```

**4. Create "Subscribe" Button Component:**
```typescript
// app/components/SubscribeButton.tsx
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';

export function SubscribeButton() {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  
  const handleSubscribe = async () => {
    setIsLoading(true);
    
    try {
      const response = await fetch('/api/checkout/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to create checkout session');
      }
      
      // Redirect to Stripe Checkout
      window.location.href = data.url;
      
    } catch (error: any) {
      console.error('Checkout error:', error);
      toast({
        title: 'Payment Error',
        description: error.message || 'Failed to start checkout. Please try again.',
        variant: 'destructive',
      });
      setIsLoading(false);
    }
  };
  
  return (
    <Button 
      onClick={handleSubscribe} 
      disabled={isLoading}
      size="lg"
      className="w-full"
      aria-label="Subscribe to VibeEngineer Premium"
    >
      {isLoading ? 'Loading...' : 'Subscribe Now - $50/month'}
    </Button>
  );
}
```

**5. Create Success Page:**
```typescript
// app/checkout/success/page.tsx
import { Suspense } from 'react';
import { createServerClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export default async function CheckoutSuccessPage() {
  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    redirect('/login');
  }
  
  return (
    <div className="container max-w-2xl mx-auto py-16 text-center">
      <div className="space-y-6">
        <div className="text-6xl">🎉</div>
        <h1 className="text-4xl font-bold">Welcome to VibeEngineer Premium!</h1>
        <p className="text-xl text-muted-foreground">
          Your payment was successful. You now have access to all premium lessons.
        </p>
        <p className="text-sm text-muted-foreground">
          Your subscription will be activated within the next minute. If you don't see premium access immediately, please refresh the page.
        </p>
        <div className="flex gap-4 justify-center mt-8">
          <Button asChild size="lg">
            <a href="/dashboard">Go to Dashboard</a>
          </Button>
          <Button asChild variant="outline" size="lg">
            <a href="/curriculum">Browse Lessons</a>
          </Button>
        </div>
      </div>
    </div>
  );
}
```

**6. Create Cancel Page:**
```typescript
// app/checkout/cancel/page.tsx
import { Button } from '@/components/ui/button';

export default function CheckoutCancelPage() {
  return (
    <div className="container max-w-2xl mx-auto py-16 text-center">
      <div className="space-y-6">
        <div className="text-6xl">😔</div>
        <h1 className="text-4xl font-bold">Checkout Canceled</h1>
        <p className="text-xl text-muted-foreground">
          Your payment was canceled. No charges were made.
        </p>
        <p className="text-sm text-muted-foreground">
          You can still access the free lesson. Subscribe anytime to unlock all premium content.
        </p>
        <div className="flex gap-4 justify-center mt-8">
          <Button asChild size="lg">
            <a href="/dashboard">Go to Dashboard</a>
          </Button>
          <Button asChild variant="outline" size="lg">
            <a href="/pricing">View Pricing</a>
          </Button>
        </div>
      </div>
    </div>
  );
}
```

---

### Database Schema Updates

**Add column to `profiles` table:**
```sql
ALTER TABLE profiles
ADD COLUMN stripe_customer_id TEXT UNIQUE;

CREATE INDEX idx_profiles_stripe_customer_id ON profiles(stripe_customer_id);
```

**Create `subscriptions` table (if not exists):**
```sql
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  stripe_customer_id TEXT NOT NULL,
  stripe_subscription_id TEXT UNIQUE,
  status TEXT NOT NULL CHECK (status IN ('pending', 'active', 'past_due', 'canceled', 'incomplete')),
  price_id TEXT NOT NULL,
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  cancel_at TIMESTAMPTZ,
  canceled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX idx_subscriptions_stripe_subscription_id ON subscriptions(stripe_subscription_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);

-- RLS Policies
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

-- Users can view their own subscriptions
CREATE POLICY "Users can view own subscription"
  ON subscriptions FOR SELECT
  USING (auth.uid() = user_id);

-- Only authenticated users can insert (via API route)
CREATE POLICY "Authenticated users can insert subscription"
  ON subscriptions FOR INSERT
  WITH CHECK (auth.uid() = user_id);
```

---

### Environment Variables

**Add to `.env.local` and Vercel:**
```bash
# Stripe API Keys (Test Mode)
STRIPE_SECRET_KEY=sk_test_xxxxxxxxxxxxx
STRIPE_PUBLISHABLE_KEY=pk_test_xxxxxxxxxxxxx
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxxxxxxxxxxxx

# Stripe Price ID (create in Stripe Dashboard)
STRIPE_PRICE_ID=price_xxxxxxxxxxxxx  # $50/month recurring

# App URL (for redirect URLs)
NEXT_PUBLIC_APP_URL=http://localhost:3000  # Change to vibeengineer.com in production
```

**Document in `.env.example`:**
```bash
# Stripe (create account at stripe.com/register)
STRIPE_SECRET_KEY=sk_test_your_key_here
STRIPE_PUBLISHABLE_KEY=pk_test_your_key_here
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_key_here
STRIPE_PRICE_ID=price_your_price_id_here
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

### Stripe Dashboard Setup

**1. Create Stripe Account:**
- Sign up at https://stripe.com (use test mode for development)

**2. Create Product:**
- Dashboard → Products → "+ Add product"
- Name: "VibeEngineer Premium"
- Description: "Unlimited access to all coding lessons"
- Pricing: $50/month (recurring)
- Copy Price ID → Paste into `STRIPE_PRICE_ID`

**3. Get API Keys:**
- Dashboard → Developers → API keys
- Copy "Publishable key" and "Secret key" (test mode)
- Paste into `.env.local`

**4. Configure Redirect URLs (for production):**
- Dashboard → Settings → Checkout settings
- Success URL: `https://vibeengineer.com/checkout/success`
- Cancel URL: `https://vibeengineer.com/checkout/cancel`

---

### Testing Strategy

**Unit Tests:**
```typescript
// __tests__/api/checkout/session.test.ts
import { POST } from '@/app/api/checkout/session/route';
import { createMocks } from 'node-mocks-http';

describe('POST /api/checkout/session', () => {
  it('returns 401 if user not authenticated', async () => {
    const { req } = createMocks({ method: 'POST' });
    const response = await POST(req as any);
    
    expect(response.status).toBe(401);
  });
  
  it('creates Stripe Checkout session for authenticated user', async () => {
    // Mock Supabase auth
    jest.spyOn(supabase.auth, 'getUser').mockResolvedValue({
      data: { user: { id: 'user-123', email: 'test@example.com' } },
      error: null,
    });
    
    const { req } = createMocks({ method: 'POST' });
    const response = await POST(req as any);
    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.sessionId).toBeDefined();
    expect(data.url).toContain('checkout.stripe.com');
  });
  
  it('returns 400 if user already has active subscription', async () => {
    // Mock existing subscription
    jest.spyOn(supabase.from('subscriptions'), 'select').mockResolvedValue({
      data: { status: 'active' },
      error: null,
    });
    
    const { req } = createMocks({ method: 'POST' });
    const response = await POST(req as any);
    
    expect(response.status).toBe(400);
  });
});
```

**Manual Testing:**
1. Click "Subscribe" button → Redirects to Stripe Checkout
2. Enter test card: `4242 4242 4242 4242`, expiry: `12/34`, CVC: `123`
3. Complete payment → Redirects to `/checkout/success`
4. Verify `subscriptions` table has `status: 'pending'` (will be updated by webhook in Story 3-02)

**Stripe CLI Testing:**
```bash
# Install Stripe CLI
brew install stripe/stripe-cli/stripe

# Login
stripe login

# Test session creation
stripe checkout sessions create \
  --payment-method-types card \
  --line-items '[{"price": "price_xxxxxxxxxxxxx", "quantity": 1}]' \
  --mode subscription \
  --success-url "http://localhost:3000/checkout/success" \
  --cancel-url "http://localhost:3000/checkout/cancel"
```

---

## UX Reference

**Mockup:** See `/planning-artifacts/mockups/checkout-flow.png`  
**Prototype:** N/A (uses Stripe hosted checkout page)  
**Design specs:**
- Success page: Green accent color, celebration emoji, clear CTAs
- Cancel page: Neutral tone, no guilt-tripping, offer dashboard link

**User Flow:**
1. User clicks "Subscribe" button (pricing page or paywall modal)
2. Redirects to Stripe Checkout (hosted by Stripe, branded with VibeEngineer logo)
3. User enters payment details (card, billing address)
4. Stripe processes payment → Redirects to success page
5. Webhook (Story 3-02) updates subscription status → User gains premium access

---

## Risks & Mitigation

**Risk 1:** Stripe API key leakage (exposed in client-side code)  
**Mitigation:** Only use `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` in client. Never expose secret key.

**Risk 2:** Session creation fails due to invalid price ID  
**Mitigation:** Verify price ID exists in Stripe Dashboard, test with Stripe CLI before deploying.

**Risk 3:** User abandons checkout (conversion loss)  
**Mitigation:** Keep checkout simple (1-click subscribe), show trust signals (SSL badge, testimonials on pricing page).

**Risk 4:** Stripe account suspended (unusual activity detection)  
**Mitigation:** Use test mode for development, verify Stripe account before production launch.

---

## Dependencies

**Blocked by:**
- Sprint 2 complete (user authentication, profiles table)

**Blocks:**
- Story 3-02 (Stripe Webhooks) — Cannot handle subscription events until Checkout exists
- Story 3-03 (Paywall Gate) — Cannot gate lessons until subscription status is tracked

---

## Notes

- **Estimated time:** 8 hours (3h API route, 2h success/cancel pages, 2h testing, 1h documentation)
- **Stripe test cards:** 
  - Success: `4242 4242 4242 4242`
  - Declined: `4000 0000 0000 0002`
  - 3D Secure: `4000 0025 0000 3155`
- **Production considerations:**
  - Switch to live mode API keys in Week 8
  - Update `NEXT_PUBLIC_APP_URL` to `https://vibeengineer.com`
  - Enable Stripe email receipts
- **Next action:** Once Story 3-01 is complete, proceed to Story 3-02 (Stripe Webhooks)

---

**Reference Documentation:**
- Stripe Checkout API: https://stripe.com/docs/api/checkout/sessions
- Next.js API Routes: https://nextjs.org/docs/app/building-your-application/routing/route-handlers
- Supabase Auth Helpers: https://supabase.com/docs/guides/auth/server-side/nextjs
