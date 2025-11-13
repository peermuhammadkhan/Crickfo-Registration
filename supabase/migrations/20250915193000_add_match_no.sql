-- Add match_no and ensure status values
ALTER TABLE public.matches ADD COLUMN IF NOT EXISTS match_no INTEGER;

-- Ensure status constraint exists and allows required values
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'matches_status_check' 
      AND table_name = 'matches'
  ) THEN
    ALTER TABLE public.matches DROP CONSTRAINT matches_status_check;
  END IF;
END $$;

ALTER TABLE public.matches
  ADD CONSTRAINT matches_status_check
  CHECK (status IN ('scheduled', 'live', 'completed'));

