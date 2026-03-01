# Stripe Webhooks Documentation

**Story:** 3-02 Stripe Webhooks  
**Status:** ✅ Implemented  
**Author:** Amelia (Dev)  
**Date:** 2026-02-28  

---

## Overview

Stripe webhooks automatically activate user subscriptions after successful payment. When a user completes Stripe Checkout, Stripe sends webhook events to our API endpoint to keep the database in sync.

**Endpoint:** `POST /api/webhooks/stripe`

---

## How It Works

```
User → Stripe Checkout → Payment Success → Stripe Webhook → Our API → Database Updated
```

1. **User clicks "Subscribe"** → Redirected to Stripe Checkout
2. **User enters payment** → Stripe processes payment
3. **Payment succeeds** → Stripe sends `customer.subscription.created` webhook
4. **Our API receives webhook** → Verifies signature, updates database
5. **User gains premium access** → role = 'premium', subscription_status = 'active'

**Webhook latency:** Typically 10-30 seconds from payment to activation.

---

## Handled Events

### 1. `customer.subscription.created`
**Triggered:** User completes Stripe Checkout and payment succeeds  
**Action:**
- Set `role = 'premium'` (grants access to premium content)
- Set `subscription_status = 'active'` (or 'trialing' if trial period)
- Store Stripe customer ID and subscription ID
- Update subscription dates (start, end)
- Mark `pending_subscriptions` as completed

**Database updates:**
```sql
UPDATE users SET
  stripe_customer_id = 'cus_xxx',
  stripe_subscription_id = 'sub_xxx',
  subscription_status = 'active',
  subscription_plan = 'monthly',
  subscription_start_date = '2026-02-28T10:00:00Z',
  subscription_end_date = '2026-03-28T10:00:00Z',
  role = 'premium'
WHERE id = 'user-uuid';
```

---

### 2. `customer.subscription.updated`
**Triggered:** 
- Subscription renews (monthly/annual)
- User changes plan (monthly ↔ annual)
- Subscription status changes

**Action:**
- Update `subscription_status` (active, past_due, canceled, etc.)
- Update subscription dates (current_period_start, current_period_end)
- Update role (premium if active, free if canceled)
- Update cancel_at date if scheduled cancellation

**Example scenarios:**
- Monthly renewal → Extends `subscription_end_date` by 30 days
- User schedules cancellation → Sets `subscription_cancel_at` to period end
- Payment method updated → Status changes from past_due → active

---

### 3. `customer.subscription.deleted`
**Triggered:**
- Subscription canceled immediately (or at period end)
- Stripe admin cancels subscription

**Action:**
- Set `subscription_status = 'canceled'`
- Set `role = 'free'` (revoke premium access immediately)
- Keep subscription data for record keeping

**Note:** Access is revoked immediately. User sees paywall on premium content.

---

### 4. `invoice.payment_failed`
**Triggered:**
- Subscription renewal payment fails (card declined, expired, etc.)

**Action:**
- Set `subscription_status = 'past_due'`
- Keep `role = 'premium'` temporarily (grace period)
- User should see "Payment failed - update payment method" banner

**Stripe retry behavior:**
- Stripe automatically retries failed payments (~2 weeks)
- After all retries fail → Subscription canceled (triggers `subscription.deleted` event)

---

## Security: Webhook Signature Verification

**Critical:** Webhooks must verify the `stripe-signature` header to prevent fake events.

```typescript
// Verify webhook signature
const signature = request.headers.get('stripe-signature')!
const event = stripe.webhooks.constructEvent(
  body,              // Raw request body (not parsed JSON)
  signature,         // Stripe-Signature header
  process.env.STRIPE_WEBHOOK_SECRET! // Secret from Stripe Dashboard
)
```

**Why this matters:**
- Without verification, attackers could send fake `subscription.created` events to grant themselves premium access
- Stripe signs each webhook with a secret key unique to your endpoint
- The signature proves the event came from Stripe

**Environment variable:**
```bash
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxx
```

Get this from: Stripe Dashboard → Developers → Webhooks → Select endpoint → "Signing secret"

---

