// Simple test script to check if we can update player photo_url
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://vcxrvyzmumryxsstqzvs.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZjeHJ2eXptdW1yeXhzc3RxenZzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc3MTE1NTUsImV4cCI6MjA3MzI4NzU1NX0.NBMfzYrERh22ut_s9y9ryZh4G_Lu2oS40-065gIkKXw'
);

async function testPlayerUpdate() {
  try {
    // Get all players
    const { data: players, error: fetchError } = await supabase
      .from('players')
      .select('id, name, photo_url')
      .limit(5);

    if (fetchError) {
      console.error('Error fetching players:', fetchError);
      return;
    }

    console.log('Current players:', players);

    // Update the first player with a test image URL
    if (players && players.length > 0) {
      const { error: updateError } = await supabase
        .from('players')
        .update({ photo_url: '/Crickfo (2).png' })
        .eq('id', players[0].id);

      if (updateError) {
        console.error('Error updating player:', updateError);
      } else {
        console.log('Successfully updated player photo_url');
      }
    }
  } catch (error) {
    console.error('Error:', error);
  }
}

testPlayerUpdate();
