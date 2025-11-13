-- Improved function to calculate standings from matches, including teams with no matches
CREATE OR REPLACE FUNCTION public.calculate_tournament_standings(tournament_uuid UUID)
RETURNS TABLE (
  team_id UUID,
  team_name TEXT,
  matches_played BIGINT,
  wins BIGINT,
  losses BIGINT,
  ties BIGINT,
  no_results BIGINT,
  points BIGINT,
  runs_scored NUMERIC,
  overs_faced NUMERIC,
  runs_conceded NUMERIC,
  overs_bowled NUMERIC,
  net_run_rate NUMERIC
)
LANGUAGE sql
SECURITY DEFINER
AS $$
  WITH tournament_teams AS (
    SELECT 
      tt.team_id,
      t.team_name
    FROM public.tournament_teams tt
    JOIN public.teams t ON t.id = tt.team_id
    WHERE tt.tournament_id = tournament_uuid
  ),
  match_data AS (
    SELECT 
      m.tournament_id,
      m.team1_id as team_id,
      m.status,
      m.team1_runs as team_runs,
      m.team1_overs as team_overs,
      m.team2_runs as opponent_runs,
      m.team2_overs as opponent_overs,
      m.winner_team_id
    FROM public.matches m
    WHERE m.tournament_id = tournament_uuid
      AND m.status = 'completed'
    
    UNION ALL
    
    SELECT 
      m.tournament_id,
      m.team2_id as team_id,
      m.status,
      m.team2_runs as team_runs,
      m.team2_overs as team_overs,
      m.team1_runs as opponent_runs,
      m.team1_overs as opponent_overs,
      m.winner_team_id
    FROM public.matches m
    WHERE m.tournament_id = tournament_uuid
      AND m.status = 'completed'
  ),
  aggregated AS (
    SELECT 
      team_id,
      COUNT(*) as matches_played,
      COUNT(*) FILTER (WHERE winner_team_id = team_id) as wins,
      COUNT(*) FILTER (WHERE status = 'completed' AND winner_team_id IS NOT NULL AND winner_team_id != team_id) as losses,
      COUNT(*) FILTER (WHERE status = 'completed' AND winner_team_id IS NULL) as ties,
      COUNT(*) FILTER (WHERE status = 'no_result') as no_results,
      SUM(CASE 
        WHEN winner_team_id = team_id THEN 2
        WHEN status = 'completed' AND winner_team_id IS NULL THEN 1
        WHEN status = 'no_result' THEN 1
        ELSE 0
      END) as points,
      SUM(team_runs) as runs_scored,
      SUM(team_overs) as overs_faced,
      SUM(opponent_runs) as runs_conceded,
      SUM(opponent_overs) as overs_bowled
    FROM match_data
    GROUP BY team_id
  )
  SELECT 
    tt.team_id,
    tt.team_name,
    COALESCE(a.matches_played, 0) as matches_played,
    COALESCE(a.wins, 0) as wins,
    COALESCE(a.losses, 0) as losses,
    COALESCE(a.ties, 0) as ties,
    COALESCE(a.no_results, 0) as no_results,
    COALESCE(a.points, 0) as points,
    COALESCE(a.runs_scored, 0) as runs_scored,
    COALESCE(a.overs_faced, 0) as overs_faced,
    COALESCE(a.runs_conceded, 0) as runs_conceded,
    COALESCE(a.overs_bowled, 0) as overs_bowled,
    CASE 
      WHEN COALESCE(a.overs_faced, 0) > 0 AND COALESCE(a.overs_bowled, 0) > 0 
      THEN ROUND((a.runs_scored / a.overs_faced) - (a.runs_conceded / a.overs_bowled), 3)
      ELSE 0 
    END as net_run_rate
  FROM tournament_teams tt
  LEFT JOIN aggregated a ON a.team_id = tt.team_id
  ORDER BY COALESCE(a.points, 0) DESC, net_run_rate DESC;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION public.calculate_tournament_standings(UUID) TO authenticated;
