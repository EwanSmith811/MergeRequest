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

alter table feed_actions enable row level security;

drop policy if exists feed_actions_read_self on feed_actions;
create policy feed_actions_read_self on feed_actions for select using (
  exists (select 1 from users where users.id = feed_actions.user_id and users.auth_id = auth.uid())
);

drop policy if exists feed_actions_insert_self on feed_actions;
create policy feed_actions_insert_self on feed_actions for insert with check (
  exists (select 1 from users where users.id = feed_actions.user_id and users.auth_id = auth.uid())
);
