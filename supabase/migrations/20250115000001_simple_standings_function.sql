-- Simple function to calculate standings from matches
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
  WITH match_data AS (
    SELECT 
      m.tournament_id,
      unnest(ARRAY[m.team1_id, m.team2_id]) as team_id,
      m.status,
      m.team1_runs,
      m.team1_overs,
      m.team2_runs,
      m.team2_overs,
      m.winner_team_id,
      CASE WHEN unnest(ARRAY[m.team1_id, m.team2_id]) = m.team1_id THEN m.team1_runs ELSE m.team2_runs END as team_runs,
      CASE WHEN unnest(ARRAY[m.team1_id, m.team2_id]) = m.team1_id THEN m.team1_overs ELSE m.team2_overs END as team_overs,
      CASE WHEN unnest(ARRAY[m.team1_id, m.team2_id]) = m.team1_id THEN m.team2_runs ELSE m.team1_runs END as opponent_runs,
      CASE WHEN unnest(ARRAY[m.team1_id, m.team2_id]) = m.team1_id THEN m.team2_overs ELSE m.team1_overs END as opponent_overs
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
    a.team_id,
    t.team_name,
    a.matches_played,
    a.wins,
    a.losses,
    a.ties,
    a.no_results,
    a.points,
    a.runs_scored,
    a.overs_faced,
    a.runs_conceded,
    a.overs_bowled,
    CASE 
      WHEN a.overs_faced > 0 AND a.overs_bowled > 0 
      THEN ROUND((a.runs_scored / a.overs_faced) - (a.runs_conceded / a.overs_bowled), 3)
      ELSE 0 
    END as net_run_rate
  FROM aggregated a
  JOIN public.teams t ON t.id = a.team_id
  ORDER BY a.points DESC, net_run_rate DESC;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION public.calculate_tournament_standings(UUID) TO authenticated;
