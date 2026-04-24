import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { stripe, STRIPE_PRICES } from '@/lib/stripe'
import { createServiceSupabaseClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { tier } = await req.json() as { tier: 'premium' | 'lifetime' }
  if (!['premium', 'lifetime'].includes(tier)) {
    return NextResponse.json({ error: 'Invalid tier' }, { status: 400 })
  }

  const supabase = createServiceSupabaseClient()
  const { data: dbUser } = await supabase
    .from('users')
    .select('id, email, stripe_customer_id')
    .eq('clerk_user_id', userId)
    .single()

  if (!dbUser) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  // Get or create Stripe customer
  let customerId = dbUser.stripe_customer_id
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: dbUser.email,
      metadata: { clerkUserId: userId },
    })
    customerId = customer.id
    await supabase
      .from('users')
      .update({ stripe_customer_id: customerId })
      .eq('id', dbUser.id)
  }

  const priceId = tier === 'premium' ? STRIPE_PRICES.PREMIUM_MONTHLY : STRIPE_PRICES.LIFETIME
  const mode = tier === 'premium' ? 'subscription' : 'payment'
  const appUrl = process.env.NEXT_PUBLIC_APP_URL

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    mode,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${appUrl}/dashboard?upgrade=success`,
    cancel_url: `${appUrl}/settings`,
    metadata: { clerkUserId: userId, tier },
  })

  return NextResponse.json({ url: session.url })
}
