-- Profile edits and feed decisions use validated server routes. Browser
-- sessions only read their own account and the conversations they belong to.
drop policy if exists users_update_self on public.users;
drop policy if exists profiles_update_self on public.profiles;
drop policy if exists feed_actions_insert_self on public.feed_actions;

alter policy scenarios_read_authenticated on public.scenarios
  using (scenario_kind <> 'generated' or exists (
    select 1 from public.users
    where users.id = scenarios.generated_by and users.auth_id = auth.uid()
  ));
