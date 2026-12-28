import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';
import {
  buildClientBookedMessage,
  buildClientRejectedMessage,
  buildFounderEscalationMessage,
  buildPicApprovalMessage,
  corsHeaders,
  formatIndonesianDate,
  generateSecureHexToken,
  jsonResponse,
  normalizeIndoPhone,
  sendAndLogWhatsApp,
} from '../_shared/whatsapp.ts';

function buildClientWaLink(rawPhone: string, booking: {
  client_name: string;
  request_code: string;
  city: string;
  date: string;
  time_slot: string;
  confirmed_location?: string | null;
}): string {
  const normalized = normalizeIndoPhone(rawPhone);
  const dateLabel = formatIndonesianDate(booking.date);
  const locPart = booking.confirmed_location ? ` Lokasi: ${booking.confirmed_location}.` : '';
  const text = `Halo ${booking.client_name}, saya PIC Veyora Creative Studio untuk jadwal konsultasi offline (${booking.request_code}) di ${booking.city} pada ${dateLabel} pukul ${booking.time_slot} WIB.${locPart} Jadwal sudah terkonfirmasi (Booked), silakan kabari jika ada detail tambahan.`;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const supabaseAdmin = createClient(supabaseUrl, serviceKey);

  try {
    // ===================== GET: Load single booking safely by 256-bit token =====================
    if (req.method === 'GET') {
      const url = new URL(req.url);
      const token = (url.searchParams.get('token') || '').trim();

      if (!/^[a-f0-9]{64}$/i.test(token)) {
        return jsonResponse({ error: 'Token approval tidak valid.' }, 400);
      }

      const { data: booking, error } = await supabaseAdmin
        .from('consultation_bookings')
        .select('*')
        .eq('approval_token', token)
        .single();

      if (error || !booking) {
        return jsonResponse(
          { error: 'Link approval tidak ditemukan, sudah kedaluwarsa, atau sudah dialihkan ke PIC lain.' },
          404
        );
      }

      const [staffRes, cityRes] = await Promise.all([
        booking.assigned_staff_id
          ? supabaseAdmin
              .from('consultation_staff')
              .select('id, name, role, whatsapp_number')
              .eq('id', booking.assigned_staff_id)
              .single()
          : Promise.resolve({ data: null }),
        booking.city_id
          ? supabaseAdmin
              .from('consultation_cities')
              .select('id, name, primary_staff_id, backup_staff_id, default_meeting_note')
              .eq('id', booking.city_id)
              .single()
          : Promise.resolve({ data: null }),
      ]);

      const isExpired =
        booking.status === 'requested' &&
        Boolean(booking.approval_token_expires_at) &&
        Date.parse(booking.approval_token_expires_at) < Date.now();

      const hasBackupCandidate = Boolean(
        cityRes.data?.backup_staff_id &&
          cityRes.data.backup_staff_id !== booking.assigned_staff_id &&
          (booking.relay_count ?? 0) < 1
      );

      return jsonResponse({
        booking: {
          id: booking.id,
          request_code: booking.request_code,
          date: booking.date,
          time_slot: booking.time_slot,
          city: booking.city,
          client_name: booking.client_name,
          client_whatsapp: booking.client_whatsapp,
          topic: booking.topic,
          location_preference: booking.location_preference,
          confirmed_location: booking.confirmed_location,
          status: booking.status,
          rejection_reason: booking.rejection_reason,
          assigned_at: booking.assigned_at,
          responded_at: booking.responded_at,
          relay_count: booking.relay_count ?? 0,
          is_expired: isExpired,
          assigned_staff_name: staffRes.data?.name ?? 'Tim Veyora',
          assigned_staff_role: staffRes.data?.role ?? 'Konsultan Lapangan',
          default_meeting_note: cityRes.data?.default_meeting_note ?? null,
          has_backup_pic: hasBackupCandidate,
          client_whatsapp_href: buildClientWaLink(booking.client_whatsapp, booking),
        },
      });
    }

    // ===================== POST: Approve or Reject =====================
    if (req.method === 'POST') {
      const payload = (await req.json().catch(() => ({}))) as {
        token?: string;
        action?: 'approve' | 'reject';
        confirmedLocation?: string;
        note?: string;
        rejectionReason?: string;
      };

      const token = (payload.token || '').trim();
      if (!/^[a-f0-9]{64}$/i.test(token)) {
        return jsonResponse({ error: 'Token approval tidak valid.' }, 400);
      }

      if (payload.action !== 'approve' && payload.action !== 'reject') {
        return jsonResponse({ error: 'Aksi harus approve atau reject.' }, 400);
      }

      const { data: booking, error } = await supabaseAdmin
        .from('consultation_bookings')
        .select('*')
        .eq('approval_token', token)
        .single();

      if (error || !booking) {
        return jsonResponse(
          { error: 'Link approval tidak ditemukan atau sudah dialihkan ke PIC lain.' },
          404
        );
      }

      if (booking.status !== 'requested') {
        return jsonResponse(
          {
            error: `Pengajuan ini sudah berstatus ${booking.status.toUpperCase()} dan tidak bisa diubah lagi dari link ini.`,
            status: booking.status,
          },
          409
        );
      }

      if (
        booking.approval_token_expires_at &&
        Date.parse(booking.approval_token_expires_at) < Date.now()
      ) {
        return jsonResponse({ error: 'Link approval sudah kedaluwarsa.' }, 410);
      }

      const [settingsRes, staffRes, cityRes] = await Promise.all([
        supabaseAdmin.from('consultation_settings').select('*').eq('id', 1).single(),
        booking.assigned_staff_id
          ? supabaseAdmin
              .from('consultation_staff')
              .select('*')
              .eq('id', booking.assigned_staff_id)
              .single()
          : Promise.resolve({ data: null }),
        booking.city_id
          ? supabaseAdmin
              .from('consultation_cities')
              .select('*')
              .eq('id', booking.city_id)
              .single()
          : Promise.resolve({ data: null }),
      ]);

      const settings = settingsRes.data;
      const currentStaff = staffRes.data;
      const cityRow = cityRes.data;
      const baseUrl = (settings?.site_base_url || 'https://veyoracreativestudio.online').replace(/\/$/, '');

      // ---------- ACTION: APPROVE ----------
      if (payload.action === 'approve') {
        const confirmedLocation =
          payload.confirmedLocation?.trim() ||
          booking.location_preference ||
          cityRow?.default_meeting_note ||
          null;

        const { data: updated, error: updErr } = await supabaseAdmin
          .from('consultation_bookings')
          .update({
            status: 'booked',
            confirmed_location: confirmedLocation,
            admin_note: payload.note?.trim() || booking.admin_note,
            responded_at: new Date().toISOString(),
            responded_by_staff_id: booking.assigned_staff_id,
          })
          .eq('id', booking.id)
          .eq('status', 'requested')
          .eq('approval_token', token)
          .select('*')
          .single();

        if (updErr || !updated) {
          return jsonResponse(
            { error: 'Pengajuan sudah diproses oleh pihak lain.' },
            409
          );
        }

        let notificationStatus: string = 'skipped';
        if (settings?.auto_notify_client_on_approve !== false) {
          const clientMsg = buildClientBookedMessage({
            booking: updated,
            picName: currentStaff?.name || 'Tim Veyora Creative Studio',
            picWhatsapp:
              currentStaff?.whatsapp_number || settings?.founder_whatsapp || '6285177881357',
          });
          const res = await sendAndLogWhatsApp({
            supabaseAdmin,
            bookingId: updated.id,
            recipientRole: 'client',
            recipientName: updated.client_name,
            recipientWhatsapp: updated.client_whatsapp,
            eventType: 'client_booked',
            messageBody: clientMsg,
          });
          notificationStatus = res.deliveryStatus;
        }

        return jsonResponse({
          ok: true,
          outcome: 'booked',
          notificationStatus,
          confirmedLocation,
          clientWhatsappHref: buildClientWaLink(updated.client_whatsapp, updated),
        });
      }

      // ---------- ACTION: REJECT ----------
      const rejectionReason = (payload.rejectionReason || '').trim();
      if (rejectionReason.length < 3) {
        return jsonResponse(
          { error: 'Mohon isi alasan singkat penolakan (minimal 3 karakter).' },
          400
        );
      }

      // Check whether we can automatically relay to Backup PIC
      const canRelay =
        settings?.auto_relay_backup_on_reject !== false &&
        (booking.relay_count ?? 0) < 1 &&
        Boolean(cityRow?.backup_staff_id) &&
        cityRow.backup_staff_id !== booking.assigned_staff_id;

      if (canRelay && cityRow?.backup_staff_id) {
        const { data: backupStaff } = await supabaseAdmin
          .from('consultation_staff')
          .select('*')
          .eq('id', cityRow.backup_staff_id)
          .eq('is_active', true)
          .single();

        if (backupStaff) {
          // Verify backup PIC does not have a conflicting active booking on same date & time
          const { count: conflictCount } = await supabaseAdmin
            .from('consultation_bookings')
            .select('id', { count: 'exact', head: true })
            .eq('assigned_staff_id', backupStaff.id)
            .eq('date', booking.date)
            .eq('time_slot', booking.time_slot)
            .in('status', ['requested', 'booked'])
            .neq('id', booking.id);

          if ((conflictCount ?? 0) === 0) {
            const nextToken = generateSecureHexToken(32);
            const relayNote = [
              booking.admin_note,
              `[${currentStaff?.name || 'PIC Utama'} menolak: ${rejectionReason}] -> Estafet otomatis ke ${backupStaff.name}`,
            ]
              .filter(Boolean)
              .join(' | ');

            const { data: relayed, error: relayErr } = await supabaseAdmin
              .from('consultation_bookings')
              .update({
                assigned_staff_id: backupStaff.id,
                approval_token: nextToken,
                assigned_at: new Date().toISOString(),
                reminder_sent_at: null,
                escalated_at: null,
                relay_count: (booking.relay_count ?? 0) + 1,
                admin_note: relayNote,
              })
              .eq('id', booking.id)
              .eq('status', 'requested')
              .eq('approval_token', token)
              .select('*')
              .single();

            if (!relayErr && relayed) {
              const newApprovalUrl = `${baseUrl}/approval/${nextToken}`;
              const relayMsg = buildPicApprovalMessage({
                picName: backupStaff.name,
                booking: relayed,
                approvalUrl: newApprovalUrl,
                isBackupRelay: true,
                previousReason: rejectionReason,
              });

              const notifyRes = await sendAndLogWhatsApp({
                supabaseAdmin,
                bookingId: relayed.id,
                recipientRole: 'backup_pic',
                recipientName: backupStaff.name,
                recipientWhatsapp: backupStaff.whatsapp_number,
                eventType: 'backup_relay',
                messageBody: relayMsg,
              });

              return jsonResponse({
                ok: true,
                outcome: 'relayed_to_backup',
                backupStaffName: backupStaff.name,
                notificationStatus: notifyRes.deliveryStatus,
              });
            }
          }
        }
      }

      // No eligible backup PIC -> mark rejected, alert Founder, notify Client to reschedule
      const { data: rejectedRow, error: rejErr } = await supabaseAdmin
        .from('consultation_bookings')
        .update({
          status: 'rejected',
          rejection_reason: rejectionReason,
          responded_at: new Date().toISOString(),
          responded_by_staff_id: booking.assigned_staff_id,
        })
        .eq('id', booking.id)
        .eq('status', 'requested')
        .eq('approval_token', token)
        .select('*')
        .single();

      if (rejErr || !rejectedRow) {
        return jsonResponse({ error: 'Pengajuan sudah diproses sebelumnya.' }, 409);
      }

      const founderWa = settings?.founder_whatsapp || '6285177881357';
      const founderMsg = buildFounderEscalationMessage({
        booking: rejectedRow,
        picName: currentStaff?.name || 'PIC Kota',
        reason: 'rejected',
        rejectionReason,
        adminUrl: `${baseUrl}/admin/jadwal`,
      });

      const clientMsg = buildClientRejectedMessage({
        booking: rejectedRow,
        bookingPageUrl: `${baseUrl}/konsultasi`,
        studioWhatsapp: founderWa,
      });

      await Promise.all([
        sendAndLogWhatsApp({
          supabaseAdmin,
          bookingId: rejectedRow.id,
          recipientRole: 'founder',
          recipientName: 'Founder / Admin Veyora',
          recipientWhatsapp: founderWa,
          eventType: 'founder_rejected_alert',
          messageBody: founderMsg,
        }),
        sendAndLogWhatsApp({
          supabaseAdmin,
          bookingId: rejectedRow.id,
          recipientRole: 'client',
          recipientName: rejectedRow.client_name,
          recipientWhatsapp: rejectedRow.client_whatsapp,
          eventType: 'client_rejected',
          messageBody: clientMsg,
        }),
      ]);

      return jsonResponse({
        ok: true,
        outcome: 'rejected',
      });
    }

    return jsonResponse({ error: 'Method not allowed' }, 405);
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      500
    );
  }
});
