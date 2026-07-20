# Merge Request Supabase Setup

## Canonical name

The application is **Merge Request**. Aura is the score currency.

## Setup

1. Create a Supabase project.
2. Open the SQL Editor.
3. Run the migrations in order: `001_merge_request_schema.sql`, `002_daily_challenges_onboarding.sql`, `003_feed_swipes.sql`, `004_rich_profiles.sql`, `005_profile_voice.sql`, then `006_training_scenarios.sql`. On an existing Merge Request database, run only the migrations you have not applied yet.
4. Copy the project URL, anon key, and service-role key into `.env.local`.
5. Run `npm run seed`.
6. Keep `LLM_MODE=mock` for a no-cost deterministic demo, or set it to `live` and add `OPENAI_API_KEY`.
7. Start the app with `npm run dev`.

The schema keeps seed and real identities in the same tables, enables RLS, discards Trainer microphone audio after transcription, enforces the Rizzler visibility threshold, stores rank-limited daily feed actions, rich profiles and optional voice answers, seven Daily challenges, ten permanent Train fixtures, generated scenes, and Realtime messages.

## Complete SQL

```sql
create extension if not exists pgcrypto;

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
  daily_order int not null unique check (daily_order between 0 and 6),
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

insert into app_config (id, data_mode, demo_login_enabled) values (1, 'demo', true) on conflict (id) do nothing;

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

alter table users enable row level security;
alter table profiles enable row level security;
alter table scenarios enable row level security;
alter table sessions enable row level security;
alter table intros enable row level security;
alter table matches enable row level security;
alter table messages enable row level security;
alter table course_progress enable row level security;
alter table app_config enable row level security;

create policy users_read_self on users for select using (auth.uid() = auth_id);
create policy users_update_self on users for update using (auth.uid() = auth_id) with check (auth.uid() = auth_id and is_seed = false);
create policy profiles_read_self on profiles for select using (exists (select 1 from users where users.id = profiles.user_id and users.auth_id = auth.uid()));
create policy profiles_update_self on profiles for update using (exists (select 1 from users where users.id = profiles.user_id and users.auth_id = auth.uid()));
create policy scenarios_read_authenticated on scenarios for select to authenticated using (true);
create policy sessions_read_self on sessions for select using (exists (select 1 from users where users.id = sessions.user_id and users.auth_id = auth.uid()));
create policy intros_read_participant on intros for select using (exists (select 1 from users where users.auth_id = auth.uid() and users.id in (intros.from_user_id, intros.to_user_id)));
create policy matches_read_participant on matches for select using (exists (select 1 from users where users.auth_id = auth.uid() and users.id in (matches.a_user_id, matches.b_user_id)));
create policy messages_read_participant on messages for select using (exists (select 1 from matches join users on users.id in (matches.a_user_id, matches.b_user_id) where matches.id = messages.match_id and users.auth_id = auth.uid()));
create policy course_progress_read_self on course_progress for select using (exists (select 1 from users where users.id = course_progress.user_id and users.auth_id = auth.uid()));

insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true) on conflict (id) do update set public = true;
create policy avatar_public_read on storage.objects for select using (bucket_id = 'avatars');
insert into storage.buckets (id, name, public) values ('voice-cache', 'voice-cache', false) on conflict (id) do update set public = false;

do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'messages') then
    alter publication supabase_realtime add table messages;
  end if;
end
$$;
```

## Demo identities

The seed command creates at least 12 woman accounts, 12 man accounts, and seven daily challenges. They have no Supabase Auth users and can only be selected through the signed demo-login flow. All avatars are deterministic illustrations from DiceBear. No real-person photos are used.

## Runtime data mode

The `app_config` row controls browseable people:

- `demo`: seed people only
- `live`: real people only
- `mixed`: both

Use `/admin` with the `ADMIN_TOKEN` value from `.env.local` to change it without redeploying.

## Production checklist

- Replace `DEMO_COOKIE_SECRET` and `ADMIN_TOKEN` with long random values.
- Set `DEMO_LOGIN_ENABLED=false` when the persona picker must be unavailable.
- Keep the service-role key server-only.
- Configure the Supabase Auth redirect URL as `https://your-domain.example/auth/callback`.
- Do not enable Live or Mixed publicly before moderation and reporting are added.
