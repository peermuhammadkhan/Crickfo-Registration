// Simple debug script to test Supabase connection and data
// Run this in your browser console to test the connection

// First, let's test if we can access the Supabase client
console.log('=== SUPABASE DEBUG TEST ===');

// Test 1: Check if supabase client is available
if (typeof window !== 'undefined' && window.supabase) {
  console.log('✅ Supabase client found in window');
} else {
  console.log('❌ Supabase client not found in window');
}

// Test 2: Try to import and test the client
import { supabase } from './src/integrations/supabase/client.js';

async function testSupabaseConnection() {
  try {
    console.log('Testing Supabase connection...');
    
    // Test basic connection
    const { data, error } = await supabase
      .from('tournaments')
      .select('id, name')
      .limit(1);
    
    if (error) {
      console.error('❌ Supabase connection error:', error);
      return;
    }
    
    console.log('✅ Supabase connection successful');
    console.log('Sample tournament data:', data);
    
    // Test tournament teams
    if (data && data.length > 0) {
      const tournamentId = data[0].id;
      console.log('Testing tournament teams for:', tournamentId);
      
      const { data: teams, error: teamsError } = await supabase
        .from('tournament_teams')
        .select(`
          team_id,
          teams!tournament_teams_team_id_fkey(team_name)
        `)
        .eq('tournament_id', tournamentId);
        
      console.log('Tournament teams result:', { teams, teamsError });
      
      // Test matches
      const { data: matches, error: matchesError } = await supabase
        .from('matches')
        .select('id, status, team1_runs, team2_runs, top_scorer, best_bowler')
        .eq('tournament_id', tournamentId);
        
      console.log('Matches result:', { matches, matchesError });
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Run the test
testSupabaseConnection();
