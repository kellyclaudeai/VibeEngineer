# Story 3-04: Customer Portal

**Sprint:** 3  
**Story Points:** 3  
**Priority:** P0  
**Assignee:** Amelia (Dev)  
**Dependencies:** sprint-3-01 complete (Stripe Checkout integration)  
**Status:** Ready  

---

## User Story

As a **VibeEngineer subscriber**,  
I want to **manage my subscription (update payment, cancel, view invoices)**,  
So that **I can control my billing without contacting support**.

---

## Acceptance Criteria

### Functional Requirements

- [ ] **"Manage Subscription" button visible** — Subscribed users see button in user profile page
- [ ] **Customer portal API route** — `POST /api/customer-portal/session` creates Stripe Customer Portal session
- [ ] **Redirect to Stripe portal** — Button click redirects to Stripe hosted portal
- [ ] **Return URL configured** — After portal actions, user returns to `/profile`
- [ ] **Portal features enabled:**
  - Update payment method (credit card)
  - Cancel subscription (immediate or at period end)
  - View payment history and invoices
  - Resume canceled subscription (if within grace period)
- [ ] **Non-subscribers hidden** — Button not visible to free users

### Non-Functional Requirements

- [ ] **Security:** Portal session requires authentication (logged-in users only)
- [ ] **Security:** Portal session scoped to user's Stripe customer ID
- [ ] **Performance:** Portal session creation <1 second
- [ ] **Error handling:** If session creation fails, show user-friendly error toast
- [ ] **Accessibility:** Button has `aria-label="Manage your subscription"`
- [ ] **Responsive:** Button displays correctly on mobile and desktop

### Definition of Done

- [ ] Code written and tested locally (create portal session, redirect to Stripe)
- [ ] Unit tests added for `POST /api/customer-portal/session`
- [ ] Portal configuration verified in Stripe Dashboard (features enabled, return URL set)
- [ ] Manual QA: Click button → Redirects to portal → Update payment → Returns to profile
- [ ] Manual QA: Cancel subscription → Verify status updates in database (via webhook)
- [ ] Merged to main and deployed to staging

---

## Technical Details

### Implementation Approach

**1. Create Customer Portal API Route:**
```typescript
// app/api/customer-portal/session/route.ts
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
    
    // 2. Get user's Stripe customer ID
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('stripe_customer_id')
      .eq('id', user.id)
      .single();
    
    if (profileError || !profile?.stripe_customer_id) {
      return NextResponse.json(
        { error: 'No subscription found. Please subscribe first.' },
        { status: 400 }
      );
    }
    
    // 3. Create Stripe Customer Portal session
    const portalSession = await stripe.billingPortal.sessions.create({
      customer: profile.stripe_customer_id,
      return_url: `${process.env.NEXT_PUBLIC_APP_URL}/profile`,
    });
    
    // 4. Return portal URL
    return NextResponse.json({ 
      url: portalSession.url 
    });
    
  } catch (error: any) {
    console.error('Customer portal session creation error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create portal session' },
      { status: 500 }
    );
  }
}
```

**2. Create "Manage Subscription" Button Component:**
```typescript
// app/components/ManageSubscriptionButton.tsx
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { CreditCard } from 'lucide-react';

export function ManageSubscriptionButton() {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  
  const handleManageSubscription = async () => {
    setIsLoading(true);
    
    try {
      const response = await fetch('/api/customer-portal/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to open customer portal');
      }
      
      // Redirect to Stripe Customer Portal
      window.location.href = data.url;
      
    } catch (error: any) {
      console.error('Customer portal error:', error);
      toast({
        title: 'Portal Error',
        description: error.message || 'Failed to open customer portal. Please try again.',
        variant: 'destructive',
      });
      setIsLoading(false);
    }
  };
  
  return (
    <Button 
      onClick={handleManageSubscription} 
      disabled={isLoading}
      variant="outline"
      className="w-full"
      aria-label="Manage your subscription"
    >
      <CreditCard className="w-4 h-4 mr-2" />
      {isLoading ? 'Loading...' : 'Manage Subscription'}
    </Button>
  );
}
```

**3. Update Profile Page:**
```typescript
// app/profile/page.tsx
import { createServerClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { ManageSubscriptionButton } from '@/components/ManageSubscriptionButton';
import { Badge } from '@/components/ui/badge';

export default async function ProfilePage() {
  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    redirect('/login');
  }
  
  // Get user subscription
  const { data: subscription } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', user.id)
    .single();
  
  const isSubscribed = subscription?.status === 'active';
  
  return (
    <div className="container max-w-2xl mx-auto py-12">
      <h1 className="text-3xl font-bold mb-8">Profile</h1>
      
      <div className="space-y-6">
        {/* User info */}
        <div className="bg-card rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Account Details</h2>
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Email</p>
            <p className="font-medium">{user.email}</p>
          </div>
        </div>
        
        {/* Subscription info */}
        <div className="bg-card rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Subscription</h2>
            {isSubscribed && (
              <Badge variant="success">Premium</Badge>
            )}
          </div>
          
          {isSubscribed ? (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Your subscription is active. You have access to all premium lessons.
              </p>
              
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Status</p>
                <p className="font-medium capitalize">{subscription.status}</p>
              </div>
              
              {subscription.current_period_end && (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Next billing date</p>
                  <p className="font-medium">
                    {new Date(subscription.current_period_end).toLocaleDateString()}
                  </p>
                </div>
              )}
              
              {subscription.cancel_at && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <p className="text-sm text-yellow-800">
                    Your subscription will be canceled on{' '}
                    {new Date(subscription.cancel_at).toLocaleDateString()}
                  </p>
                </div>
              )}
              
              <ManageSubscriptionButton />
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                You are currently on the free plan. Subscribe to unlock all lessons.
              </p>
              <Button asChild className="w-full">
                <a href="/pricing">View Pricing</a>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
```

