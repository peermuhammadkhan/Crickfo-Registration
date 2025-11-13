-- Fix RLS policies for tournaments to allow admin users to create/update/delete
DROP POLICY IF EXISTS "Everyone can view tournaments" ON public.tournaments;
CREATE POLICY "Everyone can view tournaments" 
ON public.tournaments 
FOR SELECT 
USING (true);

CREATE POLICY "Admin users can create tournaments" 
ON public.tournaments 
FOR INSERT 
WITH CHECK (auth.uid() IN (SELECT id FROM public.admin_users));

CREATE POLICY "Admin users can update tournaments" 
ON public.tournaments 
FOR UPDATE 
USING (auth.uid() IN (SELECT id FROM public.admin_users));

CREATE POLICY "Admin users can delete tournaments" 
ON public.tournaments 
FOR DELETE 
USING (auth.uid() IN (SELECT id FROM public.admin_users));

-- Fix RLS policies for matches to allow admin users to create/update/delete
DROP POLICY IF EXISTS "Everyone can view matches" ON public.matches;
CREATE POLICY "Everyone can view matches" 
ON public.matches 
FOR SELECT 
USING (true);

CREATE POLICY "Admin users can create matches" 
ON public.matches 
FOR INSERT 
WITH CHECK (auth.uid() IN (SELECT id FROM public.admin_users));

CREATE POLICY "Admin users can update matches" 
ON public.matches 
FOR UPDATE 
USING (auth.uid() IN (SELECT id FROM public.admin_users));

CREATE POLICY "Admin users can delete matches" 
ON public.matches 
FOR DELETE 
USING (auth.uid() IN (SELECT id FROM public.admin_users));

-- Fix RLS policies for tournament_teams
DROP POLICY IF EXISTS "Everyone can view tournament teams" ON public.tournament_teams;
CREATE POLICY "Everyone can view tournament teams" 
ON public.tournament_teams 
FOR SELECT 
USING (true);

CREATE POLICY "Admin users can create tournament teams" 
ON public.tournament_teams 
FOR INSERT 
WITH CHECK (auth.uid() IN (SELECT id FROM public.admin_users));

CREATE POLICY "Admin users can update tournament teams" 
ON public.tournament_teams 
FOR UPDATE 
USING (auth.uid() IN (SELECT id FROM public.admin_users));

CREATE POLICY "Admin users can delete tournament teams" 
ON public.tournament_teams 
FOR DELETE 
USING (auth.uid() IN (SELECT id FROM public.admin_users));

-- Add foreign key constraints for better data integrity
ALTER TABLE public.matches 
ADD CONSTRAINT matches_team1_id_fkey 
FOREIGN KEY (team1_id) REFERENCES public.teams(id) ON DELETE CASCADE;

ALTER TABLE public.matches 
ADD CONSTRAINT matches_team2_id_fkey 
FOREIGN KEY (team2_id) REFERENCES public.teams(id) ON DELETE CASCADE;

ALTER TABLE public.matches 
ADD CONSTRAINT matches_winner_team_id_fkey 
FOREIGN KEY (winner_team_id) REFERENCES public.teams(id) ON DELETE SET NULL;

ALTER TABLE public.matches 
ADD CONSTRAINT matches_tournament_id_fkey 
FOREIGN KEY (tournament_id) REFERENCES public.tournaments(id) ON DELETE CASCADE;

ALTER TABLE public.tournament_teams 
ADD CONSTRAINT tournament_teams_tournament_id_fkey 
FOREIGN KEY (tournament_id) REFERENCES public.tournaments(id) ON DELETE CASCADE;

ALTER TABLE public.tournament_teams 
ADD CONSTRAINT tournament_teams_team_id_fkey 
FOREIGN KEY (team_id) REFERENCES public.teams(id) ON DELETE CASCADE;

-- Enable realtime for dashboard updates
ALTER TABLE public.tournaments REPLICA IDENTITY FULL;
ALTER TABLE public.matches REPLICA IDENTITY FULL;
ALTER TABLE public.teams REPLICA IDENTITY FULL;

-- Add tables to realtime publication
ALTER PUBLICATION supabase_realtime ADD TABLE public.tournaments;
ALTER PUBLICATION supabase_realtime ADD TABLE public.matches;
ALTER PUBLICATION supabase_realtime ADD TABLE public.teams;