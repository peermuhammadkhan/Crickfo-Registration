-- Function to refresh materialized view
CREATE OR REPLACE FUNCTION public.refresh_tournament_points()
RETURNS void
LANGUAGE sql
SECURITY DEFINER
AS $$
  REFRESH MATERIALIZED VIEW public.v_tournament_points;
$$;

-- Function to automatically update standings when match is completed
CREATE OR REPLACE FUNCTION public.update_tournament_standings()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Only process if match status changed to completed
  IF NEW.status = 'completed' AND (OLD.status IS NULL OR OLD.status != 'completed') THEN
    -- Refresh the materialized view
    PERFORM public.refresh_tournament_points();
    
    -- Update or insert standings for both teams
    INSERT INTO public.tournament_standings (
      tournament_id, 
      team_id, 
      matches_played, 
      wins, 
      losses, 
      ties, 
      no_results, 
      points, 
      runs_scored, 
      overs_faced, 
      runs_conceded, 
      overs_bowled, 
      net_run_rate
    )
    SELECT 
      NEW.tournament_id,
      team_id,
      COALESCE(matches_played, 0) + 1,
      COALESCE(wins, 0) + CASE WHEN team_id = NEW.winner_team_id THEN 1 ELSE 0 END,
      COALESCE(losses, 0) + CASE WHEN NEW.winner_team_id IS NOT NULL AND team_id != NEW.winner_team_id THEN 1 ELSE 0 END,
      COALESCE(ties, 0) + CASE WHEN NEW.winner_team_id IS NULL AND NEW.status = 'completed' THEN 1 ELSE 0 END,
      COALESCE(no_results, 0) + CASE WHEN NEW.status = 'no_result' THEN 1 ELSE 0 END,
      COALESCE(points, 0) + CASE 
        WHEN team_id = NEW.winner_team_id THEN 2
        WHEN NEW.winner_team_id IS NULL AND NEW.status = 'completed' THEN 1
        WHEN NEW.status = 'no_result' THEN 1
        ELSE 0
      END,
      COALESCE(runs_scored, 0) + CASE WHEN team_id = NEW.team1_id THEN NEW.team1_runs ELSE NEW.team2_runs END,
      COALESCE(overs_faced, 0) + CASE WHEN team_id = NEW.team1_id THEN NEW.team1_overs ELSE NEW.team2_overs END,
      COALESCE(runs_conceded, 0) + CASE WHEN team_id = NEW.team1_id THEN NEW.team2_runs ELSE NEW.team1_runs END,
      COALESCE(overs_bowled, 0) + CASE WHEN team_id = NEW.team1_id THEN NEW.team2_overs ELSE NEW.team1_overs END,
      public.safe_nrr(
        COALESCE(runs_scored, 0) + CASE WHEN team_id = NEW.team1_id THEN NEW.team1_runs ELSE NEW.team2_runs END,
        COALESCE(overs_faced, 0) + CASE WHEN team_id = NEW.team1_id THEN NEW.team1_overs ELSE NEW.team2_overs END,
        COALESCE(runs_conceded, 0) + CASE WHEN team_id = NEW.team1_id THEN NEW.team2_runs ELSE NEW.team1_runs END,
        COALESCE(overs_bowled, 0) + CASE WHEN team_id = NEW.team1_id THEN NEW.team2_overs ELSE NEW.team1_overs END
      )
    FROM (
      SELECT NEW.team1_id as team_id
      UNION ALL
      SELECT NEW.team2_id as team_id
    ) teams
    LEFT JOIN public.tournament_standings ts ON ts.tournament_id = NEW.tournament_id AND ts.team_id = teams.team_id
    ON CONFLICT (tournament_id, team_id, coalesce(group_id, '00000000-0000-0000-0000-000000000000'::uuid))
    DO UPDATE SET
      matches_played = EXCLUDED.matches_played,
      wins = EXCLUDED.wins,
      losses = EXCLUDED.losses,
      ties = EXCLUDED.ties,
      no_results = EXCLUDED.no_results,
      points = EXCLUDED.points,
      runs_scored = EXCLUDED.runs_scored,
      overs_faced = EXCLUDED.overs_faced,
      runs_conceded = EXCLUDED.runs_conceded,
      overs_bowled = EXCLUDED.overs_bowled,
      net_run_rate = EXCLUDED.net_run_rate,
      updated_at = now();
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger to automatically update standings
DROP TRIGGER IF EXISTS trg_update_standings ON public.matches;
CREATE TRIGGER trg_update_standings
  AFTER UPDATE ON public.matches
  FOR EACH ROW
  EXECUTE FUNCTION public.update_tournament_standings();

-- Grant necessary permissions
GRANT EXECUTE ON FUNCTION public.refresh_tournament_points() TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_tournament_standings() TO authenticated;
