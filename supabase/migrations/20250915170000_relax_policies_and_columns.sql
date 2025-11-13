-- Ensure required columns exist on tournaments
ALTER TABLE public.tournaments 
  ADD COLUMN IF NOT EXISTS location TEXT,
  ADD COLUMN IF NOT EXISTS number_of_teams INTEGER;

-- Ensure created_at exists with default if missing
ALTER TABLE public.tournaments 
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now();
ALTER TABLE public.matches 
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now();

-- Enable RLS (if not already) and relax write policies for anon for this admin panel
ALTER TABLE public.tournaments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;

-- Drop restrictive policies if they exist to avoid duplicates
DROP POLICY IF EXISTS "Admin users can create tournaments" ON public.tournaments;
DROP POLICY IF EXISTS "Admin users can update tournaments" ON public.tournaments;
DROP POLICY IF EXISTS "Admin users can delete tournaments" ON public.tournaments;
DROP POLICY IF EXISTS "Everyone can view tournaments" ON public.tournaments;

DROP POLICY IF EXISTS "Admin users can create matches" ON public.matches;
DROP POLICY IF EXISTS "Admin users can update matches" ON public.matches;
DROP POLICY IF EXISTS "Admin users can delete matches" ON public.matches;
DROP POLICY IF EXISTS "Everyone can view matches" ON public.matches;

-- Create permissive policies for this app environment
CREATE POLICY "Anyone can view tournaments" 
ON public.tournaments FOR SELECT USING (true);

CREATE POLICY "Anon can insert tournaments" 
ON public.tournaments FOR INSERT WITH CHECK (true);

CREATE POLICY "Anon can update tournaments" 
ON public.tournaments FOR UPDATE USING (true);

CREATE POLICY "Anon can delete tournaments" 
ON public.tournaments FOR DELETE USING (true);

CREATE POLICY "Anyone can view matches" 
ON public.matches FOR SELECT USING (true);

CREATE POLICY "Anon can insert matches" 
ON public.matches FOR INSERT WITH CHECK (true);

CREATE POLICY "Anon can update matches" 
ON public.matches FOR UPDATE USING (true);

CREATE POLICY "Anon can delete matches" 
ON public.matches FOR DELETE USING (true);

-- Ensure realtime continues to work
ALTER TABLE public.tournaments REPLICA IDENTITY FULL;
ALTER TABLE public.matches REPLICA IDENTITY FULL;

