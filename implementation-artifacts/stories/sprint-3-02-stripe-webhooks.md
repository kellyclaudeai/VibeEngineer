# Story 3-02: Stripe Webhooks

**Sprint:** 3  
**Story Points:** 5  
**Priority:** P0  
**Assignee:** Amelia (Dev)  
**Dependencies:** sprint-3-01 complete (Stripe Checkout integration)  
**Status:** Ready  

---

## User Story

As a **VibeEngineer platform**,  
I want to **automatically update user subscription status when Stripe sends webhook events**,  
So that **users gain or lose premium access in real-time without manual intervention**.

---

## Acceptance Criteria

### Functional Requirements

- [ ] **Webhook endpoint created** — `POST /api/webhooks/stripe` handles incoming Stripe events
- [ ] **Webhook signature verified** — Verify `stripe-signature` header to prevent replay attacks
- [ ] **Subscription created event** — Handle `customer.subscription.created` → Set `status: 'active'` in database
- [ ] **Subscription updated event** — Handle `customer.subscription.updated` → Update `status`, `current_period_end`
- [ ] **Subscription deleted event** — Handle `customer.subscription.deleted` → Set `status: 'canceled'`
- [ ] **Payment failed event** — Handle `invoice.payment_failed` → Set `status: 'past_due'`
- [ ] **Database updated** — `subscriptions` table reflects current Stripe subscription state
- [ ] **Stripe webhook registered** — Webhook endpoint URL configured in Stripe Dashboard

### Non-Functional Requirements

- [ ] **Security:** Webhook signature verification prevents unauthorized requests
- [ ] **Reliability:** Return HTTP 200 immediately, even if database update fails (log error to Sentry)
- [ ] **Idempotency:** Handle duplicate webhook events gracefully (upsert, not insert)
- [ ] **Performance:** Webhook processing completes <1 second
- [ ] **Error handling:** Log failed webhooks to Sentry with event ID for debugging
- [ ] **Testing:** Use Stripe CLI to trigger test webhook events

### Definition of Done

- [ ] Code written and tested locally (Stripe CLI triggers test events)
- [ ] Unit tests added for each webhook event handler
- [ ] Webhook endpoint deployed to staging (Vercel preview URL)
- [ ] Stripe webhook configured in Dashboard (test mode)
- [ ] Manual QA: Trigger webhook events, verify database updates
- [ ] Error logging verified (test with invalid signature)
- [ ] Merged to main and deployed to production

---

## Technical Details

### Implementation Approach

**1. Create Webhook Route:**
```typescript
// app/api/webhooks/stripe/route.ts
import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-11-20.acacia',
});

// Use service role key for webhook handler (bypasses RLS)
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get('stripe-signature');
  
  if (!signature) {
    console.error('Missing Stripe signature');
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
  }
  
  let event: Stripe.Event;
  
  try {
    // Verify webhook signature
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (error: any) {
    console.error('Webhook signature verification failed:', error.message);
    return NextResponse.json(
      { error: 'Invalid signature' },
      { status: 400 }
    );
  }
  
  console.log('Received Stripe webhook:', event.type, event.id);
  
  try {
    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
        await handleSubscriptionUpdate(event.data.object as Stripe.Subscription);
        break;
        
      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
        break;
        
      case 'invoice.payment_failed':
        await handlePaymentFailed(event.data.object as Stripe.Invoice);
        break;
        
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }
    
    return NextResponse.json({ received: true }, { status: 200 });
    
  } catch (error: any) {
    console.error('Webhook handler error:', error);
    // Return 200 to prevent Stripe from retrying
    // Log to Sentry for manual investigation
    return NextResponse.json({ received: true }, { status: 200 });
  }
}

// Handle subscription created/updated
async function handleSubscriptionUpdate(subscription: Stripe.Subscription) {
  const userId = subscription.metadata.userId;
  
  if (!userId) {
    console.error('Missing userId in subscription metadata:', subscription.id);
    return;
  }
  
  const { error } = await supabaseAdmin
    .from('subscriptions')
    .upsert({
      user_id: userId,
      stripe_customer_id: subscription.customer as string,
      stripe_subscription_id: subscription.id,
      status: subscription.status,
      price_id: subscription.items.data[0].price.id,
      current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
      current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
      cancel_at: subscription.cancel_at
        ? new Date(subscription.cancel_at * 1000).toISOString()
        : null,
      canceled_at: subscription.canceled_at
        ? new Date(subscription.canceled_at * 1000).toISOString()
        : null,
      updated_at: new Date().toISOString(),
    }, {
      onConflict: 'stripe_subscription_id', // Upsert based on subscription ID
    });
  
  if (error) {
    console.error('Database update error:', error);
    throw error;
  }
  
  console.log('Subscription updated:', subscription.id, subscription.status);
}

// Handle subscription deleted (canceled)
async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  const { error } = await supabaseAdmin
    .from('subscriptions')
    .update({
      status: 'canceled',
      canceled_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq('stripe_subscription_id', subscription.id);
  
  if (error) {
    console.error('Database update error:', error);
    throw error;
  }
  
  console.log('Subscription canceled:', subscription.id);
}

// Handle payment failed
async function handlePaymentFailed(invoice: Stripe.Invoice) {
  if (!invoice.subscription) {
    console.log('Invoice not associated with subscription');
    return;
  }
  
  const { error } = await supabaseAdmin
    .from('subscriptions')
    .update({
      status: 'past_due',
      updated_at: new Date().toISOString(),
    })
    .eq('stripe_subscription_id', invoice.subscription as string);
  
  if (error) {
    console.error('Database update error:', error);
    throw error;
  }
  
  console.log('Subscription marked past_due:', invoice.subscription);
}
```

