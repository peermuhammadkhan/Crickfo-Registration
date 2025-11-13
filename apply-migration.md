# Apply Database Migration

To fix the issue where your 4 matches are not showing in the points table and statistics, you need to apply the new database migration to your Supabase database.

## Steps to Apply the Migration:

### Option 1: Using Supabase Dashboard (Recommended)

1. **Go to your Supabase Dashboard**
   - Open your Supabase project dashboard
   - Navigate to the "SQL Editor" section

2. **Run the Migration SQL**
   - Copy the contents of `supabase/migrations/20250115000002_improved_standings_function.sql`
   - Paste it into the SQL Editor
   - Click "Run" to execute the migration

### Option 2: Using Supabase CLI

If you have Supabase CLI installed:

```bash
# Apply the migration
supabase db push

# Or apply specific migration
supabase migration up
```

## What the Migration Does:

The new migration creates an improved `calculate_tournament_standings` function that:

1. **Includes ALL tournament teams** - even those without completed matches
2. **Uses LEFT JOIN** to ensure no teams are missed
3. **Handles edge cases** where teams haven't played any matches yet
4. **Calculates proper standings** from your existing match data

## After Applying the Migration:

1. **Refresh your application** - the points table should now show all participating teams
2. **Check browser console** - you'll see detailed logs showing the data being fetched
3. **Statistics should populate** - if your matches have `top_scorer` and `best_bowler` data

## Debugging:

If you still don't see data after applying the migration:

1. **Check browser console** for detailed logs
2. **Verify your matches have the correct status** - they should be marked as 'completed'
3. **Check that tournament_id matches** between your matches and tournament
4. **Ensure teams are properly linked** in the tournament_teams table

## Expected Results:

After applying this migration, you should see:
- ✅ All tournament teams in the points table
- ✅ Match statistics (wins, losses, points) for teams that have played
- ✅ Player statistics from completed matches
- ✅ Proper Net Run Rate calculations
