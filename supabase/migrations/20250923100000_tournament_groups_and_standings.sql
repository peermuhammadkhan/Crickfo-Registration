-- Create tournament_groups (stages/groups)
create table if not exists public.tournament_groups (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  name text not null,
  stage text not null default 'group', -- group, quarterfinal, semifinal, final, qualifier, eliminator
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_tournament_groups_tournament_id on public.tournament_groups(tournament_id);

-- Map teams to tournament and optionally to a group
create table if not exists public.tournament_group_teams (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  group_id uuid null references public.tournament_groups(id) on delete set null,
  team_id uuid not null references public.teams(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (tournament_id, team_id)
);

create index if not exists idx_tournament_group_teams_group_id on public.tournament_group_teams(group_id);
create index if not exists idx_tournament_group_teams_tournament_id on public.tournament_group_teams(tournament_id);

-- Extend tournaments with extra metadata
alter table public.tournaments
  add column if not exists logo_url text,
  add column if not exists overs_per_innings int,
  add column if not exists location text,
  add column if not exists organizer text;

-- Extend matches with additional tournament context
alter table public.matches
  add column if not exists group_id uuid references public.tournament_groups(id) on delete set null,
  add column if not exists stage text, -- group, quarterfinal, semifinal, final
  add column if not exists match_no int;

-- Standings table to persist computed points (optional cache)
create table if not exists public.tournament_standings (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  group_id uuid null references public.tournament_groups(id) on delete set null,
  team_id uuid not null references public.teams(id) on delete cascade,
  matches_played int not null default 0,
  wins int not null default 0,
  losses int not null default 0,
  ties int not null default 0,
  no_results int not null default 0,
  points int not null default 0,
  runs_scored numeric(10,2) not null default 0,
  overs_faced numeric(10,2) not null default 0,
  runs_conceded numeric(10,2) not null default 0,
  overs_bowled numeric(10,2) not null default 0,
  net_run_rate numeric(8,3) not null default 0,
  updated_at timestamptz not null default now(),
  unique (tournament_id, team_id, coalesce(group_id, '00000000-0000-0000-0000-000000000000'::uuid))
);

create index if not exists idx_tournament_standings_tournament on public.tournament_standings(tournament_id);

-- Helper function to compute NRR safely when overs are zero
create or replace function public.safe_nrr(rs numeric, of numeric, rc numeric, ob numeric)
returns numeric language sql immutable as $$
  select case when of > 0 and ob > 0 then round((rs/of) - (rc/ob), 3) else 0 end;
$$;

-- Materialized view to compute standings on the fly (if preferred)
create materialized view if not exists public.v_tournament_points as
with base as (
  select 
    m.tournament_id,
    coalesce(m.group_id, tgt.group_id) as group_id,
    unnest(array[m.team1_id, m.team2_id]) as team_id,
    m.status,
    m.team1_runs,
    m.team1_overs,
    m.team2_runs,
    m.team2_overs,
    m.winner_team_id
  from public.matches m
  left join public.tournament_group_teams tgt
    on tgt.tournament_id = m.tournament_id
    and (tgt.team_id = m.team1_id or tgt.team_id = m.team2_id)
  where m.tournament_id is not null
)
, agg as (
  select 
    tournament_id,
    group_id,
    team_id,
    count(*) filter (where status in ('completed','result')) as matches_played,
    count(*) filter (where winner_team_id = team_id) as wins,
    count(*) filter (where status = 'completed' and winner_team_id is not null and winner_team_id <> team_id) as losses,
    count(*) filter (where status = 'tied') as ties,
    count(*) filter (where status = 'no_result') as no_results,
    sum(case 
          when winner_team_id = team_id then 2
          when status in ('tied','no_result') then 1
          else 0
        end) as points,
    sum(case when team_id = any(array[team1_id, team2_id]) then 
      case when team_id = team1_id then team1_runs else team2_runs end end) as runs_scored,
    sum(case when team_id = any(array[team1_id, team2_id]) then 
      case when team_id = team1_id then coalesce(team1_overs,0) else coalesce(team2_overs,0) end end) as overs_faced,
    sum(case when team_id = any(array[team1_id, team2_id]) then 
      case when team_id = team1_id then team2_runs else team1_runs end end) as runs_conceded,
    sum(case when team_id = any(array[team1_id, team2_id]) then 
      case when team_id = team1_id then coalesce(team2_overs,0) else coalesce(team1_overs,0) end end) as overs_bowled
  from (
    select m.*, unnest(array[m.team1_id, m.team2_id]) as team_id
    from public.matches m
    where m.tournament_id is not null
  ) m
  group by 1,2,3
)
select 
  a.*,
  safe_nrr(a.runs_scored, nullif(a.overs_faced,0), a.runs_conceded, nullif(a.overs_bowled,0)) as net_run_rate
from agg a;

create index if not exists idx_v_tournament_points on public.v_tournament_points(tournament_id, group_id, points desc, net_run_rate desc);

-- Simple trigger to auto-update updated_at
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_tournament_groups_updated_at on public.tournament_groups;
create trigger trg_tournament_groups_updated_at
before update on public.tournament_groups
for each row execute function public.set_updated_at();


