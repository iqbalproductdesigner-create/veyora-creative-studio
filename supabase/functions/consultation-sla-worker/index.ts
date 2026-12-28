import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';
import {
  buildFounderEscalationMessage,
  buildPicApprovalMessage,
  corsHeaders,
  jsonResponse,
  sendAndLogWhatsApp,
} from '../_shared/whatsapp.ts';

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const supabaseAdmin = createClient(supabaseUrl, serviceKey);

  try {
    // Authorize via internal pg_cron secret OR authenticated Admin JWT
    const cronSecret = req.headers.get('x-cron-secret')?.trim() || '';
    let authorized = false;

    if (cronSecret) {
      const { data: validCron } = await supabaseAdmin.rpc('verify_sla_cron_secret', {
        p_secret: cronSecret,
      });
      authorized = Boolean(validCron);
    }

    if (!authorized) {
      const authHeader = req.headers.get('Authorization') ?? '';
      const jwt = authHeader.replace(/^Bearer\s+/i, '').trim();
      if (jwt) {
        const { data, error } = await supabaseAdmin.auth.getUser(jwt);
        if (!error && data.user) {
          authorized = true;
        }
      }
    }

    if (!authorized) {
      return jsonResponse({ error: 'Unauthorized' }, 401);
    }

    const { data: settings } = await supabaseAdmin
      .from('consultation_settings')
      .select('*')
      .eq('id', 1)
      .single();

    const reminderHours = settings?.reminder_after_hours ?? 2;
    const escalateHours = settings?.escalate_after_hours ?? 4;
    const founderWa = settings?.founder_whatsapp || '6285177881357';
    const baseUrl = (settings?.site_base_url || 'https://veyoracreativestudio.online').replace(/\/$/, '');

    const todayJakarta = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Jakarta',
    }).format(new Date());

    const { data: pendingBookings, error } = await supabaseAdmin
      .from('consultation_bookings')
      .select('*')
      .eq('status', 'requested')
      .gte('date', todayJakarta)
      .order('assigned_at', { ascending: true });

    if (error) {
      return jsonResponse({ error: error.message }, 500);
    }

    const staffIds = Array.from(
      new Set((pendingBookings ?? []).map((b) => b.assigned_staff_id).filter(Boolean))
    );

    const staffMap = new Map<string, { id: string; name: string; whatsapp_number: string }>();
    if (staffIds.length > 0) {
      const { data: staffRows } = await supabaseAdmin
        .from('consultation_staff')
        .select('id, name, whatsapp_number')
        .in('id', staffIds);
      for (const s of staffRows ?? []) {
        staffMap.set(s.id, s);
      }
    }

    const nowMs = Date.now();
    let remindersSent = 0;
    let escalationsSent = 0;

    for (const booking of pendingBookings ?? []) {
      const assignedMs = Date.parse(booking.assigned_at || booking.created_at);
      if (Number.isNaN(assignedMs)) continue;
      const elapsedHours = (nowMs - assignedMs) / (1000 * 60 * 60);
      const pic = booking.assigned_staff_id ? staffMap.get(booking.assigned_staff_id) : undefined;
      const picName = pic?.name || 'PIC Kota';

      // Stage 1: Reminder to assigned PIC after reminderHours
      if (elapsedHours >= reminderHours && !booking.reminder_sent_at && pic?.whatsapp_number) {
        const approvalUrl = `${baseUrl}/approval/${booking.approval_token}`;
        const msg = buildPicApprovalMessage({
          picName,
          booking,
          approvalUrl,
          isReminder: true,
          elapsedHours,
        });

        await sendAndLogWhatsApp({
          supabaseAdmin,
          bookingId: booking.id,
          recipientRole: (booking.relay_count ?? 0) > 0 ? 'backup_pic' : 'primary_pic',
          recipientName: picName,
          recipientWhatsapp: pic.whatsapp_number,
          eventType: 'sla_reminder',
          messageBody: msg,
        });

        await supabaseAdmin
          .from('consultation_bookings')
          .update({ reminder_sent_at: new Date().toISOString() })
          .eq('id', booking.id);

        remindersSent += 1;
      }

      // Stage 2: Escalation to Founder after escalateHours
      if (elapsedHours >= escalateHours && !booking.escalated_at) {
        const escMsg = buildFounderEscalationMessage({
          booking,
          picName,
          reason: 'sla',
          elapsedHours,
          adminUrl: `${baseUrl}/admin/jadwal`,
        });

        await sendAndLogWhatsApp({
          supabaseAdmin,
          bookingId: booking.id,
          recipientRole: 'founder',
          recipientName: 'Founder / Admin Veyora',
          recipientWhatsapp: founderWa,
          eventType: 'sla_escalation',
          messageBody: escMsg,
        });

        await supabaseAdmin
          .from('consultation_bookings')
          .update({ escalated_at: new Date().toISOString() })
          .eq('id', booking.id);

        escalationsSent += 1;
      }
    }

    return jsonResponse({
      ok: true,
      checked: pendingBookings?.length ?? 0,
      remindersSent,
      escalationsSent,
      reminderHours,
      escalateHours,
    });
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      500
    );
  }
});
