-- Enhance players table with additional fields for cricket stats
ALTER TABLE public.players 
ADD COLUMN IF NOT EXISTS photo_url TEXT,
ADD COLUMN IF NOT EXISTS matches_played INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS total_runs INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS total_wickets INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS is_captain BOOLEAN DEFAULT false;

-- Add captain field to teams table
ALTER TABLE public.teams 
ADD COLUMN IF NOT EXISTS captain_id UUID REFERENCES public.players(id);

-- Create team stats view for quick access
CREATE OR REPLACE VIEW public.team_stats AS
SELECT 
  t.id,
  t.team_name,
  t.logo_url,
  t.captain_id,
  p.name as captain_name,
  COUNT(DISTINCT pl.id) as total_players,
  COALESCE(SUM(pl.matches_played), 0) as total_matches_played,
  COALESCE(SUM(pl.total_runs), 0) as total_runs,
  COALESCE(SUM(pl.total_wickets), 0) as total_wickets
FROM public.teams t
LEFT JOIN public.players p ON t.captain_id = p.id
LEFT JOIN public.players pl ON pl.team_id = t.id
GROUP BY t.id, t.team_name, t.logo_url, t.captain_id, p.name;

-- Enable RLS on the view
ALTER VIEW public.team_stats SET (security_invoker = true);

-- Add RLS policies for players
ALTER TABLE public.players ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Everyone can view players" ON public.players;
CREATE POLICY "Everyone can view players"
ON public.players FOR SELECT
USING (true);

CREATE POLICY "Anyone can insert players"
ON public.players FOR INSERT
WITH CHECK (true);

CREATE POLICY "Anyone can update players"
ON public.players FOR UPDATE
USING (true);

CREATE POLICY "Anyone can delete players"
ON public.players FOR DELETE
USING (true);

-- Add RLS policies for teams
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Everyone can view teams" ON public.teams;
CREATE POLICY "Everyone can view teams"
ON public.teams FOR SELECT
USING (true);

CREATE POLICY "Anyone can insert teams"
ON public.teams FOR INSERT
WITH CHECK (true);

CREATE POLICY "Anyone can update teams"
ON public.teams FOR UPDATE
USING (true);

CREATE POLICY "Anyone can delete teams"
ON public.teams FOR DELETE
USING (true);

-- Add RLS policies for institutions
ALTER TABLE public.institutions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Everyone can view institutions" ON public.institutions;
CREATE POLICY "Everyone can view institutions"
ON public.institutions FOR SELECT
USING (true);

CREATE POLICY "Anyone can insert institutions"
ON public.institutions FOR INSERT
WITH CHECK (true);

CREATE POLICY "Anyone can update institutions"
ON public.institutions FOR UPDATE
USING (true);

CREATE POLICY "Anyone can delete institutions"
ON public.institutions FOR DELETE
USING (true);
