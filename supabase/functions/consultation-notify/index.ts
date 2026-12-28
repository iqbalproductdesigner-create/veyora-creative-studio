import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';
import {
  buildClientBookedMessage,
  buildClientRejectedMessage,
  buildPicApprovalMessage,
  corsHeaders,
  generateSecureHexToken,
  jsonResponse,
  sendAndLogWhatsApp,
} from '../_shared/whatsapp.ts';

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const supabaseAdmin = createClient(supabaseUrl, serviceKey);

  try {
    const body = (await req.json().catch(() => ({}))) as {
      action?: string;
      bookingId?: string;
      targetStaffId?: string;
      status?: string;
    };

    const action = body.action ?? 'new_request';

    // Helper: verify authenticated Admin JWT for admin-only actions
    const requireAdmin = async () => {
      const authHeader = req.headers.get('Authorization') ?? '';
      const jwt = authHeader.replace(/^Bearer\s+/i, '').trim();
      if (!jwt) return null;
      const { data, error } = await supabaseAdmin.auth.getUser(jwt);
      if (error || !data.user) return null;
      return data.user;
    };

    if (action === 'gateway_status') {
      const admin = await requireAdmin();
      if (!admin) return jsonResponse({ error: 'Unauthorized' }, 401);
      const hasToken = Boolean(Deno.env.get('FONNTE_TOKEN')?.trim());
      return jsonResponse({
        provider: 'fonnte',
        mode: hasToken ? 'live' : 'dry_run',
      });
    }

    if (!body.bookingId) {
      return jsonResponse({ error: 'bookingId wajib diisi.' }, 400);
    }

    const { data: settings } = await supabaseAdmin
      .from('consultation_settings')
      .select('*')
      .eq('id', 1)
      .single();

    const baseUrl = (settings?.site_base_url || 'https://veyoracreativestudio.online').replace(/\/$/, '');

    const { data: booking, error: bookingErr } = await supabaseAdmin
      .from('consultation_bookings')
      .select('*')
      .eq('id', body.bookingId)
      .single();

    if (bookingErr || !booking) {
      return jsonResponse({ error: 'Data pengajuan tidak ditemukan.' }, 404);
    }

    // 1. Public idempotent trigger right after client submits a booking
    if (action === 'new_request') {
      if (booking.status !== 'requested') {
        return jsonResponse({ ok: true, skipped: 'status_not_requested' });
      }

      // Idempotency guard: prevent duplicate sends for the same booking
      const { count } = await supabaseAdmin
        .from('consultation_notification_logs')
        .select('id', { count: 'exact', head: true })
        .eq('booking_id', booking.id)
        .eq('event_type', 'new_request');

      if ((count ?? 0) > 0) {
        return jsonResponse({ ok: true, skipped: 'already_notified' });
      }

      // Resolve recipient PIC (fallback to founder)
      let staff = null;
      if (booking.assigned_staff_id) {
        const { data } = await supabaseAdmin
          .from('consultation_staff')
          .select('*')
          .eq('id', booking.assigned_staff_id)
          .single();
        staff = data;
      }

      const recipientName = staff?.name || 'Admin Veyora';
      const recipientWhatsapp =
        staff?.whatsapp_number || settings?.founder_whatsapp || '6285177881357';
      const approvalUrl = `${baseUrl}/approval/${booking.approval_token}`;

      const msg = buildPicApprovalMessage({
        picName: recipientName,
        booking,
        approvalUrl,
      });

      const result = await sendAndLogWhatsApp({
        supabaseAdmin,
        bookingId: booking.id,
        recipientRole: staff ? 'primary_pic' : 'founder',
        recipientName,
        recipientWhatsapp,
        eventType: 'new_request',
        messageBody: msg,
      });

      return jsonResponse({
        ok: true,
        deliveryStatus: result.deliveryStatus,
        picName: recipientName,
      });
    }

    // All actions below require authenticated Admin JWT
    const admin = await requireAdmin();
    if (!admin) {
      return jsonResponse({ error: 'Unauthorized' }, 401);
    }

    // 2. Manual resend WA to current assigned PIC
    if (action === 'manual_resend') {
      let staff = null;
      if (booking.assigned_staff_id) {
        const { data } = await supabaseAdmin
          .from('consultation_staff')
          .select('*')
          .eq('id', booking.assigned_staff_id)
          .single();
        staff = data;
      }

      const recipientName = staff?.name || 'Admin Veyora';
      const recipientWhatsapp =
        staff?.whatsapp_number || settings?.founder_whatsapp || '6285177881357';
      const approvalUrl = `${baseUrl}/approval/${booking.approval_token}`;

      const msg = buildPicApprovalMessage({
        picName: recipientName,
        booking,
        approvalUrl,
        isBackupRelay: booking.relay_count > 0,
      });

      const result = await sendAndLogWhatsApp({
        supabaseAdmin,
        bookingId: booking.id,
        recipientRole: booking.relay_count > 0 ? 'backup_pic' : 'primary_pic',
        recipientName,
        recipientWhatsapp,
        eventType: 'manual_resend',
        messageBody: msg,
      });

      return jsonResponse({
        ok: true,
        deliveryStatus: result.deliveryStatus,
        recipientName,
      });
    }

    // 3. Manual relay/reassign to another staff (or city backup PIC) + rotate token
    if (action === 'manual_relay') {
      if (booking.status !== 'requested') {
        return jsonResponse({ error: 'Hanya pengajuan berstatus Requested yang bisa diestafet.' }, 409);
      }

      let targetStaffId = body.targetStaffId || null;
      if (!targetStaffId && booking.city_id) {
        const { data: cityRow } = await supabaseAdmin
          .from('consultation_cities')
          .select('backup_staff_id, primary_staff_id')
          .eq('id', booking.city_id)
          .single();
        targetStaffId =
          cityRow?.backup_staff_id && cityRow.backup_staff_id !== booking.assigned_staff_id
            ? cityRow.backup_staff_id
            : cityRow?.primary_staff_id && cityRow.primary_staff_id !== booking.assigned_staff_id
              ? cityRow.primary_staff_id
              : null;
      }

      if (!targetStaffId) {
        return jsonResponse(
          { error: 'Belum ada PIC Cadangan yang ditentukan untuk kota ini.' },
          400
        );
      }

      const { data: targetStaff } = await supabaseAdmin
        .from('consultation_staff')
        .select('*')
        .eq('id', targetStaffId)
        .eq('is_active', true)
        .single();

      if (!targetStaff) {
        return jsonResponse({ error: 'Staff tujuan tidak ditemukan atau nonaktif.' }, 404);
      }

      const newToken = generateSecureHexToken(32);
      const { error: updErr } = await supabaseAdmin
        .from('consultation_bookings')
        .update({
          assigned_staff_id: targetStaff.id,
          approval_token: newToken,
          assigned_at: new Date().toISOString(),
          reminder_sent_at: null,
          escalated_at: null,
          relay_count: (booking.relay_count ?? 0) + 1,
        })
        .eq('id', booking.id);

      if (updErr) {
        return jsonResponse({ error: updErr.message }, 409);
      }

      const approvalUrl = `${baseUrl}/approval/${newToken}`;
      const msg = buildPicApprovalMessage({
        picName: targetStaff.name,
        booking,
        approvalUrl,
        isBackupRelay: true,
        previousReason: 'Dialihkan oleh Admin',
      });

      const result = await sendAndLogWhatsApp({
        supabaseAdmin,
        bookingId: booking.id,
        recipientRole: 'backup_pic',
        recipientName: targetStaff.name,
        recipientWhatsapp: targetStaff.whatsapp_number,
        eventType: 'backup_relay',
        messageBody: msg,
      });

      return jsonResponse({
        ok: true,
        deliveryStatus: result.deliveryStatus,
        assignedStaffName: targetStaff.name,
      });
    }

    // 4. Notify client when Admin directly approves/rejects from /admin dashboard
    if (action === 'admin_status_notify') {
      const nextStatus = body.status || booking.status;
      if (nextStatus === 'booked' && settings?.auto_notify_client_on_approve !== false) {
        let staff = null;
        if (booking.assigned_staff_id) {
          const { data } = await supabaseAdmin
            .from('consultation_staff')
            .select('name, whatsapp_number')
            .eq('id', booking.assigned_staff_id)
            .single();
          staff = data;
        }
        const msg = buildClientBookedMessage({
          booking,
          picName: staff?.name || 'Tim Veyora Creative Studio',
          picWhatsapp: staff?.whatsapp_number || settings?.founder_whatsapp || '6285177881357',
        });
        const result = await sendAndLogWhatsApp({
          supabaseAdmin,
          bookingId: booking.id,
          recipientRole: 'client',
          recipientName: booking.client_name,
          recipientWhatsapp: booking.client_whatsapp,
          eventType: 'client_booked',
          messageBody: msg,
        });
        return jsonResponse({ ok: true, deliveryStatus: result.deliveryStatus });
      }

      if (nextStatus === 'rejected') {
        const msg = buildClientRejectedMessage({
          booking,
          bookingPageUrl: `${baseUrl}/konsultasi`,
          studioWhatsapp: settings?.founder_whatsapp || '6285177881357',
        });
        const result = await sendAndLogWhatsApp({
          supabaseAdmin,
          bookingId: booking.id,
          recipientRole: 'client',
          recipientName: booking.client_name,
          recipientWhatsapp: booking.client_whatsapp,
          eventType: 'client_rejected',
          messageBody: msg,
        });
        return jsonResponse({ ok: true, deliveryStatus: result.deliveryStatus });
      }

      return jsonResponse({ ok: true, skipped: 'no_notification_for_status' });
    }

    return jsonResponse({ error: `Action tidak dikenal: ${action}` }, 400);
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      500
    );
  }
});
