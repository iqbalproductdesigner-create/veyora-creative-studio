-- Veyora Creative Studio — CMS Content Store (Works, Services, Process, FAQ, Studio Settings)
-- Target Supabase Project: veyora-project-monitor (qplnarkaxxzqknuqoxwa)

create table if not exists public.cms_content (
  key text primary key check (key in ('works', 'services', 'studio', 'process', 'faq')),
  data jsonb not null,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_cms_content_updated_at on public.cms_content;
create trigger trg_cms_content_updated_at
  before update on public.cms_content
  for each row execute function public.set_consultation_updated_at();

alter table public.cms_content enable row level security;

-- Public visitors can read published CMS content
drop policy if exists "Public read cms content" on public.cms_content;
create policy "Public read cms content"
  on public.cms_content
  for select
  to anon, authenticated
  using (true);

-- Only authenticated admin can insert, update, or delete CMS content
drop policy if exists "Authenticated admin manage cms content" on public.cms_content;
create policy "Authenticated admin manage cms content"
  on public.cms_content
  for all
  to authenticated
  using (true)
  with check (true);
