alter table scenarios add column if not exists scenario_kind text not null default 'daily';
alter table scenarios add column if not exists generated_by uuid references users(id) on delete set null;

alter table scenarios alter column daily_order drop not null;
alter table scenarios drop constraint if exists scenarios_daily_order_key;
alter table scenarios drop constraint if exists scenarios_daily_order_check;
alter table scenarios drop constraint if exists scenarios_scenario_kind_check;
alter table scenarios add constraint scenarios_scenario_kind_check check (scenario_kind in ('daily', 'fixture', 'generated'));

drop index if exists scenarios_daily_order_idx;
create unique index scenarios_daily_order_idx on scenarios (daily_order) where scenario_kind = 'daily' and daily_order is not null;

update scenarios set scenario_kind = 'daily' where daily_order between 0 and 6;
