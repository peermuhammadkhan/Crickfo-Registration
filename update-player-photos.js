// Simple script to update all players with default photo
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://vcxrvyzmumryxsstqzvs.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZjeHJ2eXptdW1yeXhzc3RxenZzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc3MTE1NTUsImV4cCI6MjA3MzI4NzU1NX0.NBMfzYrERh22ut_s9y9ryZh4G_Lu2oS40-065gIkKXw'
);

async function updatePlayerPhotos() {
  try {
    console.log('Updating all players with default photo...');
    
    const { data, error } = await supabase
      .from('players')
      .update({ photo_url: '/Crickfo (2).png' })
      .is('photo_url', null);

    if (error) {
      console.error('Error updating players:', error);
    } else {
      console.log('Successfully updated players with default photo');
    }

    // Also update players with empty string photo_url
    const { data: data2, error: error2 } = await supabase
      .from('players')
      .update({ photo_url: '/Crickfo (2).png' })
      .eq('photo_url', '');

    if (error2) {
      console.error('Error updating players with empty photo_url:', error2);
    } else {
      console.log('Successfully updated players with empty photo_url');
    }

  } catch (error) {
    console.error('Error:', error);
  }
}

updatePlayerPhotos();
