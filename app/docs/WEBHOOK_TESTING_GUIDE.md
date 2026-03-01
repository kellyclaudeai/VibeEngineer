# Webhook Testing Guide

Complete guide to testing the Stripe webhook implementation.

---

## Prerequisites

1. **Stripe CLI installed:**
   ```bash
   brew install stripe/stripe-cli/stripe
   ```

2. **Logged into Stripe:**
   ```bash
   stripe login
   # Opens browser to authenticate
   ```

3. **Environment variables set:**
   ```bash
   # .env.local
   STRIPE_SECRET_KEY=sk_test_xxxxx
   STRIPE_WEBHOOK_SECRET=whsec_xxxxx  # Get from webhook forwarding
   SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
   ```

4. **Dev server running:**
   ```bash
   npm run dev
   # Server should be running on http://localhost:3000
   ```

---

## Step 1: Forward Webhooks to Localhost

Open a terminal and run:

```bash
cd /Users/austenallred/clawd/bmad-factory/projects/vibe-engineer/app
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

**Expected output:**
```
> Ready! Your webhook signing secret is whsec_xxxxxxxxxxxxx (^C to quit)
```

**Action:** Copy the signing secret and add to `.env.local`:
```bash
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxx
```

**What this does:**
- Forwards all Stripe webhook events to your local server
- Provides a signing secret for signature verification
- Shows real-time logs of webhook events

---

## Step 2: Create Test User

Before triggering events, create a test user in your database:

```bash
npx supabase db execute "
INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at)
VALUES 
  ('11111111-1111-1111-1111-111111111111', 'test@vibeengineer.com', '\$2a\$10\$dummy', NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.users (id, email, full_name, role)
VALUES 
  ('11111111-1111-1111-1111-111111111111', 'test@vibeengineer.com', 'Test User', 'free')
ON CONFLICT (id) DO UPDATE SET role = 'free';
"
```

---

## Step 3: Trigger Test Events

Open a **new terminal** (keep webhook forwarding running) and trigger events:

### Test 1: Subscription Created

```bash
stripe trigger customer.subscription.created
```

**Expected behavior:**
1. Webhook forwarding terminal shows event received
2. Server logs show:
   ```
   [Webhook] Received Stripe webhook
   [Webhook] Event verified: customer.subscription.created (evt_xxxxx)
   [Webhook] Processing subscription.created for user xxxxx
   [Webhook] ✅ Subscription activated: sub_xxxxx
   [Webhook] User xxxxx upgraded to premium (active)
   ```
3. Database updated:
   ```bash
   npx supabase db execute "
   SELECT id, email, role, subscription_status, stripe_subscription_id
   FROM users
   WHERE stripe_subscription_id IS NOT NULL;
   "
   ```
   Should show user with `role='premium'` and `subscription_status='active'`

---

### Test 2: Subscription Updated

```bash
stripe trigger customer.subscription.updated
```

**Expected behavior:**
1. Server logs show:
   ```
   [Webhook] Processing subscription.updated: sub_xxxxx
   [Webhook] ✅ Subscription updated: sub_xxxxx
   [Webhook] Status: active, Role: premium
   ```
2. Database reflects updated subscription dates

---

### Test 3: Subscription Deleted

```bash
stripe trigger customer.subscription.deleted
```

**Expected behavior:**
1. Server logs show:
   ```
   [Webhook] Processing subscription.deleted: sub_xxxxx
   [Webhook] ✅ Subscription canceled: sub_xxxxx
   [Webhook] User xxxxx downgraded to free
   ```
2. Database shows:
   - `subscription_status='canceled'`
   - `role='free'` (premium access revoked)

---

### Test 4: Payment Failed

```bash
stripe trigger invoice.payment_failed
```

**Expected behavior:**
1. Server logs show:
   ```
   [Webhook] Processing invoice.payment_failed: in_xxxxx
   [Webhook] ✅ Subscription marked past_due: sub_xxxxx
   [Webhook] User xxxxx should update payment method
   ```
2. Database shows:
   - `subscription_status='past_due'`
   - `role='premium'` (still has access during grace period)

---

## Step 4: Test Invalid Signature

Test that signature verification works:

```bash
curl -X POST http://localhost:3000/api/webhooks/stripe \
  -H "Content-Type: application/json" \
  -H "stripe-signature: invalid-signature" \
  -d '{"type": "customer.subscription.created"}'
```

**Expected response:**
```json
{
  "error": "Invalid signature"
}
```

**HTTP Status:** 400

---

## Step 5: Test Complete Checkout Flow

End-to-end test with real Stripe Checkout:

### 5.1 Create Checkout Session

```bash
curl -X POST http://localhost:3000/api/checkout/create-session \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_SUPABASE_JWT" \
  -d '{
    "priceId": "price_xxxxx",
    "planType": "monthly"
  }'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "sessionId": "cs_test_xxxxx",
    "url": "https://checkout.stripe.com/c/pay/cs_test_xxxxx"
  }
}
```

### 5.2 Complete Checkout

1. Open the `url` in browser
2. Enter test card: `4242 4242 4242 4242`
3. Expiry: Any future date (e.g., `12/34`)
4. CVC: Any 3 digits (e.g., `123`)
5. Click "Subscribe"

### 5.3 Verify Webhook Received

**Webhook forwarding terminal shows:**
```
customer.subscription.created [evt_xxxxx]
  ✓ -> localhost:3000/api/webhooks/stripe [200]
