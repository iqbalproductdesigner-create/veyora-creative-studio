import { createClient } from '@supabase/supabase-js';

export type OfflineCity = 'Sukabumi' | 'Cimahi' | 'Bandung' | 'Garut';
export type PublicSlotStatus = 'available' | 'requested' | 'booked';
export type ConsultationRequestStatus = 'requested' | 'booked' | 'rejected' | 'cancelled';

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
}

export interface AdminAvailabilitySlot {
  id: string;
  date: string;
  time_slot: string;
  city: OfflineCity;
  is_open: boolean;
  notes: string | null;
  created_at: string;
}

export interface AdminConsultationRequest {
  id: string;
  request_code: string;
  availability_id: string | null;
  date: string;
  time_slot: string;
  city: OfflineCity;
  client_name: string;
  client_whatsapp: string;
  topic: string;
  location_preference: string | null;
  status: ConsultationRequestStatus;
  admin_note: string | null;
  created_at: string;
  updated_at: string;
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseKey = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ??
  import.meta.env.VITE_SUPABASE_ANON_KEY) as string | undefined;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseKey!)
  : null;