## Stripe Dashboard Configuration

### Test Mode Setup (Development)

1. **Navigate:** Stripe Dashboard → Developers → Webhooks
2. **Click:** "+ Add endpoint"
3. **Endpoint URL:** `http://localhost:3000/api/webhooks/stripe` (for Stripe CLI forwarding)
4. **Events to send:**
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_failed`
5. **Copy signing secret:** `whsec_xxxxx`
6. **Add to `.env.local`:**
   ```bash
   STRIPE_WEBHOOK_SECRET=whsec_xxxxx
   ```

### Production Setup

1. **Navigate:** Stripe Dashboard → Webhooks (switch to Live mode)
2. **Add endpoint:** `https://vibeengineer.com/api/webhooks/stripe`
3. **Select same events** as test mode
4. **Copy signing secret** → Add to Vercel environment variables
5. **Test:** Send test webhook from Stripe Dashboard

---

## Testing with Stripe CLI

### Installation

```bash
# macOS
brew install stripe/stripe-cli/stripe

# Login to Stripe
stripe login
```

### Forward Webhooks to Localhost

```bash
# Start webhook forwarding
stripe listen --forward-to localhost:3000/api/webhooks/stripe

# Output:
# > Ready! Your webhook signing secret is whsec_xxxxx (^C to quit)
# Copy this secret to .env.local
```

### Trigger Test Events

```bash
# Test subscription created
stripe trigger customer.subscription.created

# Test subscription updated
stripe trigger customer.subscription.updated

# Test subscription deleted
stripe trigger customer.subscription.deleted

# Test payment failed
stripe trigger invoice.payment_failed
```

### Verify Database Updates

```bash
# After triggering subscription.created
npx supabase db diff --local

# Check user record
SELECT id, email, role, subscription_status, stripe_subscription_id
FROM users
WHERE stripe_subscription_id IS NOT NULL;
```

---

## Error Handling

### Return Codes

| Code | Meaning | Stripe Behavior |
|------|---------|-----------------|
| `200` | Success | Stop retrying, event processed |
| `400` | Invalid signature | Stop retrying, log error |
| `500` | Processing failed | Retry up to 3 days (exponential backoff) |

### Retry Logic

- Stripe retries failed webhooks (HTTP 500) for up to **3 days**
- Retry schedule: 1 hour, 2 hours, 4 hours, 8 hours, then daily
- After 3 days → Marked as failed (requires manual reconciliation)

### Logging

All webhook events are logged:
```typescript
console.log(`[Webhook] Event verified: ${event.type} (${event.id})`)
console.log(`[Webhook] ✅ Subscription activated: ${subscription.id}`)
console.error(`[Webhook] Failed to update user:`, error)
```

**Production:** Logs sent to Vercel logs (accessible via Vercel Dashboard)

---

## Idempotency

Webhooks are **idempotent** — processing the same event multiple times has the same result.

**How we achieve this:**
- Use `UPDATE` instead of `INSERT` (upserts)
- Find user by `stripe_subscription_id` before updating
- No duplicate subscription records created

**Example:** If Stripe sends `subscription.created` twice:
- First event: User upgraded to premium ✅
- Second event: User already premium (no change) ✅

---

## Troubleshooting

### Webhook not receiving events

**Check:**
1. Webhook URL is correct in Stripe Dashboard
2. Endpoint is accessible (not localhost in production)
3. No firewall blocking Stripe IPs
4. Vercel function timeout not too short (default 10s is fine)

**Test:**
```bash
# Send test webhook from Stripe Dashboard
curl -X POST https://vibeengineer.com/api/webhooks/stripe \
  -H "Content-Type: application/json" \
  -d '{"test": true}'
```

### Signature verification failed

**Causes:**
- Wrong `STRIPE_WEBHOOK_SECRET` (copy from correct endpoint)
- Body parsing enabled (Next.js middleware converting body to JSON)
- Request modified by proxy/CDN

**Fix:**
```typescript
// Disable body parsing
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// Get raw body
const body = await request.text()
```

### Database update failed

