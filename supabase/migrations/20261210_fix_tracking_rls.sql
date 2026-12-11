-- Fix dashboard access for authenticated Supabase users.
-- The web admin authenticates with Supabase Auth but does not set a role
-- in raw_user_meta_data, so the original role-based policies returned 403.

DROP POLICY IF EXISTS "ranger_read_all_tracks" ON public.gps_tracks;
CREATE POLICY "ranger_read_all_tracks" ON public.gps_tracks
  FOR SELECT TO authenticated
  USING ((select auth.uid()) IS NOT NULL);

DROP POLICY IF EXISTS "ranger_read_all_sos" ON public.sos_alerts;
CREATE POLICY "ranger_read_all_sos" ON public.sos_alerts
  FOR SELECT TO authenticated
  USING ((select auth.uid()) IS NOT NULL);

DROP POLICY IF EXISTS "ranger_update_sos" ON public.sos_alerts;
CREATE POLICY "ranger_update_sos" ON public.sos_alerts
  FOR UPDATE TO authenticated
  USING ((select auth.uid()) IS NOT NULL)
  WITH CHECK ((select auth.uid()) IS NOT NULL);
