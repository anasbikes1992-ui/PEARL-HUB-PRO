-- Migration for Phase 12 (Audit Phase 3): Booking Integrity
-- Enables strict Postgres-level validation against double bookings and race conditions.

-- 1. Enable btree_gist extension necessary for exclusion constraints on scalar + range types
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- 2. Add Exclusion Constraint to Bookings table
-- This prevents two bookings for the same property/vehicle from overlapping in their dates.
-- The scope is restricted to active or pending bookings.
ALTER TABLE public.bookings
  ADD CONSTRAINT prevent_double_bookings
  EXCLUDE USING gist (
    listing_id WITH =,
    daterange(check_in_date, check_out_date, '[)') WITH &&
  )
  WHERE (status IN ('confirmed', 'pending') AND listing_type IN ('stay', 'vehicle'));

-- 3. Create Ticket Holds table for Event checkouts
-- This allows users to lock specific seats temporarily (e.g., 15 minutes) while they complete checkout.
CREATE TABLE public.ticket_holds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events_listings(id) ON DELETE CASCADE,
  seat_index INTEGER NOT NULL,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '15 minutes'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- Prevent double-holds on the same seat
  UNIQUE(event_id, seat_index)
);

-- Enable RLS on Ticket Holds
ALTER TABLE public.ticket_holds ENABLE ROW LEVEL SECURITY;

-- Hold visibility: anyone can see current holds to render the venue seat map correctly
CREATE POLICY "Anyone can view active ticket holds" 
  ON public.ticket_holds FOR SELECT 
  TO anon, authenticated USING (expires_at > now());

-- Hold creation: users can hold a seat for themselves
CREATE POLICY "Users can create their own seat holds" 
  ON public.ticket_holds FOR INSERT 
  TO authenticated WITH CHECK (auth.uid() = user_id);

-- Hold deletion: users can release their own holds, or Admins can purge them
CREATE POLICY "Users can release their own seat holds" 
  ON public.ticket_holds FOR DELETE 
  TO authenticated USING (auth.uid() = user_id);

-- 4. Create an automatic purge function for expired holds
CREATE OR REPLACE FUNCTION purge_expired_ticket_holds()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  DELETE FROM public.ticket_holds WHERE expires_at <= now();
END;
$$;
