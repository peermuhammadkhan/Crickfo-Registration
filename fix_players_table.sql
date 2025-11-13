-- Add missing columns to players table for statistics
ALTER TABLE public.players 
ADD COLUMN IF NOT EXISTS matches_played INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS total_runs INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS total_wickets INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS batting_average DECIMAL(5,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS bowling_average DECIMAL(5,2) DEFAULT 0;

-- Update existing players with some sample data (you can modify these values)
UPDATE public.players 
SET 
  matches_played = COALESCE(matches_played, 0),
  total_runs = COALESCE(total_runs, 0),
  total_wickets = COALESCE(total_wickets, 0),
  batting_average = CASE 
    WHEN COALESCE(matches_played, 0) > 0 THEN COALESCE(total_runs, 0)::DECIMAL / matches_played
    ELSE 0 
  END,
  bowling_average = CASE 
    WHEN COALESCE(total_wickets, 0) > 0 THEN COALESCE(total_runs, 0)::DECIMAL / total_wickets
    ELSE 0 
  END;

-- Add some sample data for testing (optional - you can remove this if you don't want sample data)
UPDATE public.players 
SET 
  matches_played = 3,
  total_runs = 150,
  total_wickets = 5
WHERE name LIKE '%Test%' OR name LIKE '%Sample%';

-- Recalculate averages after updating the data
UPDATE public.players 
SET 
  batting_average = CASE 
    WHEN matches_played > 0 THEN total_runs::DECIMAL / matches_played
    ELSE 0 
  END,
  bowling_average = CASE 
    WHEN total_wickets > 0 THEN total_runs::DECIMAL / total_wickets
    ELSE 0 
  END;

-- Verify the changes
SELECT 
  id, 
  name, 
  matches_played, 
  total_runs, 
  total_wickets, 
  batting_average, 
  bowling_average 
FROM public.players 
LIMIT 5;
