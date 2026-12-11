-- ============================================
-- BUTHAK TRACKER - SUPABASE MIGRATION
-- Add GPS tracking & SOS tables + registration updates
-- Generated: 2026-12-09
-- ============================================

-- 1. Update registrations table with check-in/out & last known location
ALTER TABLE public.registrations 
ADD COLUMN IF NOT EXISTS checked_in_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS checked_out_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS last_known_lat DOUBLE PRECISION,
ADD COLUMN IF NOT EXISTS last_known_lng DOUBLE PRECISION,
ADD COLUMN IF NOT EXISTS last_location_at TIMESTAMPTZ;

-- 2. GPS Tracks table - stores location points from mobile app
CREATE TABLE IF NOT EXISTS public.gps_tracks (
  id BIGSERIAL PRIMARY KEY,
  registration_id TEXT NOT NULL REFERENCES public.registrations(booking_code) ON DELETE CASCADE,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  alt DOUBLE PRECISION,
  accuracy DOUBLE PRECISION,
  speed DOUBLE PRECISION,
  heading DOUBLE PRECISION,
  recorded_at TIMESTAMPTZ NOT NULL,
  synced_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gps_tracks_reg_time ON public.gps_tracks (registration_id, recorded_at);

ALTER TABLE public.gps_tracks ENABLE ROW LEVEL SECURITY;

-- 3. SOS Alerts table - emergency alerts from mobile app
CREATE TABLE IF NOT EXISTS public.sos_alerts (
  id BIGSERIAL PRIMARY KEY,
  registration_id TEXT NOT NULL REFERENCES public.registrations(booking_code) ON DELETE CASCADE,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  message TEXT,
  acknowledged_by TEXT,
  acknowledged_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sos_alerts_reg_time ON public.sos_alerts (registration_id, created_at DESC);

ALTER TABLE public.sos_alerts ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies for gps_tracks
-- Pendaki can insert own tracks (via mobile app with anon key)
DROP POLICY IF EXISTS "pendaki_insert_own_tracks" ON public.gps_tracks;
CREATE POLICY "pendaki_insert_own_tracks" ON public.gps_tracks 
  FOR INSERT TO anon, authenticated
  WITH CHECK (true);  -- Mobile app uses anon key, validation happens in app

-- Ranger/Admin can read all tracks
DROP POLICY IF EXISTS "ranger_read_all_tracks" ON public.gps_tracks;
CREATE POLICY "ranger_read_all_tracks" ON public.gps_tracks 
  FOR SELECT TO authenticated
  USING (
    (select auth.uid()) is not null
  );

-- 5. RLS Policies for sos_alerts
-- Pendaki can insert own SOS alerts
DROP POLICY IF EXISTS "pendaki_insert_own_sos" ON public.sos_alerts;
CREATE POLICY "pendaki_insert_own_sos" ON public.sos_alerts 
  FOR INSERT TO anon, authenticated
  WITH CHECK (true);  -- Mobile app uses anon key

-- Ranger/Admin can read all SOS alerts
DROP POLICY IF EXISTS "ranger_read_all_sos" ON public.sos_alerts;
CREATE POLICY "ranger_read_all_sos" ON public.sos_alerts 
  FOR SELECT TO authenticated
  USING (
    (select auth.uid()) is not null
  );

-- Ranger/Admin can update SOS (acknowledge)
DROP POLICY IF EXISTS "ranger_update_sos" ON public.sos_alerts;
CREATE POLICY "ranger_update_sos" ON public.sos_alerts 
  FOR UPDATE TO authenticated
  USING (
    (select auth.uid()) is not null
  );

-- 6. Grant permissions
GRANT SELECT, INSERT ON public.gps_tracks TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.sos_alerts TO anon, authenticated;

-- 7. Optional: Realtime publication (for live dashboard)
-- ALTER PUBLICATION supabase_realtime ADD TABLE public.gps_tracks;
-- ALTER PUBLICATION supabase_realtime ADD TABLE public.sos_alerts;
