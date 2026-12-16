-- Veyora Creative Studio — Offline Consultation Scheduling & Approval System
-- Target Supabase Project: veyora-project-monitor (qplnarkaxxzqknuqoxwa)

create sequence if not exists public.consultation_request_seq start 1;

create table if not exists public.consultation_availability (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  time_slot text not null,
  city text not null check (city in ('Sukabumi', 'Cimahi', 'Bandung', 'Garut')),
  is_open boolean not null default true,
  notes text,
  created_at timestamptz not null default now(),
  constraint uq_consultation_availability_date_time unique (date, time_slot)
);

create index if not exists idx_consultation_availability_date_city
  on public.consultation_availability (date, city)
  where is_open = true;

create table if not exists public.consultation_requests (
  id uuid primary key default gen_random_uuid(),
  request_code text unique not null,
  availability_id uuid references public.consultation_availability(id) on delete set null,
  date date not null,
  time_slot text not null,
  city text not null check (city in ('Sukabumi', 'Cimahi', 'Bandung', 'Garut')),
  client_name text not null,
  client_whatsapp text not null,
  topic text not null,
  location_preference text,
  status text not null default 'requested' check (status in ('requested', 'booked', 'rejected', 'cancelled')),
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_consultation_requests_status_date
  on public.consultation_requests (status, date desc);

create index if not exists idx_consultation_requests_availability_id
  on public.consultation_requests (availability_id);

-- Prevents double-booking or duplicate pending requests on the same slot
create unique index if not exists idx_consultation_requests_unique_active_slot
  on public.consultation_requests (date, time_slot)
  where status in ('requested', 'booked');

create or replace function public.set_consultation_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_consultation_requests_updated_at on public.consultation_requests;
create trigger trg_consultation_requests_updated_at
  before update on public.consultation_requests
  for each row execute function public.set_consultation_updated_at();

alter table public.consultation_availability enable row level security;
alter table public.consultation_requests enable row level security;

drop policy if exists "Authenticated admin full access availability" on public.consultation_availability;
create policy "Authenticated admin full access availability"
  on public.consultation_availability
  for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated admin full access requests" on public.consultation_requests;
create policy "Authenticated admin full access requests"
  on public.consultation_requests
  for all
  to authenticated
  using (true)
  with check (true);

create or replace function public.get_public_consultation_slots()
returns table (
  id uuid,
  date date,
  time_slot text,
  city text,
  notes text,
  slot_status text
)
language sql
security definer
set search_path = ''
as $$
  select
    a.id,
    a.date,
    a.time_slot,
    a.city,
    a.notes,
    coalesce(
      (
        select r.status
        from public.consultation_requests r
        where r.date = a.date
          and r.time_slot = a.time_slot
          and r.status in ('booked', 'requested')
        order by case when r.status = 'booked' then 0 else 1 end
        limit 1
      ),
      'available'
    ) as slot_status
  from public.consultation_availability a
  where a.is_open = true
    and a.date >= current_date
  order by a.date asc, a.time_slot asc;
$$;

grant execute on function public.get_public_consultation_slots() to anon, authenticated;

create or replace function public.submit_consultation_request(
  p_availability_id uuid,
  p_client_name text,
  p_client_whatsapp text,
  p_topic text,
  p_location_preference text default null
)
returns table (
  id uuid,
  request_code text,
  date date,
  time_slot text,
  city text,
  status text
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_slot public.consultation_availability%rowtype;
  v_code text;
  v_inserted public.consultation_requests%rowtype;
begin
  if length(trim(coalesce(p_client_name, ''))) < 2 then
    raise exception 'Nama lengkap minimal 2 karakter.';
  end if;

  if length(trim(coalesce(p_client_whatsapp, ''))) < 8 then
    raise exception 'Nomor WhatsApp tidak valid.';
  end if;

  if length(trim(coalesce(p_topic, ''))) < 4 then
    raise exception 'Mohon tuliskan topik diskusi singkat.';
  end if;

  select *
    into v_slot
  from public.consultation_availability a
  where a.id = p_availability_id
    and a.is_open = true
    and a.date >= current_date;

  if not found then
    raise exception 'Slot jadwal tidak tersedia atau sudah ditutup.';
  end if;

  if exists (
    select 1
    from public.consultation_requests r
    where r.date = v_slot.date
      and r.time_slot = v_slot.time_slot
      and r.status in ('requested', 'booked')
  ) then
    raise exception 'Slot ini sedang menunggu konfirmasi atau sudah dibooking. Silakan pilih jam lain.';
  end if;

  v_code := 'VR-' || to_char(current_date, 'YYYY') || '-' || lpad(nextval('public.consultation_request_seq')::text, 4, '0');

  insert into public.consultation_requests (
    request_code,
    availability_id,
    date,
    time_slot,
    city,
    client_name,
    client_whatsapp,
    topic,
    location_preference,
    status
  )
  values (
    v_code,
    v_slot.id,
    v_slot.date,
    v_slot.time_slot,
    v_slot.city,
    trim(p_client_name),
    trim(p_client_whatsapp),
    trim(p_topic),
    nullif(trim(coalesce(p_location_preference, '')), ''),
    'requested'
  )
  returning * into v_inserted;

  return query
  select
    v_inserted.id,
    v_inserted.request_code,
    v_inserted.date,
    v_inserted.time_slot,
    v_inserted.city,
    v_inserted.status;
end;
$$;

grant execute on function public.submit_consultation_request(uuid, text, text, text, text) to anon, authenticated;
