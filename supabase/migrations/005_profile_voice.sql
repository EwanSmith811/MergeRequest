alter table profiles add column if not exists voice_prompt text not null default '' check (char_length(voice_prompt) <= 120);
alter table profiles add column if not exists voice_url text;
alter table profiles add column if not exists voice_duration_seconds smallint check (voice_duration_seconds between 1 and 30);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'profile-voice',
  'profile-voice',
  true,
  4194304,
  array['audio/webm', 'audio/mp4', 'audio/mpeg', 'audio/wav', 'audio/ogg']
)
on conflict (id) do update set
  public = true,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists profile_voice_public_read on storage.objects;
create policy profile_voice_public_read on storage.objects
for select using (bucket_id = 'profile-voice');
