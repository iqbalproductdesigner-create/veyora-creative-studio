import { createClient } from '@supabase/supabase-js';

export type OfflineCity = string;
export type PublicSlotStatus = 'available' | 'requested' | 'booked';
export type ConsultationRequestStatus = 'requested' | 'booked' | 'rejected' | 'cancelled';

export type NotificationEventType =
  | 'new_request'
  | 'backup_relay'
  | 'sla_reminder'
  | 'sla_escalation'
  | 'client_booked'
  | 'client_rejected'
  | 'founder_rejected_alert'
  | 'manual_resend';

export interface PublicConsultationCity {
  id: string;
  name: string;
  default_meeting_note: string | null;
  sort_order: number;
}

export interface PublicConsultationSlot {
  id: string;
  date: string; // YYYY-MM-DD
  time_slot: string; // e.g. '10:00'
  city: OfflineCity;
  notes: string | null;
  slot_status: PublicSlotStatus;
}

export interface SubmittedConsultationResponse {
  id: string;
  request_code: string;
  date: string;
  time_slot: string;
  city: OfflineCity;
  status: ConsultationRequestStatus;
  pic_name?: string;
  delivery_status?: 'sent' | 'dry_run' | 'failed';
}

export interface ConsultationStaff {
  id: string;
  name: string;
  role: string;
  whatsapp_number: string;
  is_active: boolean;
  is_founder: boolean;
  created_at: string;
  updated_at: string;
}

export interface ConsultationCityConfig {
  id: string;
  name: string;
  is_active: boolean;
  primary_staff_id: string | null;
  backup_staff_id: string | null;
  default_meeting_note: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ConsultationSettings {
  id: number;
  reminder_after_hours: number;
  escalate_after_hours: number;
  founder_whatsapp: string;
  auto_notify_client_on_approve: boolean;
  auto_relay_backup_on_reject: boolean;
  site_base_url: string;
  updated_at: string;
}

export interface AdminAvailabilitySlot {
  id: string;
  date: string;
  time_slot: string;
  city_id: string;
  city: OfflineCity;
  assigned_staff_id: string | null;
  is_open: boolean;
  notes: string | null;
  created_at: string;
}

export interface AdminConsultationRequest {
  id: string;
  request_code: string;
  slot_id: string | null;
  city_id: string | null;
  city: OfflineCity;
  assigned_staff_id: string | null;
  date: string;
  time_slot: string;
  client_name: string;
  client_whatsapp: string;
  topic: string;
  location_preference: string | null;
  confirmed_location: string | null;
  status: ConsultationRequestStatus;
  admin_note: string | null;
  rejection_reason: string | null;
  approval_token: string;
  approval_token_expires_at: string;
  assigned_at: string;
  responded_at: string | null;
  responded_by_staff_id: string | null;
  relay_count: number;
  reminder_sent_at: string | null;
  escalated_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ConsultationNotificationLog {
  id: string;
  booking_id: string;
  recipient_role: 'primary_pic' | 'backup_pic' | 'client' | 'founder';
  recipient_name: string;
  recipient_whatsapp: string;
  event_type: NotificationEventType;
  message_body: string;
  provider: string;
  delivery_status: 'sent' | 'dry_run' | 'failed';
  provider_response: Record<string, unknown> | null;
  created_at: string;
}

export interface PicApprovalBookingView {
  id: string;
  request_code: string;
  date: string;
  time_slot: string;
  city: string;
  client_name: string;
  client_whatsapp: string;
  topic: string;
  location_preference: string | null;
  confirmed_location: string | null;
  status: ConsultationRequestStatus;
  rejection_reason: string | null;
  assigned_at: string;
  responded_at: string | null;
  relay_count: number;
  is_expired: boolean;
  assigned_staff_name: string;
  assigned_staff_role: string;
  default_meeting_note: string | null;
  has_backup_pic: boolean;
  client_whatsapp_href: string;
}

export const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
export const supabasePublishableKey = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ??
  import.meta.env.VITE_SUPABASE_ANON_KEY) as string | undefined;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey);

export const supabaseFunctionsUrl = supabaseUrl
  ? `${supabaseUrl.replace(/\/$/, '')}/functions/v1`
  : '';

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabasePublishableKey!)
  : null;
