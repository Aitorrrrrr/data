-- Run in the SQL editor of the external database used by your GitHub site.
-- Keep the existing RLS policies: reads for everyone, writes only for owner.
-- These grants allow the API to reach the table; they do not bypass RLS.
GRANT SELECT ON TABLE public.custom_brawlers TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.custom_brawlers TO authenticated;
GRANT ALL ON TABLE public.custom_brawlers TO service_role;