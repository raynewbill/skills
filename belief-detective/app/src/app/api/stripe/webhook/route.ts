import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { createServiceSupabaseClient } from '@/lib/supabase/server'
import type Stripe from 'stripe'

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')!

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  const supabase = createServiceSupabaseClient()

  // Idempotency check
  const { data: existing } = await supabase
    .from('stripe_events')
    .select('stripe_event_id')
    .eq('stripe_event_id', event.id)
    .single()

  if (existing) return NextResponse.json({ received: true })

  await supabase.from('stripe_events').insert({ stripe_event_id: event.id, event_type: event.type })

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session
      const clerkUserId = session.metadata?.clerkUserId
      const tier = session.metadata?.tier as 'premium' | 'lifetime'
      if (!clerkUserId || !tier) break

      await supabase.from('users').update({
        subscription_tier: tier,
        subscription_status: 'active',
        stripe_subscription_id: session.subscription as string | null,
      }).eq('clerk_user_id', clerkUserId)
      break
    }

    case 'customer.subscription.updated': {
      const sub = event.data.object as Stripe.Subscription
      const customer = await stripe.customers.retrieve(sub.customer as string)
      if (customer.deleted) break
      const clerkUserId = (customer as Stripe.Customer).metadata?.clerkUserId
      if (!clerkUserId) break

      await supabase.from('users').update({
        subscription_status: sub.status,
      }).eq('clerk_user_id', clerkUserId)
      break
    }

    case 'customer.subscription.deleted': {
      const sub = event.data.object as Stripe.Subscription
      const customer = await stripe.customers.retrieve(sub.customer as string)
      if (customer.deleted) break
      const clerkUserId = (customer as Stripe.Customer).metadata?.clerkUserId
      if (!clerkUserId) break

      await supabase.from('users').update({
        subscription_tier: 'free',
        subscription_status: 'inactive',
        stripe_subscription_id: null,
      }).eq('clerk_user_id', clerkUserId)
      break
    }

    case 'invoice.payment_failed': {
      const invoice = event.data.object as Stripe.Invoice
      if (!invoice.customer) break
      const customer = await stripe.customers.retrieve(invoice.customer as string)
      if (customer.deleted) break
      const clerkUserId = (customer as Stripe.Customer).metadata?.clerkUserId
      if (!clerkUserId) break

      await supabase.from('users').update({
        subscription_status: 'past_due',
      }).eq('clerk_user_id', clerkUserId)
      break
    }
  }

  return NextResponse.json({ received: true })
}
