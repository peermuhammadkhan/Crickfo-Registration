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