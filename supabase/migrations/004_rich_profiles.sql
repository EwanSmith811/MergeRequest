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

update profiles
set photos = jsonb_build_array(photo_url)
where photo_url is not null and jsonb_array_length(photos) = 0;
