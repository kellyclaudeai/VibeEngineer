import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { stripe } from '@/lib/stripe/client'
import { supabaseAdmin } from '@/lib/supabase/admin'

/**
 * Stripe Webhook Handler
 * 
 * Handles subscription lifecycle events from Stripe:
 * - customer.subscription.created: Activate subscription after successful checkout
 * - customer.subscription.updated: Update subscription status (renewal, plan change)
 * - customer.subscription.deleted: Cancel subscription
 * - invoice.payment_failed: Mark subscription as past_due
 * 
 * Security: Verifies webhook signature to prevent fake events
 * Idempotency: Uses upsert to handle duplicate webhook events safely
 * 
 * @see https://stripe.com/docs/webhooks
 */

// Disable Next.js body parsing - we need raw body for signature verification
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  console.log('[Webhook] Received Stripe webhook')
  
  try {
    // 1. Get raw body and signature
    const body = await request.text()
    const signature = request.headers.get('stripe-signature')
    
    if (!signature) {
      console.error('[Webhook] Missing Stripe signature header')
      return NextResponse.json(
        { error: 'Missing stripe-signature header' },
        { status: 400 }
      )
    }
    
    // 2. Verify webhook signature (critical security step!)
    let event: Stripe.Event
    
    try {
      event = stripe.webhooks.constructEvent(
        body,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET!
      )
    } catch (err: any) {
      console.error('[Webhook] Signature verification failed:', err.message)
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 400 }
      )
    }
    
    console.log(`[Webhook] Event verified: ${event.type} (${event.id})`)
    
    // 3. Handle event
    try {
      switch (event.type) {
        case 'customer.subscription.created':
          await handleSubscriptionCreated(event.data.object as Stripe.Subscription)
          break
          
        case 'customer.subscription.updated':
          await handleSubscriptionUpdated(event.data.object as Stripe.Subscription)
          break
          
        case 'customer.subscription.deleted':
          await handleSubscriptionDeleted(event.data.object as Stripe.Subscription)
          break
          
        case 'invoice.payment_failed':
          await handlePaymentFailed(event.data.object as Stripe.Invoice)
          break
          
        default:
          console.log(`[Webhook] Unhandled event type: ${event.type}`)
      }
      
      // Always return 200 to acknowledge receipt (prevents Stripe retry loop)
      return NextResponse.json({ received: true }, { status: 200 })
      
    } catch (error: any) {
      console.error(`[Webhook] Handler error for ${event.type}:`, error)
      
      // Return 500 to trigger Stripe retry (up to 3 days)
      // This is correct for transient failures (database timeout, etc.)
      return NextResponse.json(
        { error: 'Webhook processing failed', eventId: event.id },
        { status: 500 }
      )
    }
    
  } catch (error: any) {
    console.error('[Webhook] Fatal error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * Handle subscription created event
 * Triggered when user completes Stripe Checkout
 * 
 * Actions:
 * - Update user with subscription details
 * - Set subscription_status = 'active' (or 'trialing')
 * - Set role = 'premium' (grants access)
 * - Mark pending_subscription as completed
 */
async function handleSubscriptionCreated(subscription: Stripe.Subscription) {
  const userId = subscription.metadata.userId
  const planType = subscription.metadata.planType
  
  if (!userId) {
    console.error('[Webhook] Missing userId in subscription metadata:', subscription.id)
    throw new Error('Missing userId in subscription metadata')
  }
  
  console.log(`[Webhook] Processing subscription.created for user ${userId}`)
  
  // Update user with subscription details
  const { error: userError } = await supabaseAdmin
    .from('users')
    .update({
      stripe_customer_id: subscription.customer as string,
      stripe_subscription_id: subscription.id,
      subscription_status: subscription.status, // 'active', 'trialing', etc.
      subscription_plan: planType || null,
      subscription_start_date: new Date(subscription.current_period_start * 1000).toISOString(),
      subscription_end_date: new Date(subscription.current_period_end * 1000).toISOString(),
      subscription_cancel_at: subscription.cancel_at 
        ? new Date(subscription.cancel_at * 1000).toISOString() 
        : null,
      role: 'premium', // Grant premium access
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId)
  
  if (userError) {
    console.error('[Webhook] Failed to update user:', userError)
    throw userError
  }
  
  // Mark pending subscription as completed
  const { error: pendingError } = await supabaseAdmin
    .from('pending_subscriptions')
    .update({
      status: 'completed',
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', userId)
    .eq('status', 'pending')
  
  if (pendingError) {
    console.warn('[Webhook] Failed to update pending subscription:', pendingError)
    // Non-critical error - subscription is still activated
  }
  
  console.log(`[Webhook] ✅ Subscription activated: ${subscription.id}`)
  console.log(`[Webhook] User ${userId} upgraded to premium (${subscription.status})`)
}

/**
 * Handle subscription updated event
 * Triggered on renewal, plan change, status change
 * 
 * Actions:
 * - Update subscription status (active, past_due, canceled, etc.)
 * - Update period dates
 * - Update cancel_at date if scheduled cancellation
 */
async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  console.log(`[Webhook] Processing subscription.updated: ${subscription.id}`)
  
  // Find user by stripe_subscription_id
  const { data: user, error: findError } = await supabaseAdmin
    .from('users')
    .select('id, role, subscription_status')
    .eq('stripe_subscription_id', subscription.id)
    .single()
  
  if (findError || !user) {
    console.error('[Webhook] User not found for subscription:', subscription.id)
    throw new Error(`User not found for subscription ${subscription.id}`)
  }
  
  // Determine role based on subscription status
  let newRole = user.role
  if (['active', 'trialing'].includes(subscription.status)) {
    newRole = 'premium'
  } else if (['canceled', 'unpaid', 'past_due'].includes(subscription.status)) {
    newRole = 'free'
  }
  
  // Update user with new subscription details
  const { error: updateError } = await supabaseAdmin
    .from('users')
    .update({
      subscription_status: subscription.status,
      subscription_start_date: new Date(subscription.current_period_start * 1000).toISOString(),
      subscription_end_date: new Date(subscription.current_period_end * 1000).toISOString(),
      subscription_cancel_at: subscription.cancel_at 
        ? new Date(subscription.cancel_at * 1000).toISOString() 
        : null,
      role: newRole,
      updated_at: new Date().toISOString(),
    })
    .eq('id', user.id)
  
  if (updateError) {
    console.error('[Webhook] Failed to update subscription:', updateError)
    throw updateError
  }
  
  console.log(`[Webhook] ✅ Subscription updated: ${subscription.id}`)
  console.log(`[Webhook] Status: ${subscription.status}, Role: ${newRole}`)
}

/**
 * Handle subscription deleted event
 * Triggered when subscription is canceled (immediately or at period end)
 * 
 * Actions:
 * - Set subscription_status = 'canceled'
 * - Set role = 'free' (revoke premium access)
 * - Keep subscription data for record keeping
 */
async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  console.log(`[Webhook] Processing subscription.deleted: ${subscription.id}`)
  
  // Find user by stripe_subscription_id
  const { data: user, error: findError } = await supabaseAdmin
    .from('users')
    .select('id')
    .eq('stripe_subscription_id', subscription.id)
    .single()
  
  if (findError || !user) {
    console.error('[Webhook] User not found for subscription:', subscription.id)
    throw new Error(`User not found for subscription ${subscription.id}`)
  }
  
  // Update user - revoke premium access
  const { error: updateError } = await supabaseAdmin
    .from('users')
    .update({
      subscription_status: 'canceled',
      role: 'free', // Revoke premium access
      updated_at: new Date().toISOString(),
    })
    .eq('id', user.id)
  
  if (updateError) {
    console.error('[Webhook] Failed to cancel subscription:', updateError)
    throw updateError
  }
  
  console.log(`[Webhook] ✅ Subscription canceled: ${subscription.id}`)
  console.log(`[Webhook] User ${user.id} downgraded to free`)
}

/**
 * Handle payment failed event
 * Triggered when subscription payment fails (card declined, etc.)
 * 
 * Actions:
 * - Set subscription_status = 'past_due'
 * - Keep role = 'premium' temporarily (Stripe retries for ~2 weeks)
 * - User should see "Payment failed - update payment method" banner
 */
async function handlePaymentFailed(invoice: Stripe.Invoice) {
  console.log(`[Webhook] Processing invoice.payment_failed: ${invoice.id}`)
  
  if (!invoice.subscription) {
    console.log('[Webhook] Invoice not associated with subscription, skipping')
    return
  }
  
  // Find user by stripe_subscription_id
  const { data: user, error: findError } = await supabaseAdmin
    .from('users')
    .select('id')
    .eq('stripe_subscription_id', invoice.subscription as string)
    .single()
  
  if (findError || !user) {
    console.error('[Webhook] User not found for subscription:', invoice.subscription)
    throw new Error(`User not found for subscription ${invoice.subscription}`)
  }
  
  // Mark subscription as past_due
  const { error: updateError } = await supabaseAdmin
    .from('users')
    .update({
      subscription_status: 'past_due',
      updated_at: new Date().toISOString(),
    })
    .eq('id', user.id)
  
  if (updateError) {
    console.error('[Webhook] Failed to mark subscription past_due:', updateError)
    throw updateError
  }
  
  console.log(`[Webhook] ✅ Subscription marked past_due: ${invoice.subscription}`)
  console.log(`[Webhook] User ${user.id} should update payment method`)
  
  // TODO: Send email notification to user about failed payment
  // This would be implemented in a future story
}
