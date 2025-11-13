// Simple test script to verify database connection and data
import { createClient } from '@supabase/supabase-js';

// You'll need to replace these with your actual Supabase credentials
const supabaseUrl = 'YOUR_SUPABASE_URL';
const supabaseKey = 'YOUR_SUPABASE_ANON_KEY';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testDatabaseConnection() {
  try {
    console.log('Testing database connection...');
    
    // Test 1: Check tournaments
    const { data: tournaments, error: tournamentsError } = await supabase
      .from('tournaments')
      .select('id, name, status')
      .limit(5);
    
    console.log('Tournaments:', tournaments);
    if (tournamentsError) console.error('Tournaments error:', tournamentsError);
    
    // Test 2: Check tournament teams
    if (tournaments && tournaments.length > 0) {
      const tournamentId = tournaments[0].id;
      console.log(`\nTesting tournament teams for tournament: ${tournamentId}`);
      
      const { data: tournamentTeams, error: teamsError } = await supabase
        .from('tournament_teams')
        .select(`
          team_id,
          teams!tournament_teams_team_id_fkey(team_name)
        `)
        .eq('tournament_id', tournamentId);
      
      console.log('Tournament teams:', tournamentTeams);
      if (teamsError) console.error('Tournament teams error:', teamsError);
      
      // Test 3: Check matches
      console.log(`\nTesting matches for tournament: ${tournamentId}`);
      const { data: matches, error: matchesError } = await supabase
        .from('matches')
        .select('id, status, top_scorer, best_bowler, team1_runs, team2_runs')
        .eq('tournament_id', tournamentId)
        .limit(5);
      
      console.log('Matches:', matches);
      if (matchesError) console.error('Matches error:', matchesError);
      
      // Test 4: Test the standings function
      console.log(`\nTesting standings function for tournament: ${tournamentId}`);
      const { data: standings, error: standingsError } = await supabase
        .rpc('calculate_tournament_standings', { tournament_uuid: tournamentId });
      
      console.log('Standings:', standings);
      if (standingsError) console.error('Standings error:', standingsError);
    }
    
  } catch (error) {
    console.error('Test failed:', error);
  }
}

// Run the test
testDatabaseConnection();