```

**Server logs show:**
```
[Webhook] Received Stripe webhook
[Webhook] Event verified: customer.subscription.created (evt_xxxxx)
[Webhook] Processing subscription.created for user xxxxx
[Webhook] ✅ Subscription activated: sub_xxxxx
```

### 5.4 Verify Database

```bash
npx supabase db execute "
SELECT 
  id, 
  email, 
  role, 
  subscription_status, 
  stripe_subscription_id,
  subscription_plan,
  subscription_start_date,
  subscription_end_date
FROM users
WHERE email = 'test@vibeengineer.com';
"
```

**Expected:**
- `role='premium'` ✅
- `subscription_status='active'` ✅
- `stripe_subscription_id='sub_xxxxx'` ✅
- `subscription_plan='monthly'` ✅
- Dates populated ✅

---

## Step 6: Verify Access Control

### 6.1 Test Premium Content Access

Before subscription:
```bash
curl http://localhost:3000/api/lessons/premium-lesson-slug \
  -H "Authorization: Bearer USER_JWT"
```
**Expected:** 403 Forbidden (paywall)

After subscription:
```bash
curl http://localhost:3000/api/lessons/premium-lesson-slug \
  -H "Authorization: Bearer USER_JWT"
```
**Expected:** 200 OK (access granted)

---

## Step 7: Test Idempotency

Trigger the same event multiple times:

```bash
stripe trigger customer.subscription.created
stripe trigger customer.subscription.created
stripe trigger customer.subscription.created
```

**Expected behavior:**
- All 3 webhooks return 200 OK
- Database only has 1 subscription record
- No duplicate subscriptions created
- User stays `role='premium'` (no side effects)

---

## Troubleshooting

### Webhook Not Received

**Problem:** Stripe CLI shows event sent, but server doesn't log anything

**Solutions:**
1. Check dev server is running: `curl http://localhost:3000`
2. Verify webhook forwarding URL: `localhost:3000/api/webhooks/stripe` (no `/api` prefix error)
3. Check server logs for errors

### Signature Verification Failed

**Problem:** `[Webhook] Signature verification failed: No signatures found`

**Solutions:**
1. Check `STRIPE_WEBHOOK_SECRET` matches CLI output
2. Restart dev server after updating `.env.local`
3. Verify raw body is used (not parsed JSON)

### Database Update Failed

**Problem:** `[Webhook] Failed to update user: RLS policy violated`

