-- Test queries to check your tournament data
-- Run these in your Supabase SQL Editor

-- 1. Check if you have tournament teams for this tournament
SELECT 
  tt.team_id, 
  t.team_name,
  tt.tournament_id
FROM tournament_teams tt 
JOIN teams t ON t.id = tt.team_id 
WHERE tt.tournament_id = 'ffd75bb2-6255-4363-9f61-426d7752e6a1';

-- 2. Check all teams in your database
SELECT id, team_name FROM teams LIMIT 10;

-- 3. Check all tournament_teams entries
SELECT * FROM tournament_teams LIMIT 10;

-- 4. Test the standings function directly
SELECT * FROM calculate_tournament_standings('ffd75bb2-6255-4363-9f61-426d7752e6a1');

-- 5. Manual standings calculation (if function doesn't work)
WITH tournament_teams AS (
  SELECT 
    tt.team_id,
    t.team_name
  FROM tournament_teams tt
  JOIN teams t ON t.id = tt.team_id
  WHERE tt.tournament_id = 'ffd75bb2-6255-4363-9f61-426d7752e6a1'
),
match_data AS (
  SELECT 
    m.team1_id as team_id,
    m.team1_runs as team_runs,
    m.team2_runs as opponent_runs,
    m.winner_team_id
  FROM matches m
  WHERE m.tournament_id = 'ffd75bb2-6255-4363-9f61-426d7752e6a1'
    AND m.status = 'completed'
  
  UNION ALL
  
  SELECT 
    m.team2_id as team_id,
    m.team2_runs as team_runs,
    m.team1_runs as opponent_runs,
    m.winner_team_id
  FROM matches m
  WHERE m.tournament_id = 'ffd75bb2-6255-4363-9f61-426d7752e6a1'
    AND m.status = 'completed'
)
SELECT 
  tt.team_id,
  tt.team_name,
  COUNT(md.team_id) as matches_played,
  COUNT(*) FILTER (WHERE md.winner_team_id = md.team_id) as wins,
  COUNT(*) FILTER (WHERE md.winner_team_id IS NOT NULL AND md.winner_team_id != md.team_id) as losses,
  SUM(CASE 
    WHEN md.winner_team_id = md.team_id THEN 2
    WHEN md.winner_team_id IS NULL THEN 1
    ELSE 0
  END) as points
FROM tournament_teams tt
LEFT JOIN match_data md ON md.team_id = tt.team_id
GROUP BY tt.team_id, tt.team_name
ORDER BY points DESC;