---

### Stripe Dashboard Configuration

**1. Configure Customer Portal (Stripe Dashboard):**
- Dashboard → Settings → Customer portal
- Enable features:
  - ✅ Update payment methods
  - ✅ Cancel subscriptions
  - ✅ View invoice history
  - ✅ Download invoices
- Cancellation settings:
  - Allow customers to choose: Immediate or at period end
  - Cancellation reasons: Optional (for feedback)
- Branding:
  - Logo: Upload VibeEngineer logo
  - Colors: Use brand colors (purple theme)

**2. Set Return URL:**
- Return URL: `https://vibeengineer.com/profile` (production)
- Return URL: `http://localhost:3000/profile` (development)

**3. Test Portal (Stripe Dashboard):**
- Dashboard → Customers → Select test customer
- Click "..." → "Open customer portal"
- Verify features work (update payment, cancel subscription)

---

### Testing Strategy

**Unit Tests:**
```typescript
// __tests__/api/customer-portal/session.test.ts
import { POST } from '@/app/api/customer-portal/session/route';

describe('POST /api/customer-portal/session', () => {
  it('returns 401 if user not authenticated', async () => {
    const response = await POST({} as any);
    expect(response.status).toBe(401);
  });
  
  it('returns 400 if user has no Stripe customer ID', async () => {
    jest.spyOn(supabase.from('profiles'), 'select').mockResolvedValue({
      data: { stripe_customer_id: null },
      error: null,
    });
    
    const response = await POST({} as any);
    expect(response.status).toBe(400);
  });
  
  it('creates portal session for subscribed user', async () => {
    jest.spyOn(supabase.from('profiles'), 'select').mockResolvedValue({
      data: { stripe_customer_id: 'cus_123' },
      error: null,
    });
    
    const response = await POST({} as any);
    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.url).toContain('billing.stripe.com');
  });
});
```

**Manual Testing:**
1. **Test as subscribed user:**
   - Navigate to `/profile`
   - Click "Manage Subscription" → Redirects to Stripe portal
   - Update payment method → Save → Returns to `/profile`
   - Cancel subscription (at period end) → Verify webhook updates `subscriptions.cancel_at`
   
2. **Test as free user:**
   - Navigate to `/profile`
   - Verify "Manage Subscription" button not visible
   - Verify "View Pricing" button visible

**Stripe CLI Testing:**
```bash
# Create test customer with subscription
stripe customers create \
  --email test@example.com \
  --name "Test User"

stripe subscriptions create \
  --customer cus_xxxxxxxxxxxxx \
  --items '[{"price": "price_xxxxxxxxxxxxx"}]'

# Create portal session
stripe billing_portal sessions create \
  --customer cus_xxxxxxxxxxxxx \
  --return-url "http://localhost:3000/profile"
```

---

## UX Reference

**Mockup:** See `/planning-artifacts/mockups/profile-page.png`  
**Prototype:** N/A (uses Stripe hosted portal)  
**Design specs:**
- "Manage Subscription" button: Outline style, credit card icon, full width
- Subscription card: Border, rounded corners, padding 24px
- Premium badge: Green background, white text

**User Flow:**
1. User navigates to `/profile`
2. Sees subscription details (status, next billing date)
3. Clicks "Manage Subscription"
4. Redirects to Stripe Customer Portal (opens in same tab)
5. User updates payment method or cancels subscription
6. Clicks "Return to [VibeEngineer]" → Redirects back to `/profile`
7. Changes reflected immediately (via webhook)

**Stripe Portal Features:**
- **Update payment method:** Add new card, remove old card, set default
- **Cancel subscription:** Immediate or at period end
- **View invoices:** Download PDF, see payment history
- **Resume subscription:** Re-activate if canceled but within grace period

---

## Risks & Mitigation

**Risk 1:** User clicks "Cancel" in portal, expects immediate refund  
**Mitigation:** Set portal cancellation setting to "at period end" by default. Show warning: "You'll retain access until [date]"

**Risk 2:** Portal session expires (timeout)  
**Mitigation:** Stripe portal sessions expire after 60 minutes. User can click button again to create new session.

**Risk 3:** User updates payment method but webhook fails  
**Mitigation:** Stripe automatically retries failed webhooks. Log failures to Sentry for manual reconciliation.

**Risk 4:** Portal branding doesn't match VibeEngineer theme  
**Mitigation:** Upload logo and configure colors in Stripe Dashboard (Settings → Customer portal → Branding).

---

## Dependencies

**Blocked by:**
- Story 3-01 (Stripe Checkout) — Portal requires Stripe customer ID

**Blocks:**
- None (can run in parallel with Story 3-03)

---

## Notes

- **Estimated time:** 3 hours (1h API route, 1h profile page update, 1h testing)
- **Portal session expiration:** 60 minutes (user must create new session after timeout)
- **Cancellation policy:** At period end (user retains access until billing cycle ends)
- **Production considerations:**
  - Configure portal branding (logo, colors) in Stripe Dashboard
  - Enable email notifications (subscription canceled, payment failed)
  - Add analytics event: `customer_portal_opened`, `subscription_canceled`
- **Next action:** Once Story 3-04 is complete, proceed to Story 3-05 (Admin CMS: Lesson List)

---

**Reference Documentation:**
- Stripe Customer Portal: https://stripe.com/docs/billing/subscriptions/integrating-customer-portal
- Stripe Portal Configuration: https://stripe.com/docs/customer-management/integrate-customer-portal
- Next.js API Routes: https://nextjs.org/docs/app/building-your-application/routing/route-handlers