**Solutions:**
1. Check `SUPABASE_SERVICE_ROLE_KEY` is set
2. Verify using `supabaseAdmin` (not regular client)
3. Check user exists in database

### User Not Found

**Problem:** `[Webhook] User not found for subscription: sub_xxxxx`

**Solutions:**
1. Ensure `metadata.userId` is set in Checkout session
2. Check user exists in database before triggering event
3. Verify UUID format matches database

---

## Automated Testing

Run unit tests:

```bash
npm test src/app/api/webhooks/stripe/__tests__/route.test.ts
```

**Expected output:**
```
 PASS  src/app/api/webhooks/stripe/__tests__/route.test.ts
  POST /api/webhooks/stripe
    Security
      ✓ returns 400 if signature header is missing (10ms)
      ✓ returns 400 if signature verification fails (5ms)
    Event Handling
      ✓ handles subscription.created event (8ms)
      ✓ handles subscription.updated event (6ms)
      ✓ handles subscription.deleted event (7ms)
      ✓ handles invoice.payment_failed event (6ms)
      ✓ logs unhandled event types (5ms)
    Error Handling
      ✓ returns 500 if database update fails (9ms)

Tests: 8 passed, 8 total
```

---

## Production Testing

Before deploying to production:

### 1. Test in Staging

Deploy to Vercel preview URL and test with real Stripe:

```bash
# Deploy to staging
git push origin feature/stripe-webhooks

# Get preview URL from Vercel
# Example: https://vibe-engineer-abc123.vercel.app
```

### 2. Configure Stripe Webhook (Test Mode)

1. Stripe Dashboard → Developers → Webhooks
2. Add endpoint: `https://vibe-engineer-abc123.vercel.app/api/webhooks/stripe`
3. Select events:
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_failed`
4. Copy signing secret → Add to Vercel environment variables

### 3. Test End-to-End

Create test subscription on staging:
1. Go to `https://vibe-engineer-abc123.vercel.app/pricing`
2. Click "Subscribe"
3. Complete Stripe Checkout with test card
4. Verify webhook received in Stripe Dashboard → Webhooks → Event logs
5. Verify database updated correctly

### 4. Deploy to Production

```bash
git checkout main
git merge feature/stripe-webhooks
git push origin main
```

Configure production webhook:
- Stripe Dashboard (Live mode) → Webhooks
- Add endpoint: `https://vibeengineer.com/api/webhooks/stripe`
- Copy signing secret → Add to Vercel production env vars

---

## Monitoring

### Stripe Dashboard

Check webhook delivery:
1. Developers → Webhooks → Select endpoint
2. View recent events
3. Check success/failure rate
4. Inspect failed events

### Vercel Logs

View webhook processing logs:
1. Vercel Dashboard → Project → Functions
2. Filter by `/api/webhooks/stripe`
3. Check for errors

### Database Queries

Monitor subscription activations:

```sql
-- Recent subscriptions
SELECT 
  id, 
  email, 
  subscription_status, 
  subscription_start_date,
  created_at
FROM users
WHERE subscription_status IS NOT NULL
ORDER BY subscription_start_date DESC
LIMIT 10;

-- Failed webhook reconciliation
SELECT 
  u.id,
  u.email,
  u.subscription_status,
  u.stripe_subscription_id
FROM users u
WHERE u.subscription_status = 'active'
  AND u.stripe_subscription_id IS NOT NULL;
-- Then check Stripe API to see if subscription actually exists
```

---

## Success Criteria

All tests pass:

- [x] Signature verification rejects invalid signatures
- [x] `subscription.created` activates user (role=premium)
- [x] `subscription.updated` syncs database
- [x] `subscription.deleted` revokes access (role=free)
- [x] `payment_failed` marks subscription past_due
- [x] Idempotent (duplicate events handled safely)
- [x] Error handling returns 500 (triggers retry)
- [x] Logging shows all events and errors
- [x] End-to-end checkout flow works
- [x] Access control enforced (paywall respects role)

---

**Questions?** Ping @amelia in #vibe-engineer-dev
