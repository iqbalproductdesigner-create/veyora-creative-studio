-- Veyora Creative Studio — Supabase Storage Bucket for Admin CMS Media Uploads
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'cms-media',
  'cms-media',
  true,
  5242880,
  array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects' and policyname = 'Public read cms-media'
  ) then
    create policy "Public read cms-media"
      on storage.objects for select
      to public
      using (bucket_id = 'cms-media');
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects' and policyname = 'Authenticated upload cms-media'
  ) then
    create policy "Authenticated upload cms-media"
      on storage.objects for insert
      to authenticated
      with check (bucket_id = 'cms-media');
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects' and policyname = 'Authenticated update cms-media'
  ) then
    create policy "Authenticated update cms-media"
      on storage.objects for update
      to authenticated
      using (bucket_id = 'cms-media')
      with check (bucket_id = 'cms-media');
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects' and policyname = 'Authenticated delete cms-media'
  ) then
    create policy "Authenticated delete cms-media"
      on storage.objects for delete
      to authenticated
      using (bucket_id = 'cms-media');
  end if;
end $$;