---

### Webhook Signature Verification

**Why it's critical:**
- Without signature verification, malicious actors could send fake webhook events to grant themselves premium access
- Stripe signs each webhook with a secret key (`STRIPE_WEBHOOK_SECRET`)
- The `stripe.webhooks.constructEvent()` method verifies the signature automatically

**Getting Webhook Secret:**
1. Stripe Dashboard → Developers → Webhooks
2. Add endpoint: `https://vibeengineer.com/api/webhooks/stripe` (or Vercel preview URL for testing)
3. Select events:
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_failed`
4. Copy "Signing secret" (starts with `whsec_`) → Paste into `.env.local`

**Environment Variables:**
```bash
# .env.local
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxx
```

---

### Database Schema Updates

**Update `subscriptions` table to support upsert:**
```sql
-- Ensure stripe_subscription_id is unique for upsert
ALTER TABLE subscriptions
ADD CONSTRAINT subscriptions_stripe_subscription_id_unique 
UNIQUE (stripe_subscription_id);

-- Add index for faster webhook lookups
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe_subscription_id 
ON subscriptions(stripe_subscription_id);
```

---

### Stripe Dashboard Configuration

**1. Add Webhook Endpoint (Test Mode):**
- Dashboard → Developers → Webhooks → "+ Add endpoint"
- Endpoint URL: `https://your-vercel-preview.vercel.app/api/webhooks/stripe`
- Events to send:
  - `customer.subscription.created`
  - `customer.subscription.updated`
  - `customer.subscription.deleted`
  - `invoice.payment_failed`
- Copy signing secret → Paste into `STRIPE_WEBHOOK_SECRET`

**2. Test Webhook (Stripe Dashboard):**
- Webhooks → Select endpoint → "Send test webhook"
- Select event: `customer.subscription.created`
- Click "Send test webhook" → Verify logs show "Received Stripe webhook"

---

### Testing Strategy

**Unit Tests:**
```typescript
// __tests__/api/webhooks/stripe.test.ts
import { POST } from '@/app/api/webhooks/stripe/route';
import Stripe from 'stripe';

describe('POST /api/webhooks/stripe', () => {
  it('returns 400 if signature is missing', async () => {
    const req = new Request('http://localhost:3000/api/webhooks/stripe', {
      method: 'POST',
      body: JSON.stringify({ type: 'customer.subscription.created' }),
    });
    
    const response = await POST(req as any);
    expect(response.status).toBe(400);
  });
  
  it('returns 400 if signature is invalid', async () => {
    const req = new Request('http://localhost:3000/api/webhooks/stripe', {
      method: 'POST',
      headers: { 'stripe-signature': 'invalid-signature' },
      body: JSON.stringify({ type: 'customer.subscription.created' }),
    });
    
    const response = await POST(req as any);
    expect(response.status).toBe(400);
  });
  
  it('updates subscription status to active on subscription.created', async () => {
    const event = constructTestEvent('customer.subscription.created', {
      id: 'sub_123',
      customer: 'cus_123',
      status: 'active',
      metadata: { userId: 'user-123' },
      items: { data: [{ price: { id: 'price_123' } }] },
      current_period_start: 1703260800,
      current_period_end: 1705852800,
    });
    
    const req = createWebhookRequest(event);
    const response = await POST(req as any);
    
    expect(response.status).toBe(200);
    
    const subscription = await supabase
      .from('subscriptions')
      .select('*')
      .eq('stripe_subscription_id', 'sub_123')
      .single();
    
    expect(subscription.data.status).toBe('active');
  });
  
  it('marks subscription canceled on subscription.deleted', async () => {
    // Insert existing subscription
    await supabase.from('subscriptions').insert({
      user_id: 'user-123',
      stripe_customer_id: 'cus_123',
      stripe_subscription_id: 'sub_123',
      status: 'active',
      price_id: 'price_123',
    });
    
    const event = constructTestEvent('customer.subscription.deleted', {
      id: 'sub_123',
    });
    
    const req = createWebhookRequest(event);
    await POST(req as any);
    
    const subscription = await supabase
      .from('subscriptions')
      .select('status')
      .eq('stripe_subscription_id', 'sub_123')
      .single();
    
    expect(subscription.data.status).toBe('canceled');
  });
});
```

