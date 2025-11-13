-- Enable RLS on tournament_groups and tournament_group_teams
ALTER TABLE public.tournament_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tournament_group_teams ENABLE ROW LEVEL SECURITY;

-- Drop any existing policies to avoid duplicates
DROP POLICY IF EXISTS "Anyone can view tournament groups" ON public.tournament_groups;
DROP POLICY IF EXISTS "Anon can insert tournament groups" ON public.tournament_groups;
DROP POLICY IF EXISTS "Anon can update tournament groups" ON public.tournament_groups;
DROP POLICY IF EXISTS "Anon can delete tournament groups" ON public.tournament_groups;

DROP POLICY IF EXISTS "Anyone can view tournament group teams" ON public.tournament_group_teams;
DROP POLICY IF EXISTS "Anon can insert tournament group teams" ON public.tournament_group_teams;
DROP POLICY IF EXISTS "Anon can update tournament group teams" ON public.tournament_group_teams;
DROP POLICY IF EXISTS "Anon can delete tournament group teams" ON public.tournament_group_teams;

-- Create permissive policies for tournament_groups (same pattern as tournaments and matches)
CREATE POLICY "Anyone can view tournament groups" 
ON public.tournament_groups FOR SELECT USING (true);

CREATE POLICY "Anon can insert tournament groups" 
ON public.tournament_groups FOR INSERT WITH CHECK (true);

CREATE POLICY "Anon can update tournament groups" 
ON public.tournament_groups FOR UPDATE USING (true);

CREATE POLICY "Anon can delete tournament groups" 
ON public.tournament_groups FOR DELETE USING (true);

-- Create permissive policies for tournament_group_teams
CREATE POLICY "Anyone can view tournament group teams" 
ON public.tournament_group_teams FOR SELECT USING (true);

CREATE POLICY "Anon can insert tournament group teams" 
ON public.tournament_group_teams FOR INSERT WITH CHECK (true);

CREATE POLICY "Anon can update tournament group teams" 
ON public.tournament_group_teams FOR UPDATE USING (true);

CREATE POLICY "Anon can delete tournament group teams" 
ON public.tournament_group_teams FOR DELETE USING (true);

-- Ensure realtime continues to work
ALTER TABLE public.tournament_groups REPLICA IDENTITY FULL;
ALTER TABLE public.tournament_group_teams REPLICA IDENTITY FULL;

