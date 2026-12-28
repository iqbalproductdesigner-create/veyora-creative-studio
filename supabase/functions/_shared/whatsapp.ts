import type { SupabaseClient } from 'npm:@supabase/supabase-js@2';

export const corsHeaders: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-cron-secret',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
    },
  });
}

export function normalizeIndoPhone(raw: string): string {
  const digits = (raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('62')) return digits;
  return `62${digits}`;
}

export function formatIndonesianDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const d = new Date(Date.UTC(year, (month ?? 1) - 1, day ?? 1, 5, 0, 0));
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(d);
}

export function generateSecureHexToken(bytesLength = 32): string {
  const bytes = new Uint8Array(bytesLength);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export type NotificationEventType =
  | 'new_request'
  | 'backup_relay'
  | 'sla_reminder'
  | 'sla_escalation'
  | 'client_booked'
  | 'client_rejected'
  | 'founder_rejected_alert'
  | 'manual_resend';

export type RecipientRole = 'primary_pic' | 'backup_pic' | 'client' | 'founder';

export interface SendWhatsAppParams {
  supabaseAdmin: SupabaseClient;
  bookingId: string;
  recipientRole: RecipientRole;
  recipientName: string;
  recipientWhatsapp: string;
  eventType: NotificationEventType;
  messageBody: string;
}

export async function sendAndLogWhatsApp(params: SendWhatsAppParams): Promise<{
  deliveryStatus: 'sent' | 'dry_run' | 'failed';
  providerResponse: Record<string, unknown>;
}> {
  const normalizedTarget = normalizeIndoPhone(params.recipientWhatsapp);
  const fonnteToken = Deno.env.get('FONNTE_TOKEN')?.trim() || '';

  let deliveryStatus: 'sent' | 'dry_run' | 'failed' = 'dry_run';
  let providerResponse: Record<string, unknown> = {
    mode: 'dry_run',
    note: 'FONNTE_TOKEN belum dipasang di Supabase Edge Function Secrets. Pesan dicatat sebagai simulasi.',
  };

  if (fonnteToken && normalizedTarget) {
    try {
      const formData = new FormData();
      formData.append('target', normalizedTarget);
      formData.append('message', params.messageBody);
      formData.append('countryCode', '62');

      const res = await fetch('https://api.fonnte.com/send', {
        method: 'POST',
        headers: {
          Authorization: fonnteToken,
        },
        body: formData,
      });

      const parsed = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      const ok = res.ok && parsed.status !== false;
      deliveryStatus = ok ? 'sent' : 'failed';
      providerResponse = {
        httpStatus: res.status,
        ...parsed,
      };
    } catch (err) {
      deliveryStatus = 'failed';
      providerResponse = {
        error: err instanceof Error ? err.message : 'Network error calling Fonnte API',
      };
    }
  } else if (!normalizedTarget) {
    deliveryStatus = 'failed';
    providerResponse = { error: 'Nomor WhatsApp penerima kosong atau tidak valid.' };
  }

  await params.supabaseAdmin.from('consultation_notification_logs').insert({
    booking_id: params.bookingId,
    recipient_role: params.recipientRole,
    recipient_name: params.recipientName,
    recipient_whatsapp: normalizedTarget || params.recipientWhatsapp,
    event_type: params.eventType,
    message_body: params.messageBody,
    provider: 'fonnte',
    delivery_status: deliveryStatus,
    provider_response: providerResponse,
  });

  return { deliveryStatus, providerResponse };
}

export interface BookingMessageData {
  request_code: string;
  client_name: string;
  client_whatsapp: string;
  city: string;
  date: string;
  time_slot: string;
  topic: string;
  location_preference?: string | null;
  confirmed_location?: string | null;
  rejection_reason?: string | null;
}

export function buildPicApprovalMessage(params: {
  picName: string;
  booking: BookingMessageData;
  approvalUrl: string;
  isBackupRelay?: boolean;
  isReminder?: boolean;
  previousReason?: string | null;
  elapsedHours?: number;
}): string {
  const { picName, booking, approvalUrl } = params;
  const dateLabel = formatIndonesianDate(booking.date);
  const locationLabel = booking.location_preference || 'Disepakati bersama klien';

  const header = params.isReminder
    ? `*[REMINDER SLA · ${Math.round(params.elapsedHours ?? 2)} JAM] Pengajuan Konsultasi Offline*`
    : params.isBackupRelay
      ? `*[ESTAFET PIC CADANGAN] Pengajuan Konsultasi Offline*`
      : `*[PENGAJUAN BARU] Konsultasi Offline Veyora*`;

  const lines = [
    header,
    '',
    `Halo ${picName}, ada jadwal konsultasi tatap muka untuk area *${booking.city}* yang perlu segera dikonfirmasi:`,
    '',
    `Kode: *${booking.request_code}*`,
    `Klien: *${booking.client_name}*`,
    `WA Klien: ${booking.client_whatsapp}`,
    `Waktu: *${dateLabel}*, pukul *${booking.time_slot} WIB*`,
    `Lokasi: ${locationLabel}`,
    `Topik: ${booking.topic}`,
  ];

  if (params.isBackupRelay && params.previousReason) {
    lines.push(`Catatan Estafet: PIC Utama berhalangan (${params.previousReason})`);
  }

  lines.push(
    '',
    'Silakan buka link berikut untuk *Setujui* atau *Tolak* jadwal (tanpa perlu login):',
    approvalUrl,
    '',
    'Mohon segera diproses agar klien mendapat kepastian jadwal.'
  );

  return lines.join('\n');
}

export function buildClientBookedMessage(params: {
  booking: BookingMessageData;
  picName: string;
  picWhatsapp: string;
}): string {
  const { booking, picName, picWhatsapp } = params;
  const dateLabel = formatIndonesianDate(booking.date);
  const locationText =
    booking.confirmed_location || booking.location_preference || 'Akan dikonfirmasi bersama PIC';

  return [
    '*[TERKONFIRMASI · BOOKED] Konsultasi Offline Veyora Creative Studio*',
    '',
    `Halo ${booking.client_name}, pengajuan jadwal konsultasi tatap muka Anda telah *DISETUJUI*:`,
    '',
    `Kode Booking: *${booking.request_code}*`,
    `Kota: *${booking.city}*`,
    `Waktu: *${dateLabel}*, pukul *${booking.time_slot} WIB*`,
    `Titik Lokasi: ${locationText}`,
    `PIC yang Menemui: *${picName}* (${picWhatsapp})`,
    '',
    'Jika ada penyesuaian lokasi atau waktu, Anda dapat langsung menghubungi PIC di nomor di atas. Sampai jumpa!',
  ].join('\n');
}

export function buildClientRejectedMessage(params: {
  booking: BookingMessageData;
  bookingPageUrl: string;
  studioWhatsapp: string;
}): string {
  const { booking, bookingPageUrl, studioWhatsapp } = params;
  const dateLabel = formatIndonesianDate(booking.date);

  return [
    '*[PENJADWALAN ULANG] Konsultasi Offline Veyora Creative Studio*',
    '',
    `Halo ${booking.client_name}, mohon maaf untuk pengajuan *${booking.request_code}* di *${booking.city}* pada *${dateLabel} pukul ${booking.time_slot} WIB* tim lapangan kami sedang tidak tersedia.`,
    '',
    'Anda dapat memilih slot waktu kosong lain di sini:',
    bookingPageUrl,
    '',
    `Atau balas/hubungi admin kami di ${studioWhatsapp} agar kami bantu carikan jadwal alternatif tercepat.`,
  ].join('\n');
}

export function buildFounderEscalationMessage(params: {
  booking: BookingMessageData;
  picName: string;
  reason: 'sla' | 'rejected';
  elapsedHours?: number;
  rejectionReason?: string | null;
  adminUrl: string;
}): string {
  const { booking, picName, adminUrl } = params;
  const dateLabel = formatIndonesianDate(booking.date);

  if (params.reason === 'sla') {
    return [
      `*[ESKALASI SLA · ${Math.round(params.elapsedHours ?? 4)} JAM] Request Belum Diproses*`,
      '',
      `Kode: *${booking.request_code}* (${booking.city})`,
      `PIC Ditugaskan: *${picName}*`,
      `Klien: ${booking.client_name} (${booking.client_whatsapp})`,
      `Jadwal: ${dateLabel}, ${booking.time_slot} WIB`,
      '',
      'PIC belum merespons dalam batas SLA. Silakan ambil alih atau estafet melalui Admin:',
      adminUrl,
    ].join('\n');
  }

  return [
    '*[ALERT ADMIN] Request Konsultasi Ditolak & Butuh Follow-up*',
    '',
    `Kode: *${booking.request_code}* (${booking.city})`,
    `PIC Terakhir: *${picName}*`,
    `Alasan: ${params.rejectionReason || '-'}`,
    `Klien: ${booking.client_name} (${booking.client_whatsapp})`,
    `Jadwal: ${dateLabel}, ${booking.time_slot} WIB`,
    '',
    'Tidak ada PIC cadangan yang tersedia. Cek detail & follow-up di Admin:',
    adminUrl,
  ].join('\n');
}
