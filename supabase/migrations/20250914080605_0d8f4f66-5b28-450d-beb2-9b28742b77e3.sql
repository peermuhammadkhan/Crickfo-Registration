-- Create admin users table for authentication
CREATE TABLE public.admin_users (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on admin_users
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Create policy for admin users to manage their own data
CREATE POLICY "Admin users can view their own data" 
ON public.admin_users 
FOR SELECT 
USING (auth.uid()::text = id::text);

-- Add missing columns to tournaments table if they don't exist
ALTER TABLE public.tournaments 
ADD COLUMN IF NOT EXISTS format TEXT DEFAULT 'League',
ADD COLUMN IF NOT EXISTS description TEXT;

-- Add missing columns to matches table if they don't exist  
ALTER TABLE public.matches 
ADD COLUMN IF NOT EXISTS match_type TEXT DEFAULT 'T20',
ADD COLUMN IF NOT EXISTS winner_team_id UUID,
ADD COLUMN IF NOT EXISTS margin TEXT,
ADD COLUMN IF NOT EXISTS top_scorer TEXT,
ADD COLUMN IF NOT EXISTS best_bowler TEXT,
ADD COLUMN IF NOT EXISTS team1_runs INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS team1_wickets INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS team1_overs DECIMAL DEFAULT 0,
ADD COLUMN IF NOT EXISTS team2_runs INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS team2_wickets INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS team2_overs DECIMAL DEFAULT 0;

-- Create tournament_teams junction table for many-to-many relationship
CREATE TABLE IF NOT EXISTS public.tournament_teams (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tournament_id UUID NOT NULL REFERENCES public.tournaments(id) ON DELETE CASCADE,
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(tournament_id, team_id)
);

-- Enable RLS on tournament_teams
ALTER TABLE public.tournament_teams ENABLE ROW LEVEL SECURITY;

-- Create policies for tournament_teams
CREATE POLICY "Everyone can view tournament teams" 
ON public.tournament_teams 
FOR SELECT 
USING (true);

-- Create trigger for updating updated_at on admin_users
CREATE TRIGGER update_admin_users_updated_at
BEFORE UPDATE ON public.admin_users
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert a default admin user (password: admin123)
INSERT INTO public.admin_users (email, password_hash, name)
VALUES ('admin@cricket.com', '$2b$10$rOZtCqMVxQ5hqGLQ5vQ5zOXYj4QJ8KqE4VZqVQ5hqGLQ5vQ5zOXY.', 'Cricket Admin')
ON CONFLICT (email) DO NOTHING;