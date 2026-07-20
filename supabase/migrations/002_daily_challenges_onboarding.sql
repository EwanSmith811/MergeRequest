drop index if exists one_daily_scenario;

alter table scenarios add column if not exists slug text;
alter table scenarios add column if not exists title text;
alter table scenarios add column if not exists summary text;
alter table scenarios add column if not exists objective text;
alter table scenarios add column if not exists persona_brief text;
alter table scenarios add column if not exists opening_line text;
alter table scenarios add column if not exists coach_focus jsonb not null default '[]';
alter table scenarios add column if not exists daily_order int;

create unique index if not exists scenarios_slug_idx on scenarios (slug) where slug is not null;
create unique index if not exists scenarios_daily_order_idx on scenarios (daily_order) where daily_order is not null;

insert into storage.buckets (id, name, public)
values ('voice-cache', 'voice-cache', false)
on conflict (id) do update set public = false;