**Causes:**
- Missing `SUPABASE_SERVICE_ROLE_KEY`
- RLS policy blocking update
- User doesn't exist (user deleted after checkout)

**Fix:**
- Use `supabaseAdmin` (bypasses RLS)
- Return 500 to trigger Stripe retry
- Add error logging for manual reconciliation

---

## Environment Variables

```bash
# .env.local (development)
STRIPE_SECRET_KEY=sk_test_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxx
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Vercel (production)
STRIPE_SECRET_KEY=sk_live_xxxxx (secret)
STRIPE_WEBHOOK_SECRET=whsec_xxxxx (secret)
SUPABASE_SERVICE_ROLE_KEY=xxxxx (secret)
```

**Security:**
- Mark all keys as "secret" in Vercel
- Never commit keys to Git
- Use different keys for test/live mode

---

## Manual Reconciliation (Edge Cases)

**Scenario:** User paid but webhook never arrived (network failure, Stripe downtime, etc.)

**Solution:** Create a cron job to reconcile Stripe vs database:

```typescript
// app/api/cron/reconcile-subscriptions/route.ts
export async function GET() {
  // 1. Get all active subscriptions from Stripe
  const stripeSubscriptions = await stripe.subscriptions.list({ status: 'active' })
  
  // 2. Get all users with subscription_status = 'active'
  const { data: users } = await supabase
    .from('users')
    .select('id, stripe_subscription_id, subscription_status')
    .eq('subscription_status', 'active')
  
  // 3. Find mismatches
  const stripeIds = new Set(stripeSubscriptions.data.map(s => s.id))
  const mismatches = users.filter(u => !stripeIds.has(u.stripe_subscription_id))
  
  // 4. Fix mismatches (downgrade to free)
  for (const user of mismatches) {
    await supabase
      .from('users')
      .update({ subscription_status: 'canceled', role: 'free' })
      .eq('id', user.id)
  }
  
  return Response.json({ reconciled: mismatches.length })
}
```

**Run:** Every hour via Vercel Cron or GitHub Actions

---

## Monitoring

**Metrics to track:**
- Webhook success rate (should be >99%)
- Average processing time (<500ms)
- Failed webhooks requiring retry
- Manual reconciliation events

**Alerts:**
- >5 failed webhooks in 1 hour → Investigate
- Webhook processing >2 seconds → Performance issue
- Signature verification failures → Security concern

**Tools:**
- Stripe Dashboard → Webhooks → Event logs
- Vercel Dashboard → Functions → Logs
- Sentry (optional): Log webhook errors

---

## API Reference

### Endpoint
```
POST /api/webhooks/stripe
```

### Request Headers
```
Content-Type: application/json
stripe-signature: t=1234567890,v1=abc123...
```

### Request Body
```json
{
  "id": "evt_xxxxx",
  "object": "event",
  "type": "customer.subscription.created",
  "data": {
    "object": {
      "id": "sub_xxxxx",
      "customer": "cus_xxxxx",
      "status": "active",
      "metadata": {
        "userId": "user-uuid",
        "planType": "monthly"
      },
      "current_period_start": 1703260800,
      "current_period_end": 1705852800,
      "items": {
        "data": [
          {
            "price": {
              "id": "price_xxxxx"
            }
          }
        ]
      }
    }
  }
}
```

### Response
```json
{
  "received": true
}
```

---

## Next Steps

**Post-MVP enhancements:**
1. Send email notifications on payment failure
2. Add webhook event log table (audit trail)
3. Implement customer portal (users can cancel subscriptions)
4. Add subscription pause/resume feature
5. Support multiple subscription tiers (Basic, Pro, Enterprise)

---

## Resources

- **Stripe Webhooks Docs:** https://stripe.com/docs/webhooks
- **Stripe CLI:** https://stripe.com/docs/stripe-cli
- **Stripe Event Types:** https://stripe.com/docs/api/events/types
- **Next.js API Routes:** https://nextjs.org/docs/app/building-your-application/routing/route-handlers
- **Supabase Service Role:** https://supabase.com/docs/guides/api#the-service_role-key

---

**Questions?** Ask in #vibe-engineer-dev channel or ping @amelia
