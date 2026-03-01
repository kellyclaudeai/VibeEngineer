# Story 3-01: Stripe Checkout — Testing Guide

## Quick Start Testing

### Prerequisites

1. **Stripe Account (Test Mode)**
   - Sign up: https://dashboard.stripe.com/register
   - Switch to "Test Mode" in dashboard

2. **Environment Variables**
   
   Create/update `.env.local`:
   
   ```bash
   # Copy from .env.example and fill in:
   STRIPE_SECRET_KEY=sk_test_your_key_here
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_key_here
   STRIPE_MONTHLY_PRICE_ID=price_monthly_xxx
   STRIPE_ANNUAL_PRICE_ID=price_annual_xxx
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

3. **Create Stripe Products**
   
   In Stripe Dashboard (Test Mode):
   - Go to: Products → Add product
   - Name: "VibeEngineer Premium"
   - Add Price: $50/month (recurring)
   - Add Price: $250/year (recurring)
   - Copy Price IDs to `.env.local`

4. **Run Database Migration**
   
   ```bash
   # If using Supabase locally:
   npx supabase db reset
   
   # Or apply migration directly:
   psql -h localhost -d vibeengineer -f supabase/migrations/20260228_add_pending_subscriptions.sql
   ```

---

## Manual Test Checklist

### Test 1: Pricing Page Loads

**Steps:**
1. Start dev server: `npm run dev`
2. Navigate to: http://localhost:3000/pricing
3. Verify both pricing cards display
4. Verify "Save 58%" badge on Annual plan
5. Verify feature lists are readable
6. Verify subscribe buttons are clickable

**Expected Result:**
- ✅ Page loads without errors
- ✅ Both cards visible and styled correctly
- ✅ Annual card has highlighted border and badge

---

### Test 2: Monthly Subscription Flow

**Steps:**
1. Go to: http://localhost:3000/pricing
2. Click "Subscribe Monthly" button
3. Verify redirect to Stripe Checkout
4. Enter test card details:
   - Card: `4242 4242 4242 4242`
   - Expiry: `12/34`
   - CVC: `123`
   - ZIP: `12345`
5. Click "Subscribe"
6. Verify redirect to success page

**Expected Result:**
- ✅ Redirects to Stripe hosted checkout
- ✅ Shows "$50/month" subscription
- ✅ Payment succeeds
- ✅ Redirects to `/checkout/success`
- ✅ Success page shows confirmation message
- ✅ Auto-redirect countdown starts (10 seconds)

**Database Verification:**
```sql
SELECT * FROM pending_subscriptions 
WHERE plan_type = 'monthly' 
ORDER BY created_at DESC 
LIMIT 1;
```

Expected:
- ✅ New record exists
- ✅ `status = 'pending'`
- ✅ `stripe_session_id` is set
- ✅ `user_id` matches authenticated user

---

### Test 3: Annual Subscription Flow

**Steps:**
1. Go to: http://localhost:3000/pricing
2. Click "Subscribe Annually" button
3. Verify redirect to Stripe Checkout
4. Enter test card: `4242 4242 4242 4242`
5. Complete checkout
6. Verify redirect to success page

**Expected Result:**
- ✅ Redirects to Stripe checkout
- ✅ Shows "$250/year" subscription
- ✅ Payment succeeds
- ✅ Success page displays
- ✅ Database record created with `plan_type = 'annual'`

---

### Test 4: Checkout Cancellation

**Steps:**
1. Go to: http://localhost:3000/pricing
2. Click "Subscribe Monthly"
3. On Stripe checkout page, click browser back button
4. Verify redirect to cancel page

**Expected Result:**
- ✅ Redirects to `/checkout/cancel`
- ✅ Shows cancellation message
- ✅ "Try Again" button returns to pricing
- ✅ "Continue Browsing" goes to dashboard
- ✅ No database record created (or status = 'abandoned')

---

### Test 5: Error Handling - Not Authenticated

**Steps:**
1. Log out of application
2. Try to access: http://localhost:3000/pricing
3. Click "Subscribe Monthly"
4. Verify error handling

**Expected Result:**
- ✅ API returns 401 Unauthorized
- ✅ Error toast displays
- ✅ User prompted to log in

---

### Test 6: Error Handling - Already Subscribed

**Steps:**
1. Manually set user's subscription status to 'active':
   ```sql
   UPDATE users 
   SET subscription_status = 'active' 
   WHERE id = 'your-user-id';
   ```
2. Try to subscribe again
3. Verify error message

**Expected Result:**
- ✅ API returns 400 Bad Request
- ✅ Error message: "You already have an active subscription"
- ✅ User not redirected to checkout

---

### Test 7: Stripe Test Cards (Edge Cases)

**Declined Card:**
- Card: `4000 0000 0000 0002`
- Expected: Payment declined by Stripe

**3D Secure Required:**
- Card: `4000 0025 0000 3155`
- Expected: Additional authentication modal appears

**Insufficient Funds:**
- Card: `4000 0000 0000 9995`
- Expected: Payment fails with insufficient funds error

---

## API Testing

### Test API Route Directly

**Create Checkout Session:**
```bash
curl -X POST http://localhost:3000/api/checkout/create-session \
  -H "Content-Type: application/json" \
  -H "Cookie: your-supabase-auth-cookie" \
  -d '{
    "priceId": "price_monthly_xxx",
    "planType": "monthly"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "sessionId": "cs_test_xxx",
    "url": "https://checkout.stripe.com/c/pay/cs_test_xxx"
  }
}
```

---

## Database Testing

### Verify Pending Subscriptions Table Exists

```sql
\d pending_subscriptions;
```

Expected columns:
- `id` (UUID, primary key)
- `user_id` (UUID, foreign key → users)
- `stripe_session_id` (TEXT, unique)
- `plan_type` (TEXT, check: monthly | annual)
- `status` (TEXT, check: pending | completed | expired)
- `created_at`, `updated_at` (TIMESTAMPTZ)

### Check Row-Level Security Policies

```sql
SELECT * FROM pg_policies 
WHERE tablename = 'pending_subscriptions';
```

Expected policies:
- ✅ Users can view own pending subscriptions
- ✅ Users can insert own pending subscriptions

---

## Stripe Dashboard Verification

### Verify Checkout Session Created

1. Go to: https://dashboard.stripe.com/test/payments
2. Find most recent checkout session
3. Verify:
   - ✅ Customer email matches user
   - ✅ Amount matches plan ($50 or $250)
   - ✅ Metadata includes `userId` and `planType`
   - ✅ Status: `complete` or `open`

### Verify Customer Created

1. Go to: https://dashboard.stripe.com/test/customers
2. Find customer by email
3. Verify:
   - ✅ Customer exists
   - ✅ Metadata includes `userId`
   - ✅ No duplicate customers

---

## Performance Testing

### Page Load Time

**Pricing Page:**
- Target: <2 seconds (first load)
- Target: <500ms (cached)

```bash
curl -w "@curl-format.txt" -o /dev/null -s http://localhost:3000/pricing
```

**API Route:**
- Target: <2 seconds (Stripe session creation)

```bash
time curl -X POST http://localhost:3000/api/checkout/create-session \
  -H "Content-Type: application/json" \
  -H "Cookie: your-auth-cookie" \
  -d '{"priceId":"price_xxx","planType":"monthly"}'
