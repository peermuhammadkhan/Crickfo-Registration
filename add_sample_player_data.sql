-- Add realistic sample data for existing players
-- Update players with some sample statistics

-- Update Jack Hobs
UPDATE public.players 
SET 
  matches_played = 4,
  total_runs = 180,
  total_wickets = 3
WHERE name = 'Jack Hobs';

-- Update Ricky Ponting
UPDATE public.players 
SET 
  matches_played = 5,
  total_runs = 220,
  total_wickets = 1
WHERE name = 'Ricky Ponting';

-- Update Don Bradman
UPDATE public.players 
SET 
  matches_played = 3,
  total_runs = 280,
  total_wickets = 0
WHERE name = 'Don Bradman';

-- Update Len Hutton
UPDATE public.players 
SET 
  matches_played = 4,
  total_runs = 160,
  total_wickets = 2
WHERE name = 'Len Hutton';

-- Update Peter May
UPDATE public.players 
SET 
  matches_played = 3,
  total_runs = 140,
  total_wickets = 4
WHERE name = 'Peter May';

-- Recalculate averages for all players
UPDATE public.players 
SET 
  batting_average = CASE 
    WHEN matches_played > 0 THEN ROUND((total_runs::DECIMAL / matches_played), 2)
    ELSE 0 
  END,
  bowling_average = CASE 
    WHEN total_wickets > 0 THEN ROUND((total_runs::DECIMAL / total_wickets), 2)
    ELSE 0 
  END;

-- Add sample data for any other players that might exist
UPDATE public.players 
SET 
  matches_played = FLOOR(RANDOM() * 5) + 1,  -- Random between 1-5 matches
  total_runs = FLOOR(RANDOM() * 200) + 50,   -- Random between 50-250 runs
  total_wickets = FLOOR(RANDOM() * 8)        -- Random between 0-8 wickets
WHERE matches_played = 0 AND total_runs = 0 AND total_wickets = 0;

-- Recalculate averages for all players again
UPDATE public.players 
SET 
  batting_average = CASE 
    WHEN matches_played > 0 THEN ROUND((total_runs::DECIMAL / matches_played), 2)
    ELSE 0 
  END,
  bowling_average = CASE 
    WHEN total_wickets > 0 THEN ROUND((total_runs::DECIMAL / total_wickets), 2)
    ELSE 0 
  END;

-- Verify the updated data
SELECT 
  id, 
  name, 
  matches_played, 
  total_runs, 
  total_wickets, 
  batting_average, 
  bowling_average 
FROM public.players 
ORDER BY total_runs DESC;
