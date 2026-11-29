create table if not exists public.cms_content (
  id text primary key,
  collection text not null check (collection in ('homepage', 'settings', 'services', 'portfolio', 'faqs', 'categories')),
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists cms_content_collection_order_idx
  on public.cms_content (collection, ((data->>'order')::integer));

create unique index if not exists cms_content_collection_slug_idx
  on public.cms_content (collection, (data->>'slug'))
  where collection in ('services', 'portfolio', 'categories') and data ? 'slug';

alter table public.cms_content enable row level security;
revoke all on public.cms_content from public;
grant select on public.cms_content to anon, authenticated;
grant insert, update, delete on public.cms_content to authenticated;

create table if not exists public.veyora_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.veyora_admins enable row level security;
revoke all on public.veyora_admins from public, anon, authenticated;

create or replace function public.is_veyora_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.veyora_admins
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_veyora_admin() from public, anon;
grant execute on function public.is_veyora_admin() to authenticated;

drop policy if exists "Public can read published Veyora content" on public.cms_content;
create policy "Public can read published Veyora content"
  on public.cms_content for select to anon, authenticated
  using (
    collection in ('homepage', 'settings', 'faqs')
    or (collection in ('services', 'portfolio') and coalesce(data->>'status', 'published') = 'published')
    or (collection = 'categories' and coalesce((data->>'visible')::boolean, true))
  );

drop policy if exists "Veyora admins can read all content" on public.cms_content;
create policy "Veyora admins can read all content"
  on public.cms_content for select to authenticated
  using ((select public.is_veyora_admin()));

drop policy if exists "Veyora admins can insert content" on public.cms_content;
create policy "Veyora admins can insert content"
  on public.cms_content for insert to authenticated
  with check ((select public.is_veyora_admin()));

drop policy if exists "Veyora admins can update content" on public.cms_content;
create policy "Veyora admins can update content"
  on public.cms_content for update to authenticated
  using ((select public.is_veyora_admin()))
  with check ((select public.is_veyora_admin()));

drop policy if exists "Veyora admins can delete content" on public.cms_content;
create policy "Veyora admins can delete content"
  on public.cms_content for delete to authenticated
  using ((select public.is_veyora_admin()));

create or replace function public.reorder_veyora_content(p_collection text, p_ids text[])
returns void
language plpgsql
set search_path = ''
as $$
begin
  if not public.is_veyora_admin() then
    raise exception 'Admin access required';
  end if;

  update public.cms_content as content
  set data = pg_catalog.jsonb_set(content.data, '{order}', pg_catalog.to_jsonb((ordered.id_order - 1)::integer), true),
      updated_at = pg_catalog.now()
  from unnest(p_ids) with ordinality as ordered(id, id_order)
  where content.collection = p_collection and content.id = ordered.id;
end;
$$;

create or replace function public.update_veyora_category(p_id text, p_data jsonb)
returns void
language plpgsql
set search_path = ''
as $$
declare
  old_name text;
  new_name text := p_data->>'name';
begin
  if not public.is_veyora_admin() then
    raise exception 'Admin access required';
  end if;

  select data->>'name' into old_name
  from public.cms_content
  where collection = 'categories' and id = p_id
  for update;

  if old_name is null then
    raise exception 'Category not found';
  end if;

  update public.cms_content
  set data = pg_catalog.jsonb_set(p_data, '{id}', pg_catalog.to_jsonb(p_id), true),
      updated_at = pg_catalog.now()
  where collection = 'categories' and id = p_id;

  if old_name is distinct from new_name then
    update public.cms_content
    set data = pg_catalog.jsonb_set(data, '{category}', pg_catalog.to_jsonb(new_name), true),
        updated_at = pg_catalog.now()
    where collection = 'portfolio' and data->>'category' = old_name;
  end if;
end;
$$;

revoke all on function public.reorder_veyora_content(text, text[]) from public, anon;
revoke all on function public.update_veyora_category(text, jsonb) from public, anon;
grant execute on function public.reorder_veyora_content(text, text[]) to authenticated;
grant execute on function public.update_veyora_category(text, jsonb) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'veyora-images',
  'veyora-images',
  true,
  8388608,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Veyora admins can upload images" on storage.objects;
create policy "Veyora admins can upload images"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'veyora-images' and (select public.is_veyora_admin()));

drop policy if exists "Veyora admins can update images" on storage.objects;
create policy "Veyora admins can update images"
  on storage.objects for update to authenticated
  using (bucket_id = 'veyora-images' and (select public.is_veyora_admin()))
  with check (bucket_id = 'veyora-images' and (select public.is_veyora_admin()));

drop policy if exists "Veyora admins can delete images" on storage.objects;
create policy "Veyora admins can delete images"
  on storage.objects for delete to authenticated
  using (bucket_id = 'veyora-images' and (select public.is_veyora_admin()));

