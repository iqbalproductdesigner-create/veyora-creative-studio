import { type FormEvent, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  Loader2,
  Play,
  Save,
  Send,
} from 'lucide-react';
import {
  supabase,
  type ConsultationNotificationLog,
  type ConsultationSettings,
  type NotificationEventType,
} from '../../lib/supabase';

interface SlaNotificationPanelProps {
  settings: ConsultationSettings | null;
  logs: ConsultationNotificationLog[];
  bookingCodeMap: Map<string, string>;
  onRefresh: () => Promise<void>;
  onNotify: (type: 'success' | 'error', text: string) => void;
}

const EVENT_LABELS: Record<NotificationEventType, string> = {
  new_request: 'Pengajuan Baru → PIC',
  backup_relay: 'Estafet → PIC Cadangan',
  sla_reminder: 'Reminder SLA → PIC',
  sla_escalation: 'Eskalasi SLA → Founder',
  client_booked: 'Konfirmasi Booked → Klien',
  client_rejected: 'Reschedule → Klien',
  founder_rejected_alert: 'Alert Penolakan → Founder',
  manual_resend: 'Kirim Ulang → PIC',
};

function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}

export function SlaNotificationPanel({
  settings,
  logs,
  bookingCodeMap,
  onRefresh,
  onNotify,
}: SlaNotificationPanelProps) {
  const [reminderHours, setReminderHours] = useState(settings?.reminder_after_hours ?? 2);
  const [escalateHours, setEscalateHours] = useState(settings?.escalate_after_hours ?? 4);
  const [founderWhatsapp, setFounderWhatsapp] = useState(
    settings?.founder_whatsapp ?? '6285177881357'
  );
  const [siteBaseUrl, setSiteBaseUrl] = useState(
    settings?.site_base_url ?? 'https://veyoracreativestudio.online'
  );
  const [autoNotifyClient, setAutoNotifyClient] = useState(
    settings?.auto_notify_client_on_approve ?? true
  );
  const [autoRelayBackup, setAutoRelayBackup] = useState(
    settings?.auto_relay_backup_on_reject ?? true
  );
  const [saving, setSaving] = useState(false);
  const [runningSla, setRunningSla] = useState(false);
  const [gatewayMode, setGatewayMode] = useState<'loading' | 'live' | 'dry_run'>('loading');
  const [statusFilter, setStatusFilter] = useState<'all' | 'sent' | 'dry_run' | 'failed'>('all');
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);

  useEffect(() => {
    if (!settings) return;
    setReminderHours(settings.reminder_after_hours);
    setEscalateHours(settings.escalate_after_hours);
    setFounderWhatsapp(settings.founder_whatsapp);
    setSiteBaseUrl(settings.site_base_url);
    setAutoNotifyClient(settings.auto_notify_client_on_approve);
    setAutoRelayBackup(settings.auto_relay_backup_on_reject);
  }, [settings]);

  useEffect(() => {
    if (!supabase) return;
    void supabase.functions
      .invoke('consultation-notify', { body: { action: 'gateway_status' } })
      .then(({ data, error }) => {
        if (!error && data?.mode === 'live') {
          setGatewayMode('live');
        } else {
          setGatewayMode('dry_run');
        }
      });
  }, []);

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;

    if (escalateHours <= reminderHours) {
      onNotify('error', 'Jam eskalasi Founder harus lebih besar dari jam reminder PIC.');
      return;
    }

    setSaving(true);
    const { error } = await supabase
      .from('consultation_settings')
      .upsert(
        {
          id: 1,
          reminder_after_hours: Number(reminderHours),
          escalate_after_hours: Number(escalateHours),
          founder_whatsapp: founderWhatsapp.replace(/\D/g, '').replace(/^0/, '62'),
          site_base_url: siteBaseUrl.trim().replace(/\/$/, ''),
          auto_notify_client_on_approve: autoNotifyClient,
          auto_relay_backup_on_reject: autoRelayBackup,
        },
        { onConflict: 'id' }
      );
    setSaving(false);

    if (error) {
      onNotify('error', error.message || 'Gagal menyimpan pengaturan SLA.');
      return;
    }

    onNotify('success', 'Pengaturan SLA & notifikasi WhatsApp berhasil diperbarui.');
    await onRefresh();
  };

  const handleTriggerSlaNow = async () => {
    if (!supabase) return;
    setRunningSla(true);
    const { data, error } = await supabase.functions.invoke('consultation-sla-worker', {
      body: { source: 'admin_manual' },
    });
    setRunningSla(false);

    if (error) {
      onNotify('error', error.message || 'Gagal menjalankan pengecekan SLA.');
      return;
    }

    onNotify(
      'success',
      `Cek SLA selesai: ${data?.checked ?? 0} request diperiksa, ${data?.remindersSent ?? 0} reminder & ${data?.escalationsSent ?? 0} eskalasi diproses.`
    );
    await onRefresh();
  };

  const filteredLogs = logs.filter((l) =>
    statusFilter === 'all' ? true : l.delivery_status === statusFilter
  );

  return (
    <div className="space-y-8 p-5 sm:p-6">
      {/* ===================== 1. GATEWAY STATUS & SLA CONFIG ===================== */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSaveSettings}
          className="rounded-xl border border-border-subtle bg-surface-muted/50 p-5 lg:col-span-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Clock size={15} strokeWidth={1.5} className="text-brand-accent" />
              <h2 className="text-sm font-semibold text-text-primary">
                Aturan SLA &amp; Otomatisasi WhatsApp
              </h2>
            </div>
            <span className="font-mono text-[11px] text-brand-accent">Cron aktif tiap 15 menit</span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="sla-reminder" className="block text-xs font-medium text-text-primary">
                Reminder ke PIC setelah (jam)
              </label>
              <input
                id="sla-reminder"
                type="number"
                min={1}
                max={48}
                required
                value={reminderHours}
                onChange={(e) => setReminderHours(Number(e.target.value))}
                className="mt-1 h-9 w-full rounded-lg border border-border-subtle bg-surface-base px-3 font-mono text-xs tabular-nums text-text-primary focus:border-brand-primary focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="sla-escalate" className="block text-xs font-medium text-text-primary">
                Eskalasi ke Founder setelah (jam)
              </label>
              <input
                id="sla-escalate"
                type="number"
                min={2}
                max={72}
                required
                value={escalateHours}
                onChange={(e) => setEscalateHours(Number(e.target.value))}
                className="mt-1 h-9 w-full rounded-lg border border-border-subtle bg-surface-base px-3 font-mono text-xs tabular-nums text-text-primary focus:border-brand-primary focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="founder-wa" className="block text-xs font-medium text-text-primary">
                Nomor WA Founder / Eskalasi
              </label>
              <input
                id="founder-wa"
                type="tel"
                required
                value={founderWhatsapp}
                onChange={(e) => setFounderWhatsapp(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-border-subtle bg-surface-base px-3 font-mono text-xs tabular-nums text-text-primary focus:border-brand-primary focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="site-base-url" className="block text-xs font-medium text-text-primary">
                Domain Link Approval
              </label>
              <input
                id="site-base-url"
                type="url"
                required
                value={siteBaseUrl}
                onChange={(e) => setSiteBaseUrl(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-border-subtle bg-surface-base px-3 font-mono text-xs text-text-primary focus:border-brand-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4 space-y-2.5 border-t border-border-subtle pt-4">
            <label className="flex items-center gap-2.5 text-xs text-text-primary">
              <input
                type="checkbox"
                checked={autoNotifyClient}
                onChange={(e) => setAutoNotifyClient(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-border-subtle accent-brand-primary"
              />
              <span>Otomatis kirim WA konfirmasi Booked ke Klien saat PIC menyetujui</span>
            </label>
            <label className="flex items-center gap-2.5 text-xs text-text-primary">
              <input
                type="checkbox"
                checked={autoRelayBackup}
                onChange={(e) => setAutoRelayBackup(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-border-subtle accent-brand-primary"
              />
              <span>Otomatis estafet ke PIC Cadangan saat PIC Utama menolak</span>
            </label>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand-primary px-4 text-xs font-medium text-text-on-dark transition-colors hover:bg-brand-primary-hover disabled:opacity-50"
            >
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} strokeWidth={1.5} />}
              <span>Simpan Pengaturan</span>
            </button>
            <button
              type="button"
              disabled={runningSla}
              onClick={() => void handleTriggerSlaNow()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-subtle bg-surface-base px-3.5 text-xs font-medium text-text-primary transition-colors hover:border-brand-primary disabled:opacity-50"
            >
              {runningSla ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Play size={13} strokeWidth={1.5} />
              )}
              <span>Jalankan Cek SLA Sekarang</span>
            </button>
          </div>
        </form>

        {/* Status WA Gateway */}
        <div className="flex flex-col justify-between rounded-xl border border-border-subtle bg-surface-base p-5 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-primary">
                <Send size={14} strokeWidth={1.5} className="text-brand-accent" />
                <span>Status WhatsApp Gateway</span>
              </span>
              {gatewayMode === 'live' ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800">
                  <CheckCircle2 size={11} strokeWidth={2} />
                  Live · Fonnte
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800">
                  <AlertTriangle size={11} strokeWidth={2} />
                  Dry-Run Mode
                </span>
              )}
            </div>

            {gatewayMode === 'live' ? (
              <p className="mt-3 text-xs leading-[1.6] text-text-secondary">
                Secret <code className="rounded bg-surface-muted px-1 py-0.5 font-mono text-[11px]">FONNTE_TOKEN</code> aktif.
                Semua notifikasi ke PIC, estafet cadangan, reminder SLA, dan konfirmasi klien dikirim
                otomatis lewat WhatsApp.
              </p>
            ) : (
              <div className="mt-3 space-y-2.5 text-xs leading-[1.6] text-text-secondary">
                <p>
                  Sistem berjalan penuh dalam <strong className="font-medium text-text-primary">Mode Simulasi (Dry-Run)</strong>{' '}
                  karena secret <code className="rounded bg-surface-muted px-1 py-0.5 font-mono text-[11px]">FONNTE_TOKEN</code>{' '}
                  belum dipasang.
                </p>
                <p>
                  Seluruh pesan WA dan Magic Approval Link tetap terbentuk lengkap di tabel log di
                  bawah. Untuk mengaktifkan kirim WA otomatis real, cukup tambahkan secret{' '}
                  <code className="rounded bg-surface-muted px-1 py-0.5 font-mono text-[11px]">FONNTE_TOKEN</code>{' '}
                  di <strong>Supabase Dashboard → Edge Functions → Secrets</strong>.
                </p>
              </div>
            )}
          </div>

          <div className="mt-5 rounded-lg border border-border-subtle bg-surface-muted p-3 text-[11px] text-text-secondary">
            <p className="font-medium text-text-primary">Endpoint Edge Functions Aktif:</p>
            <ul className="mt-1 space-y-0.5 font-mono text-[10px] text-brand-accent">
              <li>• consultation-notify (routing &amp; resend)</li>
              <li>• consultation-approval (Magic Link 256-bit)</li>
              <li>• consultation-sla-worker (pg_cron */15 menit)</li>
            </ul>
          </div>
        </div>
      </div>

      {/* ===================== 2. LOG PENGIRIMAN WA ===================== */}
      <section className="border-t border-border-subtle pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Bell size={15} strokeWidth={1.5} className="text-brand-accent" />
            <h2 className="text-sm font-semibold text-text-primary">
              Riwayat Notifikasi WhatsApp ({filteredLogs.length})
            </h2>
          </div>

          <div className="inline-flex rounded-lg border border-border-subtle bg-surface-muted p-0.5 text-[11px]">
            {(['all', 'sent', 'dry_run', 'failed'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                  statusFilter === status
                    ? 'bg-surface-base text-text-primary shadow-2xs'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {status === 'all'
                  ? 'Semua'
                  : status === 'sent'
                    ? 'Terkirim'
                    : status === 'dry_run'
                      ? 'Dry-Run'
                      : 'Gagal'}
              </button>
            ))}
          </div>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="mt-4 rounded-xl border border-border-subtle p-10 text-center text-xs text-text-secondary">
            Belum ada log notifikasi WhatsApp. Ajukan jadwal dari `/konsultasi` atau klik Kirim Ulang
            WA pada salah satu request.
          </div>
        ) : (
          <div className="mt-4 divide-y divide-border-subtle overflow-hidden rounded-xl border border-border-subtle">
            {filteredLogs.map((log) => {
              const expanded = expandedLogId === log.id;
              const code = bookingCodeMap.get(log.booking_id) || '—';
              const waHref = `https://wa.me/${log.recipient_whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
                log.message_body
              )}`;

              return (
                <div key={log.id} className="bg-surface-base text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 hover:bg-surface-muted/40">
                    <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                      <span className="font-mono text-[11px] tabular-nums text-brand-accent">
                        {formatDateTime(log.created_at)}
                      </span>
                      <span className="rounded border border-border-subtle bg-surface-muted px-1.5 py-0.5 font-mono text-[10px] font-medium tabular-nums text-text-primary">
                        {code}
                      </span>
                      <span className="font-medium text-text-primary">
                        {EVENT_LABELS[log.event_type] ?? log.event_type}
                      </span>
                      <span className="text-text-secondary">
                        → {log.recipient_name}{' '}
                        <span className="font-mono text-[11px] tabular-nums">
                          ({log.recipient_whatsapp})
                        </span>
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                          log.delivery_status === 'sent'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                            : log.delivery_status === 'dry_run'
                              ? 'border-amber-200 bg-amber-50 text-amber-800'
                              : 'border-red-200 bg-red-50 text-red-700'
                        }`}
                      >
                        {log.delivery_status === 'sent'
                          ? 'Terkirim'
                          : log.delivery_status === 'dry_run'
                            ? 'Dry-Run'
                            : 'Gagal'}
                      </span>

                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Buka pesan ini di WhatsApp manual"
                        className="inline-flex h-7 items-center gap-1 rounded-md border border-border-subtle px-2 text-[11px] text-text-secondary hover:border-brand-primary hover:text-text-primary"
                      >
                        <span>wa.me</span>
                        <ExternalLink size={11} strokeWidth={1.5} />
                      </a>

                      <button
                        type="button"
                        onClick={() => setExpandedLogId(expanded ? null : log.id)}
                        className="inline-flex h-7 items-center gap-1 rounded-md border border-border-subtle px-2 text-[11px] text-text-secondary hover:border-brand-primary hover:text-text-primary"
                      >
                        <span>Pesan</span>
                        {expanded ? (
                          <ChevronUp size={12} strokeWidth={1.5} />
                        ) : (
                          <ChevronDown size={12} strokeWidth={1.5} />
                        )}
                      </button>
                    </div>
                  </div>

                  {expanded && (
                    <div className="border-t border-border-subtle bg-surface-muted/60 px-4 py-3.5">
                      <pre className="overflow-x-auto whitespace-pre-wrap font-sans text-xs leading-[1.6] text-text-primary">
                        {log.message_body}
                      </pre>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
