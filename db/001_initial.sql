create type gender_t as enum ('man', 'woman', 'nonbinary');
create type data_mode_t as enum ('demo', 'live', 'mixed');

create table users (
  id uuid primary key default gen_random_uuid(),
  auth_id uuid unique,
  seed_slug text unique,
  display_name text not null check (char_length(display_name) between 1 and 80),
  gender gender_t not null,
  seeking gender_t[] not null default '{}',
  rating int not null default 1000 check (rating between 0 and 2000),
  tier text not null default 'Mid',
  is_seed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint seed_identity_check check ((is_seed and auth_id is null and seed_slug is not null) or (not is_seed and seed_slug is null))
);

create table profiles (
  user_id uuid primary key references users(id) on delete cascade,
  bio text not null default '' check (char_length(bio) <= 500),
  interests jsonb not null default '[]',
  photo_url text,
  visibility_opt_in boolean not null default false,
  visible boolean not null default false,
  min_tier text not null default 'Rizzler',
  age_verified_at timestamptz,
  updated_at timestamptz not null default now()
);

create table scenarios (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  persona text not null,
  setting text not null,
  summary text not null,
  objective text not null,
  persona_brief text not null,
  opening_line text not null,
  coach_focus jsonb not null default '[]',
  difficulty int not null default 1 check (difficulty between 1 and 5),
  daily_order int check (daily_order between 0 and 6),
  scenario_kind text not null default 'daily' check (scenario_kind in ('daily','fixture','generated')),
  generated_by uuid references users(id) on delete set null,
  is_daily boolean not null default false,
  created_at timestamptz not null default now()
);

create table sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  scenario_id uuid not null references scenarios(id),
  target_user_id uuid references users(id),
  transcript jsonb not null default '[]',
  scores jsonb not null default '{}',
  vibe_final int not null default 50 check (vibe_final between 0 and 100),
  status text not null default 'active' check (status in ('active', 'completed', 'left', 'scored')),
  score_version text not null default '1.0.0',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint session_not_self_target check (user_id is null or target_user_id is null or user_id <> target_user_id)
);

create table intros (
  id uuid primary key default gen_random_uuid(),
  from_user_id uuid not null references users(id) on delete cascade,
  to_user_id uuid not null references users(id) on delete cascade,
  practice_session_id uuid not null unique references sessions(id),
  opener text not null check (char_length(opener) between 1 and 500),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint intro_not_self check (from_user_id <> to_user_id)
);

create table matches (
  id uuid primary key default gen_random_uuid(),
  a_user_id uuid not null references users(id) on delete cascade,
  b_user_id uuid not null references users(id) on delete cascade,
  pair_key text not null unique,
  status text not null default 'active' check (status in ('active', 'blocked')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint match_not_self check (a_user_id <> b_user_id)
);

create table messages (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references matches(id) on delete cascade,
  sender_id uuid not null references users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);

create table course_progress (
  user_id uuid not null references users(id) on delete cascade,
  lesson_id text not null,
  completed_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

create table app_config (
  id int primary key default 1,
  data_mode data_mode_t not null default 'demo',
  demo_login_enabled boolean not null default true,
  updated_at timestamptz not null default now(),
  constraint single_row check (id = 1)
);

create index users_mode_rating_idx on users (is_seed, rating desc);
create index profiles_visible_idx on profiles (visible) where visible = true;
create index sessions_user_recent_idx on sessions (user_id, created_at desc);
create index sessions_target_idx on sessions (target_user_id) where target_user_id is not null;
create index intros_recipient_idx on intros (to_user_id, created_at desc);
create index intros_sender_idx on intros (from_user_id, created_at desc);
create index messages_match_recent_idx on messages (match_id, created_at);

create function set_updated_at() returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end
$$;

create trigger users_updated_at before update on users for each row execute function set_updated_at();
create trigger profiles_updated_at before update on profiles for each row execute function set_updated_at();
create trigger sessions_updated_at before update on sessions for each row execute function set_updated_at();
create trigger intros_updated_at before update on intros for each row execute function set_updated_at();
create trigger matches_updated_at before update on matches for each row execute function set_updated_at();

create function enforce_profile_visibility() returns trigger language plpgsql security definer set search_path = public as $$
declare
  user_rating int;
begin
  select rating into user_rating from users where id = new.user_id;
  new.visible = new.visibility_opt_in and user_rating >= 1200;
  return new;
end
$$;

create trigger profiles_visibility before insert or update of visibility_opt_in, visible on profiles for each row execute function enforce_profile_visibility();

create function sync_profile_visibility_from_rating() returns trigger language plpgsql security definer set search_path = public as $$
begin
  update profiles set visible = visibility_opt_in and new.rating >= 1200 where user_id = new.id;
  return new;
end
$$;

create trigger users_rating_visibility after update of rating on users for each row execute function sync_profile_visibility_from_rating();

create table if not exists feed_actions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  target_user_id uuid not null references users(id) on delete cascade,
  action text not null check (action in ('pass', 'like')),
  action_date date not null,
  created_at timestamptz not null default now(),
  constraint feed_action_not_self check (user_id <> target_user_id),
  constraint one_feed_action_per_profile_per_day unique (user_id, target_user_id, action_date)
);

create index if not exists feed_actions_user_day_idx on feed_actions (user_id, action_date, created_at);

alter table profiles add column if not exists photos jsonb not null default '[]'::jsonb;
alter table profiles add column if not exists prompts jsonb not null default '[]'::jsonb;
alter table profiles add column if not exists age smallint check (age between 18 and 100);
alter table profiles add column if not exists pronouns text not null default '' check (char_length(pronouns) <= 40);
alter table profiles add column if not exists location text not null default '' check (char_length(location) <= 100);
alter table profiles add column if not exists occupation text not null default '' check (char_length(occupation) <= 100);
alter table profiles add column if not exists education text not null default '' check (char_length(education) <= 120);
alter table profiles add column if not exists hometown text not null default '' check (char_length(hometown) <= 100);
alter table profiles add column if not exists height_cm smallint check (height_cm between 120 and 230);
alter table profiles add column if not exists dating_intent text check (dating_intent in ('long-term', 'long-term-open', 'short-term-open', 'figuring-it-out'));
alter table profiles add column if not exists relationship_style text check (relationship_style in ('monogamy', 'non-monogamy', 'open-to-either'));

alter table profiles add column if not exists voice_prompt text not null default '' check (char_length(voice_prompt) <= 120);
alter table profiles add column if not exists voice_url text;
alter table profiles add column if not exists voice_duration_seconds smallint check (voice_duration_seconds between 1 and 30);

create unique index scenarios_daily_order_idx on scenarios(daily_order) where scenario_kind = 'daily';
create table profile_media (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  content_type text not null,
  bytes bytea not null check (octet_length(bytes) between 1 and 4194304)
);
alter table users enable row level security;
alter table profiles enable row level security;
alter table scenarios enable row level security;
alter table sessions enable row level security;
alter table intros enable row level security;
alter table matches enable row level security;
alter table messages enable row level security;
alter table course_progress enable row level security;
alter table app_config enable row level security;
alter table feed_actions enable row level security;
alter table profile_media enable row level security;
