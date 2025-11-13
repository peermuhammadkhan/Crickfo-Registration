import { supabase } from '@/integrations/supabase/client';

export interface PlayerStats {
  matches_played: number;
  total_runs: number;
  total_wickets: number;
  batting_average: number;
  bowling_average: number;
}

export const updatePlayerStatistics = async (playerId: string): Promise<PlayerStats> => {
  try {
    // For now, we'll use the existing data from the players table
    // In a real implementation, you would calculate this from match data
    const { data: player, error } = await supabase
      .from('players')
      .select('matches_played, total_runs, total_wickets')
      .eq('id', playerId)
      .single();

    if (error) throw error;

    const matches_played = player?.matches_played || 0;
    const total_runs = player?.total_runs || 0;
    const total_wickets = player?.total_wickets || 0;

    const batting_average = matches_played > 0 ? total_runs / matches_played : 0;
    const bowling_average = total_wickets > 0 ? total_runs / total_wickets : 0;

    return {
      matches_played,
      total_runs,
      total_wickets,
      batting_average: Number(batting_average.toFixed(2)),
      bowling_average: Number(bowling_average.toFixed(2))
    };
  } catch (error) {
    console.error('Error updating player statistics:', error);
    return {
      matches_played: 0,
      total_runs: 0,
      total_wickets: 0,
      batting_average: 0,
      bowling_average: 0
    };
  }
};

export const calculatePlayerStatsFromMatches = async (playerId: string): Promise<PlayerStats> => {
  try {
    // This function would calculate stats from actual match data
    // For now, we'll return the existing data from the players table
    return await updatePlayerStatistics(playerId);
  } catch (error) {
    console.error('Error calculating player stats from matches:', error);
    return {
      matches_played: 0,
      total_runs: 0,
      total_wickets: 0,
      batting_average: 0,
      bowling_average: 0
    };
  }
};
