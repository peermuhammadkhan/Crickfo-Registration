-- Ensure matches.status allows 'scheduled', 'live', and 'completed'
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

-- Keep default as 'scheduled'
ALTER TABLE public.matches ALTER COLUMN status SET DEFAULT 'scheduled';

