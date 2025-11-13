alter table public.players
  add column if not exists photo_url text,
  add column if not exists matches_played int not null default 0,
  add column if not exists total_runs int not null default 0,
  add column if not exists total_wickets int not null default 0;


