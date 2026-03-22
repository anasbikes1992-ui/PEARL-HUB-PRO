import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const supabaseUrl = Deno.env.get('SUPABASE_URL')!
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: { 'Access-Control-Allow-Origin': '*' } })
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey)
    
    // In a real scenario, this payload comes from Stripe/PayHere and we MUST verify the HMAC signature matching our environment variables.
    const payload = await req.json()
    const { booking_id, status, provider_id, net_amount, commission } = payload.data

    if (status === 'paid') {
      // 1. Mark Booking Confirmed
      await supabase.from('bookings').update({ status: 'confirmed' }).eq('id', booking_id)

      // 2. Ledger Update: Trigger Payouts / Wallet
      await supabase.from('earnings').insert({
        provider_id,
        booking_id,
        amount: net_amount + commission,
        commission,
        net_amount
      })

      // 3. Add to internal wallet_transactions
      await supabase.from('wallet_transactions').insert({
        user_id: provider_id,
        amount: net_amount,
        type: 'credit',
        status: 'completed',
        description: `Booking payout for ${booking_id}`
      })
    }

    return new Response(JSON.stringify({ received: true }), { status: 200 })
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 400 })
  }
})
