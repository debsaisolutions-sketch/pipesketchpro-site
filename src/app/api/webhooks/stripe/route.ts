export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { serviceRestHeaders } from '@/lib/supabase'
import {
  OnboardingError,
  onboardPayingCustomer,
  revokeStandaloneAccessByEmail,
} from '@/lib/pspOnboarding'

export async function POST(req: NextRequest) {
  const stripeSecretKey = process.env.STRIPE_SECRET_KEY
  const webhookSecret = process.env.STRIPE_PSP_WEBHOOK_SECRET

  if (!stripeSecretKey || !webhookSecret) {
    console.error('[psp-webhook] Missing STRIPE_SECRET_KEY or STRIPE_PSP_WEBHOOK_SECRET')
    return NextResponse.json({ error: 'Server configuration error' }, { status: 500 })
  }

  let serviceHeaders: Record<string, string>
  try {
    serviceHeaders = serviceRestHeaders({ 'Content-Type': 'application/json' })
  } catch {
    console.error('[psp-webhook] SUPABASE_SERVICE_ROLE_KEY is not set')
    return NextResponse.json({ error: 'Server configuration error' }, { status: 500 })
  }

  const stripe = new Stripe(stripeSecretKey, { apiVersion: '2024-06-20' })
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')

  if (!sig) {
    return NextResponse.json({ error: 'Missing stripe-signature' }, { status: 400 })
  }

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret)
  } catch {
    console.error('[psp-webhook] Signature verification failed')
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session
    const email = session.customer_email || session.customer_details?.email

    if (!email) {
      console.error('[psp-webhook] No email on session:', event.id)
      return NextResponse.json({ received: true })
    }

    console.log('[psp-webhook] Processing standalone purchase')

    try {
      await onboardPayingCustomer(email, serviceHeaders)
    } catch (err) {
      const message = err instanceof OnboardingError ? err.message : 'Onboarding failed'
      console.error('[psp-webhook] Onboarding failed:', message)
      return NextResponse.json({ error: 'Onboarding failed' }, { status: 500 })
    }
  }

  if (event.type === 'customer.subscription.deleted') {
    const subscription = event.data.object as Stripe.Subscription
    const customerId = subscription.customer as string

    if (customerId) {
      try {
        const customerRes = await stripe.customers.retrieve(customerId)
        const customerEmail = (customerRes as Stripe.Customer).email

        if (customerEmail) {
          await revokeStandaloneAccessByEmail(customerEmail, serviceHeaders)
          console.log('[psp-webhook] psp_standalone=false on cancellation for matched user')
        }
      } catch (err) {
        const message = err instanceof OnboardingError ? err.message : 'Cancellation update failed'
        console.error('[psp-webhook] Cancellation handling failed:', message)
        return NextResponse.json({ error: 'Cancellation update failed' }, { status: 500 })
      }
    }
  }

  return NextResponse.json({ received: true })
}
