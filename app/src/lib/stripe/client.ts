import Stripe from 'stripe'

// Lazy-load Stripe client to avoid build-time errors when env vars are not set
let _stripe: Stripe | null = null

function getStripeClient(): Stripe {
  if (_stripe) {
    return _stripe
  }
  
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error(
      'Missing STRIPE_SECRET_KEY environment variable. ' +
      'Please add it to your .env.local file.'
    )
  }

  _stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: '2026-02-25.clover',
    typescript: true,
  })

  return _stripe
}

// Export a getter function instead of the instance
export const stripe = new Proxy({} as Stripe, {
  get(_target, prop) {
    const client = getStripeClient()
    const value = (client as any)[prop]
    return typeof value === 'function' ? value.bind(client) : value
  },
})
