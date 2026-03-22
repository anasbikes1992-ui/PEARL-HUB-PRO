import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY')
const supabaseUrl = Deno.env.get('SUPABASE_URL')!
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

serve(async (req) => {
  // CORS Preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' } })
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey)
    const { listing_id, listing_type, amount, currency, metadata } = await req.json()

    // 1. Verify Authentication
    const authHeader = req.headers.get('Authorization')!
    const token = authHeader.replace('Bearer ', '')
    const { data: { user } } = await supabase.auth.getUser(token)

    if (!user) throw new Error('Unauthorized')

    // 2. Insert Pending Booking
    const { data: booking, error: bookingError } = await supabase
      .from('bookings')
      .insert({
        user_id: user.id,
        listing_id,
        listing_type,
        total_amount: amount,
        currency,
        status: 'pending',
        check_in_date: metadata.check_in_date,
        check_out_date: metadata.check_out_date
      })
      .select()
      .single()

    if (bookingError) throw new Error(`Booking Conflict: ${bookingError.message}`)

    // 3. Generate Stripe / PayHere Mock Session URI
    // In a real integration, we call stripe.checkout.sessions.create()
    const session_url = `https://checkout.sandbox.stripe.com/pay/${booking.id}`

    return new Response(
      JSON.stringify({ session_url, booking_id: booking.id }),
      { headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }, status: 200 },
    )
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
      status: 400,
    })
  }
})
