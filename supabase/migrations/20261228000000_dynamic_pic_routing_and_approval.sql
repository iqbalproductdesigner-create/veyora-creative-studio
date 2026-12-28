-- Veyora Creative Studio — Dynamic Multi-City PIC Routing, Magic Approval & SLA System
-- Target Supabase Project: veyora-project-monitor (qplnarkaxxzqknuqoxwa)

create extension if not exists pgcrypto with schema extensions;
create extension if not exists pg_cron;
create extension if not exists pg_net;

create schema if not exists private;

create table if not exists private.consultation_cron_secret (
  id integer primary key default 1 check (id = 1),
  secret text not null default encode(extensions.gen_random_bytes(32), 'hex'),
  created_at timestamptz not null default now()
);

insert into private.consultation_cron_secret (id)
values (1)
on conflict (id) do nothing;

create or replace function public.verify_sla_cron_secret(p_secret text)
returns boolean
language sql
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from private.consultation_cron_secret s
    where s.id = 1
      and p_secret is not null
      and s.secret = p_secret
  );
$$;

revoke all on function public.verify_sla_cron_secret(text) from public, anon, authenticated;
grant execute on function public.verify_sla_cron_secret(text) to service_role;

create table if not exists public.consultation_staff (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null default 'Konsultan Lapangan',
  whatsapp_number text not null,
  is_active boolean not null default true,
  is_founder boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.consultation_cities (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  is_active boolean not null default true,
  primary_staff_id uuid references public.consultation_staff(id) on delete set null,
  backup_staff_id uuid references public.consultation_staff(id) on delete set null,
  default_meeting_note text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_consultation_cities_primary_staff on public.consultation_cities (primary_staff_id);
create index if not exists idx_consultation_cities_backup_staff on public.consultation_cities (backup_staff_id);
create index if not exists idx_consultation_cities_active_sort on public.consultation_cities (sort_order, name) where is_active = true;

create table if not exists public.consultation_settings (
  id integer primary key default 1 check (id = 1),
  reminder_after_hours integer not null default 2 check (reminder_after_hours between 1 and 48),
  escalate_after_hours integer not null default 4 check (escalate_after_hours between 2 and 72),
  founder_whatsapp text not null default '6285177881357',
  auto_notify_client_on_approve boolean not null default true,
  auto_relay_backup_on_reject boolean not null default true,
  site_base_url text not null default 'https://veyoracreativestudio.online',
  updated_at timestamptz not null default now()
);

insert into public.consultation_settings (id) values (1) on conflict (id) do nothing;

create table if not exists public.consultation_slots (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  time_slot text not null,
  city_id uuid not null references public.consultation_cities(id) on delete restrict,
  city text not null,
  assigned_staff_id uuid references public.consultation_staff(id) on delete set null,
  is_open boolean not null default true,
  notes text,
  created_at timestamptz not null default now(),
  constraint uq_consultation_slots_city_date_time unique (city_id, date, time_slot)
);

create unique index if not exists idx_consultation_slots_unique_staff_time
  on public.consultation_slots (assigned_staff_id, date, time_slot)
  where is_open = true and assigned_staff_id is not null;

create index if not exists idx_consultation_slots_date_city on public.consultation_slots (date, city_id) where is_open = true;
create index if not exists idx_consultation_slots_assigned_staff on public.consultation_slots (assigned_staff_id);

create table if not exists public.consultation_bookings (
  id uuid primary key default gen_random_uuid(),
  request_code text unique not null,
  slot_id uuid references public.consultation_slots(id) on delete set null,
  city_id uuid references public.consultation_cities(id) on delete set null,
  city text not null,
  assigned_staff_id uuid references public.consultation_staff(id) on delete set null,
  date date not null,
  time_slot text not null,
  client_name text not null,
  client_whatsapp text not null,
  topic text not null,
  location_preference text,
  confirmed_location text,
  status text not null default 'requested' check (status in ('requested', 'booked', 'rejected', 'cancelled')),
  admin_note text,
  rejection_reason text,
  approval_token text unique not null default encode(extensions.gen_random_bytes(32), 'hex'),
  approval_token_expires_at timestamptz not null default (now() + interval '48 hours'),
  assigned_at timestamptz not null default now(),
  responded_at timestamptz,
  responded_by_staff_id uuid references public.consultation_staff(id) on delete set null,
  relay_count integer not null default 0,
  reminder_sent_at timestamptz,
  escalated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists idx_consultation_bookings_active_city_slot
  on public.consultation_bookings (city_id, date, time_slot)
  where status in ('requested', 'booked') and city_id is not null;

create unique index if not exists idx_consultation_bookings_active_staff_slot
  on public.consultation_bookings (assigned_staff_id, date, time_slot)
  where status in ('requested', 'booked') and assigned_staff_id is not null;

create index if not exists idx_consultation_bookings_status_date on public.consultation_bookings (status, date desc);
create index if not exists idx_consultation_bookings_slot_id on public.consultation_bookings (slot_id);
create index if not exists idx_consultation_bookings_city_id on public.consultation_bookings (city_id);
create index if not exists idx_consultation_bookings_assigned_staff on public.consultation_bookings (assigned_staff_id);
create index if not exists idx_consultation_bookings_responded_by on public.consultation_bookings (responded_by_staff_id);
create index if not exists idx_consultation_bookings_sla_pending on public.consultation_bookings (assigned_at) where status = 'requested';

create table if not exists public.consultation_notification_logs (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.consultation_bookings(id) on delete cascade,
  recipient_role text not null check (recipient_role in ('primary_pic', 'backup_pic', 'client', 'founder')),
  recipient_name text not null,
  recipient_whatsapp text not null,
  event_type text not null check (
    event_type in (
      'new_request',
      'backup_relay',
      'sla_reminder',
      'sla_escalation',
      'client_booked',
      'client_rejected',
      'founder_rejected_alert',
      'manual_resend'
    )
  ),
  message_body text not null,
  provider text not null default 'fonnte',
  delivery_status text not null check (delivery_status in ('sent', 'dry_run', 'failed')),
  provider_response jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_consultation_notification_logs_booking_created on public.consultation_notification_logs (booking_id, created_at desc);
create index if not exists idx_consultation_notification_logs_created_desc on public.consultation_notification_logs (created_at desc);

alter table public.consultation_staff enable row level security;
alter table public.consultation_cities enable row level security;
alter table public.consultation_settings enable row level security;
alter table public.consultation_slots enable row level security;
alter table public.consultation_bookings enable row level security;
alter table public.consultation_notification_logs enable row level security;