```

---

## Accessibility Testing

### Keyboard Navigation

1. Tab through pricing page
2. Verify:
   - ✅ All buttons are focusable
   - ✅ Focus indicators visible
   - ✅ Enter key activates subscribe button

### Screen Reader Testing

1. Enable screen reader (VoiceOver on Mac)
2. Verify:
   - ✅ Pricing cards announced correctly
   - ✅ Button labels clear ("Subscribe Monthly")
   - ✅ Feature lists readable

---

## Mobile Testing

### Responsive Design

Test on:
- iPhone 14 (390x844)
- iPad (768x1024)
- Android (360x640)

Verify:
- ✅ Pricing cards stack vertically on mobile
- ✅ Text remains readable
- ✅ Buttons full-width on small screens
- ✅ No horizontal scroll

---

## Known Issues / Limitations

1. **Webhook Not Implemented (Story 3-02):**
   - Subscription status remains `pending` after payment
   - User won't gain premium access until webhook is built
   - Manual database update required for testing

   **Workaround for Testing:**
   ```sql
   UPDATE users 
   SET 
     role = 'premium',
     subscription_status = 'active',
     subscription_plan = 'monthly',
     stripe_subscription_id = 'sub_test_xxx'
   WHERE id = 'your-user-id';
   ```

2. **No Retry Logic:**
   - If Stripe API fails, user sees generic error
   - No automatic retry mechanism

3. **No Loading States:**
   - "Subscribe" button shows "Loading..." but no skeleton

---

## Troubleshooting

### Issue: "Missing STRIPE_SECRET_KEY"

**Solution:**
```bash
# Verify .env.local exists and has correct keys:
cat .env.local | grep STRIPE_SECRET_KEY

# If missing, copy from Stripe dashboard:
# https://dashboard.stripe.com/test/apikeys
```

---

### Issue: "Invalid price ID"

**Solution:**
```bash
# Verify price IDs in Stripe dashboard:
# https://dashboard.stripe.com/test/products

# Test price ID exists:
curl https://api.stripe.com/v1/prices/price_xxx \
  -u sk_test_your_key:
```

---

### Issue: "Checkout redirect fails"

**Solution:**
- Check browser console for errors
- Verify `NEXT_PUBLIC_APP_URL` in `.env.local`
- Check Stripe redirect URLs match:
  - Success: `{origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`
  - Cancel: `{origin}/checkout/cancel`

---

### Issue: Database table not found

**Solution:**
```bash
# Run migration:
npx supabase db reset

# Or manually apply:
psql -h localhost -d vibeengineer \
  -f supabase/migrations/20260228_add_pending_subscriptions.sql
```

---

## Next Steps After Testing

Once all tests pass:
1. **Story 3-02:** Implement Stripe Webhooks
   - Handle `checkout.session.completed` event
   - Update user role to `premium`
   - Activate subscription

2. **Story 3-03:** Implement Paywall Gate
   - Check subscription status before showing lessons
   - Show upgrade modal for free users

3. **Story 3-04:** Stripe Customer Portal
   - Allow users to manage subscriptions
   - Cancel, update payment method

---

## Test Summary Template

```
## Test Results — Story 3-01

**Date:** YYYY-MM-DD
**Tester:** Your Name
**Environment:** Local / Staging / Production

### Checklist
- [ ] Pricing page loads
- [ ] Monthly subscription flow works
- [ ] Annual subscription flow works
- [ ] Checkout cancellation works
- [ ] Error handling (not authenticated)
- [ ] Error handling (already subscribed)
- [ ] Database records created
- [ ] API route works
- [ ] Stripe dashboard shows sessions
- [ ] Mobile responsive
- [ ] Accessibility (keyboard nav)

### Issues Found
1. [Issue description]
2. [Issue description]

### Screenshots
[Attach screenshots of pricing page, success page, Stripe dashboard]

### Ready for Production?
- [ ] Yes
- [ ] No (blockers: ...)
```

---

**Last Updated:** 2026-02-28
