/**
 * Stripe Webhook Tests
 * 
 * Tests webhook signature verification and event handlers
 */

import { POST } from '../route'
import { NextRequest } from 'next/server'
import Stripe from 'stripe'

// Mock dependencies
jest.mock('@/lib/stripe/client', () => ({
  stripe: {
    webhooks: {
      constructEvent: jest.fn(),
    },
  },
}))

jest.mock('@/lib/supabase/admin', () => ({
  supabaseAdmin: {
    from: jest.fn(() => ({
      update: jest.fn(() => ({
        eq: jest.fn(() => ({
          eq: jest.fn(() => Promise.resolve({ error: null })),
          single: jest.fn(() => Promise.resolve({ data: { id: 'user-123', role: 'free' }, error: null })),
        })),
      })),
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          single: jest.fn(() => Promise.resolve({ data: { id: 'user-123', role: 'free' }, error: null })),
        })),
      })),
    })),
  },
}))

describe('POST /api/webhooks/stripe', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('Security', () => {
    it('returns 400 if signature header is missing', async () => {
      const request = new NextRequest('http://localhost:3000/api/webhooks/stripe', {
        method: 'POST',
        body: JSON.stringify({ type: 'customer.subscription.created' }),
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.error).toContain('Missing stripe-signature')
    })

    it('returns 400 if signature verification fails', async () => {
      const { stripe } = require('@/lib/stripe/client')
      stripe.webhooks.constructEvent.mockImplementation(() => {
        throw new Error('Invalid signature')
      })

      const request = new NextRequest('http://localhost:3000/api/webhooks/stripe', {
        method: 'POST',
        headers: {
          'stripe-signature': 'invalid-signature',
        },
        body: JSON.stringify({ type: 'customer.subscription.created' }),
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.error).toBe('Invalid signature')
    })
  })

  describe('Event Handling', () => {
    it('handles subscription.created event', async () => {
      const { stripe } = require('@/lib/stripe/client')
      const mockSubscription: Partial<Stripe.Subscription> = {
        id: 'sub_123',
        customer: 'cus_123',
        status: 'active',
        metadata: {
          userId: 'user-123',
          planType: 'monthly',
        },
        current_period_start: 1703260800,
        current_period_end: 1705852800,
        cancel_at: null,
      }

      stripe.webhooks.constructEvent.mockReturnValue({
        id: 'evt_123',
        type: 'customer.subscription.created',
        data: {
          object: mockSubscription,
        },
      })

      const request = new NextRequest('http://localhost:3000/api/webhooks/stripe', {
        method: 'POST',
        headers: {
          'stripe-signature': 'valid-signature',
        },
        body: JSON.stringify({}),
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.received).toBe(true)
    })

    it('handles subscription.updated event', async () => {
      const { stripe } = require('@/lib/stripe/client')
      const mockSubscription: Partial<Stripe.Subscription> = {
        id: 'sub_123',
        customer: 'cus_123',
        status: 'active',
        current_period_start: 1703260800,
        current_period_end: 1705852800,
        cancel_at: null,
      }

      stripe.webhooks.constructEvent.mockReturnValue({
        id: 'evt_124',
        type: 'customer.subscription.updated',
        data: {
          object: mockSubscription,
        },
      })

      const request = new NextRequest('http://localhost:3000/api/webhooks/stripe', {
        method: 'POST',
        headers: {
          'stripe-signature': 'valid-signature',
        },
        body: JSON.stringify({}),
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.received).toBe(true)
    })

    it('handles subscription.deleted event', async () => {
      const { stripe } = require('@/lib/stripe/client')
      const mockSubscription: Partial<Stripe.Subscription> = {
        id: 'sub_123',
        customer: 'cus_123',
        status: 'canceled',
      }

      stripe.webhooks.constructEvent.mockReturnValue({
        id: 'evt_125',
        type: 'customer.subscription.deleted',
        data: {
          object: mockSubscription,
        },
      })

      const request = new NextRequest('http://localhost:3000/api/webhooks/stripe', {
        method: 'POST',
        headers: {
          'stripe-signature': 'valid-signature',
        },
        body: JSON.stringify({}),
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.received).toBe(true)
    })

    it('handles invoice.payment_failed event', async () => {
      const { stripe } = require('@/lib/stripe/client')
      const mockInvoice: Partial<Stripe.Invoice> = {
        id: 'in_123',
        subscription: 'sub_123',
        customer: 'cus_123',
      }

      stripe.webhooks.constructEvent.mockReturnValue({
        id: 'evt_126',
        type: 'invoice.payment_failed',
        data: {
          object: mockInvoice,
        },
      })

      const request = new NextRequest('http://localhost:3000/api/webhooks/stripe', {
        method: 'POST',
        headers: {
          'stripe-signature': 'valid-signature',
        },
        body: JSON.stringify({}),
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.received).toBe(true)
    })

    it('logs unhandled event types', async () => {
      const { stripe } = require('@/lib/stripe/client')
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation()

      stripe.webhooks.constructEvent.mockReturnValue({
        id: 'evt_127',
        type: 'customer.created',
        data: {
          object: {},
        },
      })

      const request = new NextRequest('http://localhost:3000/api/webhooks/stripe', {
        method: 'POST',
        headers: {
          'stripe-signature': 'valid-signature',
        },
        body: JSON.stringify({}),
      })

      const response = await POST(request)

      expect(response.status).toBe(200)
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Unhandled event type: customer.created')
      )

      consoleSpy.mockRestore()
    })
  })

  describe('Error Handling', () => {
    it('returns 500 if database update fails', async () => {
      const { stripe } = require('@/lib/stripe/client')
      const { supabaseAdmin } = require('@/lib/supabase/admin')

      // Mock database error
      supabaseAdmin.from.mockReturnValue({
        update: jest.fn(() => ({
          eq: jest.fn(() => Promise.resolve({ error: { message: 'Database error' } })),
        })),
        select: jest.fn(() => ({
          eq: jest.fn(() => ({
            single: jest.fn(() => Promise.resolve({ data: { id: 'user-123' }, error: null })),
          })),
        })),
      })

      const mockSubscription: Partial<Stripe.Subscription> = {
        id: 'sub_123',
        customer: 'cus_123',
        status: 'active',
        metadata: {
          userId: 'user-123',
          planType: 'monthly',
        },
        current_period_start: 1703260800,
        current_period_end: 1705852800,
      }

      stripe.webhooks.constructEvent.mockReturnValue({
        id: 'evt_128',
        type: 'customer.subscription.created',
        data: {
          object: mockSubscription,
        },
      })

      const request = new NextRequest('http://localhost:3000/api/webhooks/stripe', {
        method: 'POST',
        headers: {
          'stripe-signature': 'valid-signature',
        },
        body: JSON.stringify({}),
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(500)
      expect(data.error).toBe('Webhook processing failed')
    })
  })
})
