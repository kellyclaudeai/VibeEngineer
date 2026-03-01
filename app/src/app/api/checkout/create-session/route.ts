import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe/client'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    // 1. Authenticate user
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    // 2. Parse request body
    const { priceId, planType } = await request.json()
    
    if (!priceId || !planType) {
      return NextResponse.json(
        { error: 'Missing required fields: priceId and planType' },
        { status: 400 }
      )
    }
    
    if (!['monthly', 'annual'].includes(planType)) {
      return NextResponse.json(
        { error: 'Invalid plan type. Must be "monthly" or "annual"' },
        { status: 400 }
      )
    }
    
    // 3. Check if user already has active subscription
    const { data: existingUser } = await supabase
      .from('users')
      .select('subscription_status, stripe_customer_id')
      .eq('id', user.id)
      .single()
    
    if (existingUser?.subscription_status === 'active') {
      return NextResponse.json(
        { error: 'You already have an active subscription' },
        { status: 400 }
      )
    }
    
    // 4. Get or create Stripe customer
    let stripeCustomerId: string
    
    if (existingUser?.stripe_customer_id) {
      stripeCustomerId = existingUser.stripe_customer_id
    } else {
      // Create new Stripe customer
      const customer = await stripe.customers.create({
        email: user.email!,
        metadata: {
          userId: user.id,
        },
      })
      
      stripeCustomerId = customer.id
      
      // Store customer ID in users table
      await supabase
        .from('users')
        .update({ stripe_customer_id: stripeCustomerId })
        .eq('id', user.id)
    }
    
    // 5. Create Stripe Checkout session
    const origin = request.headers.get('origin') || process.env.NEXT_PUBLIC_APP_URL
    
    const session = await stripe.checkout.sessions.create({
      customer: stripeCustomerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout/cancel`,
      metadata: {
        userId: user.id,
        planType: planType,
      },
      subscription_data: {
        metadata: {
          userId: user.id,
          planType: planType,
        },
      },
    })
    
    // 6. Store pending subscription in database
    await supabase.from('pending_subscriptions').insert({
      user_id: user.id,
      stripe_session_id: session.id,
      plan_type: planType,
      status: 'pending',
    })
    
    // 7. Return session URL
    return NextResponse.json({
      success: true,
      data: {
        sessionId: session.id,
        url: session.url,
      },
    })
    
  } catch (error: any) {
    console.error('Stripe session creation error:', error)
    return NextResponse.json(
      { 
        error: error.message || 'Failed to create checkout session',
        details: process.env.NODE_ENV === 'development' ? error : undefined,
      },
      { status: 500 }
    )
  }
}