**Manual Testing with Stripe CLI:**
```bash
# Install Stripe CLI (if not already installed)
brew install stripe/stripe-cli/stripe

# Login to Stripe
stripe login

# Forward webhooks to local dev server
stripe listen --forward-to localhost:3000/api/webhooks/stripe

# Trigger test events
stripe trigger customer.subscription.created
stripe trigger customer.subscription.updated
stripe trigger customer.subscription.deleted
stripe trigger invoice.payment_failed

# Check logs
# You should see: "Received Stripe webhook: customer.subscription.created"
```

**Verify Database Updates:**
```sql
-- Check subscription status
SELECT user_id, stripe_subscription_id, status, current_period_end
FROM subscriptions
WHERE stripe_subscription_id = 'sub_xxxxxxxxxxxxx';

-- Expected: status = 'active' after subscription.created event
```

---

### Error Handling & Logging

**Log to Sentry on Failure:**
```typescript
// Install Sentry
npm install @sentry/nextjs

// Initialize Sentry
// sentry.server.config.ts
import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  tracesSampleRate: 0.1,
});

// Log webhook errors
catch (error: any) {
  Sentry.captureException(error, {
    tags: { webhook: 'stripe' },
    extra: { eventId: event.id, eventType: event.type },
  });
  console.error('Webhook handler error:', error);
}
```

**Idempotency:**
- Use `upsert` instead of `insert` to handle duplicate events
- Stripe may send the same event multiple times (retry logic)
- Database constraints prevent duplicate subscriptions

**Retry Logic:**
- Stripe retries failed webhooks (3 attempts over 3 days)
- Always return HTTP 200 to prevent unnecessary retries
- Log errors to Sentry for manual investigation

---

### Webhook Events Reference

| Event Type | Trigger | Action |
|------------|---------|--------|
| `customer.subscription.created` | User completes Stripe Checkout | Set `status: 'active'`, grant premium access |
| `customer.subscription.updated` | Subscription renewed or plan changed | Update `status`, `current_period_end` |
| `customer.subscription.deleted` | User cancels subscription | Set `status: 'canceled'`, revoke premium access |
| `invoice.payment_failed` | Payment method declined | Set `status: 'past_due'`, send payment retry email |

**Full Stripe Event Reference:**
https://stripe.com/docs/api/events/types

---

## UX Reference

**Mockup:** N/A (backend webhook handler, no UI)  
**User Impact:**
- After payment, user sees success page immediately
- Within 10-30 seconds, webhook updates subscription status → Premium access granted
- User refreshes dashboard → "Premium" badge appears

**Error Scenarios:**
- Webhook fails → User sees "Your subscription is being activated..." message
- After 5 minutes, manual admin intervention required (check Sentry logs)

---

## Risks & Mitigation

**Risk 1:** Webhook events arrive out of order (e.g., `subscription.updated` before `subscription.created`)  
**Mitigation:** Use `upsert` with `stripe_subscription_id` as key. Database always reflects latest state.

**Risk 2:** Webhook signature secret leaks (security breach)  
**Mitigation:** Rotate webhook secret in Stripe Dashboard, update `STRIPE_WEBHOOK_SECRET` in Vercel.

**Risk 3:** Database update fails (Supabase timeout)  
**Mitigation:** Return HTTP 200 to prevent Stripe retry loop. Log to Sentry for manual reconciliation.

**Risk 4:** User completes payment but webhook never arrives  
**Mitigation:** Add manual reconciliation script (cron job checks Stripe API vs database every hour).

---

## Dependencies

**Blocked by:**
- Story 3-01 (Stripe Checkout) — Must have Stripe API keys and subscription structure

**Blocks:**
- Story 3-03 (Paywall Gate) — Cannot enforce paywall until subscription status is tracked
- Story 3-04 (Customer Portal) — Portal needs accurate subscription data

---

## Notes

- **Estimated time:** 5 hours (2h webhook route, 1h Stripe CLI testing, 1h unit tests, 1h documentation)
- **Webhook latency:** Typically 10-30 seconds from payment to webhook delivery
- **Stripe retry policy:** Retries failed webhooks 3 times over 3 days (exponential backoff)
- **Production considerations:**
  - Create separate webhook endpoint for production (different signing secret)
  - Enable webhook event logs in Stripe Dashboard for debugging
  - Set up Sentry alerts for webhook failures
- **Next action:** Once Story 3-02 is complete, proceed to Story 3-03 (Paywall Gate)

---

**Reference Documentation:**
- Stripe Webhooks: https://stripe.com/docs/webhooks
- Stripe CLI: https://stripe.com/docs/stripe-cli
- Next.js API Routes: https://nextjs.org/docs/app/building-your-application/routing/route-handlers
- Supabase Service Role: https://supabase.com/docs/guides/api#the-service_role-key
