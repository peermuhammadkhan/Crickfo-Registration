-- Ensure RLS enabled and allow SELECT on teams and institutions
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.institutions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Everyone can view teams" ON public.teams;
CREATE POLICY "Everyone can view teams"
ON public.teams FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Everyone can view institutions" ON public.institutions;
CREATE POLICY "Everyone can view institutions"
ON public.institutions FOR SELECT
USING (true);

