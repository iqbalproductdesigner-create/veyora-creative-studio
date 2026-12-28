import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react';
import { STUDIO } from '../data/studio';
import { useToast } from '../context/ToastContext';
import {
  supabaseFunctionsUrl,
  supabasePublishableKey,
  type PicApprovalBookingView,
} from '../lib/supabase';
import { usePageMeta } from '../hooks/usePageMeta';

const QUICK_REJECTION_REASONS = [
  'Jadwal bentrok dengan agenda lain',
  'Sedang tugas luar kota',
  'Di luar jam operasional yang tersedia',
] as const;

function formatDateIndonesian(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const dateObj = new Date(year, (month ?? 1) - 1, day ?? 1);
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(dateObj);
}

function formatElapsedSince(isoString: string): string {
  const diffMs = Math.max(0, Date.now() - Date.parse(isoString));
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${mins} menit lalu`;
  const hours = Math.floor(mins / 60);
  const remMins = mins % 60;
  if (hours < 24) return `${hours}j ${remMins}m lalu`;
  const days = Math.floor(hours / 24);
  return `${days} hari lalu`;
}

export function PicApprovalPage() {
  const { token } = useParams<{ token: string }>();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [booking, setBooking] = useState<PicApprovalBookingView | null>(null);

  const [mode, setMode] = useState<'none' | 'approve' | 'reject'>('none');
  const [confirmedLocation, setConfirmedLocation] = useState('');
  const [internalNote, setInternalNote] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [outcome, setOutcome] = useState<{
    type: 'booked' | 'relayed_to_backup' | 'rejected';
    backupStaffName?: string;
    clientWhatsappHref?: string;
    confirmedLocation?: string | null;
    notificationStatus?: string;
  } | null>(null);

  usePageMeta({
    title: 'Persetujuan Jadwal PIC — Veyora Creative Studio',
    description: 'Halaman konfirmasi persetujuan jadwal konsultasi tatap muka untuk PIC Veyora.',
    noIndex: true,
  });

  const loadBooking = useCallback(async () => {
    if (!token || !supabaseFunctionsUrl) {
      setErrorMsg('Link approval tidak lengkap atau konfigurasi server belum aktif.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(
        `${supabaseFunctionsUrl}/consultation-approval?token=${encodeURIComponent(token)}`,
        {
          method: 'GET',
          headers: supabasePublishableKey
            ? { apikey: supabasePublishableKey }
            : undefined,
        }
      );

      const data = (await res.json().catch(() => ({}))) as {
        booking?: PicApprovalBookingView;
        error?: string;
      };

      if (!res.ok || !data.booking) {
        setErrorMsg(data.error || 'Link approval tidak valid atau sudah dialihkan.');
        setBooking(null);
      } else {
        setBooking(data.booking);
        setConfirmedLocation(
          data.booking.confirmed_location ||
            data.booking.location_preference ||
            data.booking.default_meeting_note ||
            ''
        );
      }
    } catch {
      setErrorMsg('Gagal menghubungi server. Periksa koneksi internet Anda lalu coba lagi.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadBooking();
  }, [loadBooking]);

  const handleDecision = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || !booking || mode === 'none') return;

    setSubmitError(null);
    if (mode === 'reject' && rejectionReason.trim().length < 3) {
      setSubmitError('Mohon isi alasan singkat penolakan (minimal 3 karakter).');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${supabaseFunctionsUrl}/consultation-approval`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(supabasePublishableKey ? { apikey: supabasePublishableKey } : {}),
        },
        body: JSON.stringify({
          token,
          action: mode,
          confirmedLocation: mode === 'approve' ? confirmedLocation.trim() : undefined,
          note: mode === 'approve' ? internalNote.trim() : undefined,
          rejectionReason: mode === 'reject' ? rejectionReason.trim() : undefined,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        outcome?: 'booked' | 'relayed_to_backup' | 'rejected';
        backupStaffName?: string;
        clientWhatsappHref?: string;
        confirmedLocation?: string | null;
        notificationStatus?: string;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.outcome) {
        setSubmitError(data.error || 'Gagal menyimpan keputusan. Silakan muat ulang halaman.');
        setSubmitting(false);
        return;
      }

      setOutcome({
        type: data.outcome,
        backupStaffName: data.backupStaffName,
        clientWhatsappHref: data.clientWhatsappHref,
        confirmedLocation: data.confirmedLocation,
        notificationStatus: data.notificationStatus,
      });

      if (data.outcome === 'booked') {
        setBooking((prev) =>
          prev
            ? {
                ...prev,
                status: 'booked',
                confirmed_location: data.confirmedLocation ?? prev.confirmed_location,
                client_whatsapp_href: data.clientWhatsappHref ?? prev.client_whatsapp_href,
              }
            : prev
        );
        showToast('Jadwal berhasil disetujui (Booked)', 'success');
      } else if (data.outcome === 'relayed_to_backup') {
        showToast(`Pengajuan diteruskan ke PIC Cadangan (${data.backupStaffName})`, 'info');
      } else {
        setBooking((prev) =>
          prev ? { ...prev, status: 'rejected', rejection_reason: rejectionReason.trim() } : prev
        );
        showToast('Penolakan dicatat dan diteruskan ke Admin & Klien', 'info');
      }
    } catch {
      setSubmitError('Terjadi gangguan jaringan saat mengirim keputusan. Coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-muted text-text-primary">
      {/* Compact Focused Top Header */}
      <header className="border-b border-border-subtle bg-surface-base">
        <div className="mx-auto flex h-14 max-w-lg items-center justify-between px-4">
          <Link to="/" className="inline-flex items-center gap-2">
            <img
              src="/logo-veyora.png"
              alt="Veyora Creative Studio"
              width={22}
              height={22}
              className="h-5 w-5 object-contain"
            />
            <span className="text-xs font-semibold tracking-[0.14em] text-text-primary">
              {STUDIO.wordmark}
            </span>
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface-muted px-2.5 py-1 font-mono text-[11px] text-brand-accent">
            <ShieldCheck size={12} strokeWidth={1.5} />
            <span>PIC Approval</span>
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-lg px-4 py-6 sm:py-10">
        {loading ? (
          <div className="space-y-4 rounded-2xl border border-border-subtle bg-surface-base p-6">
            <div className="h-5 w-32 animate-pulse rounded bg-surface-muted" />
            <div className="h-7 w-56 animate-pulse rounded bg-surface-muted" />
            <div className="h-32 animate-pulse rounded-xl bg-surface-muted" />
            <div className="grid grid-cols-2 gap-3">
              <div className="h-11 animate-pulse rounded-lg bg-surface-muted" />
              <div className="h-11 animate-pulse rounded-lg bg-surface-muted" />
            </div>
          </div>
        ) : errorMsg || !booking ? (
          <div className="rounded-2xl border border-border-subtle bg-surface-base p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-red-200 bg-red-50 text-red-700">
              <AlertCircle size={22} strokeWidth={1.5} />
            </div>
            <h1 className="mt-4 text-lg font-semibold tracking-[-0.02em] text-text-primary">
              Link Approval Tidak Aktif
            </h1>
            <p className="mt-2 text-xs leading-[1.55] text-text-secondary sm:text-sm">
              {errorMsg || 'Link ini sudah diproses atau tidak ditemukan.'}
            </p>
            <Link
              to="/admin/jadwal"
              className="mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border-subtle px-4 text-xs font-medium text-text-primary transition-colors hover:border-brand-primary"
            >
              <span>Buka Panel Admin</span>
              <ArrowUpRight size={14} strokeWidth={1.5} />
            </Link>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-border-subtle bg-surface-base">
            {/* Top Status & Request Identity */}
            <div className="border-b border-border-subtle p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold tabular-nums text-brand-accent">
                  {booking.request_code}
                </span>

                {outcome?.type === 'relayed_to_backup' ? (
                  <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-blue-800">
                    Diestafet ke Cadangan
                  </span>
                ) : booking.status === 'booked' ? (
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800">
                    Terkonfirmasi · Booked
                  </span>
                ) : booking.status === 'rejected' ? (
                  <span className="rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-medium text-red-700">
                    Ditolak
                  </span>
                ) : booking.status === 'cancelled' ? (
                  <span className="rounded-full border border-border-subtle bg-surface-muted px-2.5 py-0.5 text-[11px] font-medium text-text-secondary">
                    Dibatalkan
                  </span>
                ) : booking.is_expired ? (
                  <span className="rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-medium text-red-700">
                    Link Kedaluwarsa
                  </span>
                ) : (
                  <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800">
                    Menunggu Persetujuan
                  </span>
                )}
              </div>

              <h1 className="mt-3 text-xl font-semibold tracking-[-0.02em] text-text-primary">
                Konsultasi Offline · {booking.city}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-text-secondary">
                <span className="inline-flex items-center gap-1.5">
                  <UserCheck size={14} strokeWidth={1.5} className="text-brand-accent" />
                  <span>
                    PIC: <strong className="font-medium text-text-primary">{booking.assigned_staff_name}</strong>
                  </span>
                </span>
                {booking.relay_count > 0 && (
                  <span className="rounded border border-border-subtle bg-surface-muted px-1.5 py-0.5 font-mono text-[10px] text-brand-accent">
                    Estafet PIC Cadangan
                  </span>
                )}
                <span className="font-mono text-[11px] tabular-nums text-brand-accent">
                  Masuk {formatElapsedSince(booking.assigned_at)}
                </span>
              </div>
            </div>

            {/* Structured Client & Schedule Details */}
            <div className="space-y-4 p-5 sm:p-6">
              {/* Highlighted Schedule Block */}
              <div className="rounded-xl border border-border-subtle bg-surface-muted p-4">
                <div className="flex flex-col gap-2.5 text-xs sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2 font-medium text-text-primary">
                    <Calendar size={15} strokeWidth={1.5} className="text-brand-accent" />
                    <span>{formatDateIndonesian(booking.date)}</span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold tabular-nums text-text-primary">
                    <Clock size={14} strokeWidth={1.5} className="text-brand-accent" />
                    <span>{booking.time_slot} WIB</span>
                  </div>
                </div>
                <div className="mt-2.5 flex items-start gap-2 border-t border-border-subtle pt-2.5 text-xs text-text-secondary">
                  <MapPin size={14} strokeWidth={1.5} className="mt-0.5 shrink-0 text-brand-accent" />
                  <span>
                    <strong className="font-medium text-text-primary">{booking.city}</strong> —{' '}
                    {booking.confirmed_location ||
                      booking.location_preference ||
                      booking.default_meeting_note ||
                      'Lokasi disepakati bersama klien'}
                  </span>
                </div>
              </div>

              {/* Client Info & Topic */}
              <dl className="divide-y divide-border-subtle rounded-xl border border-border-subtle text-xs">
                <div className="flex items-center justify-between gap-4 px-4 py-3">
                  <dt className="text-text-secondary">Nama Klien</dt>
                  <dd className="text-right font-medium text-text-primary">
                    {booking.client_name}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 px-4 py-3">
                  <dt className="text-text-secondary">WhatsApp Klien</dt>
                  <dd>
                    <a
                      href={`tel:${booking.client_whatsapp}`}
                      className="inline-flex items-center gap-1.5 font-mono font-medium tabular-nums text-text-primary hover:underline"
                    >
                      <Phone size={12} strokeWidth={1.5} className="text-brand-accent" />
                      <span>{booking.client_whatsapp}</span>
                    </a>
                  </dd>
                </div>
                <div className="px-4 py-3">
                  <dt className="text-text-secondary">Topik / Kebutuhan Proyek</dt>
                  <dd className="mt-1.5 text-sm leading-[1.55] text-text-primary">
                    {booking.topic}
                  </dd>
                </div>
              </dl>

              {/* ===================== OUTCOME / LOCKED STATE ===================== */}
              {outcome?.type === 'relayed_to_backup' ? (
                <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-xs leading-[1.55] text-blue-950">
                  <p className="font-semibold">Pengajuan Diestafet ke PIC Cadangan</p>
                  <p className="mt-1">
                    Terima kasih atas konfirmasinya. Jadwal ini otomatis diteruskan ke{' '}
                    <strong>{outcome.backupStaffName}</strong> dengan link approval baru, sehingga
                    link di HP Anda kini sudah terkunci.
                  </p>
                </div>
              ) : booking.status === 'booked' ? (
                <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
                  <div className="flex items-start gap-2.5 text-emerald-900">
                    <CheckCircle2 size={18} strokeWidth={1.75} className="mt-0.5 shrink-0" />
                    <div className="text-xs leading-[1.55]">
                      <p className="font-semibold">Jadwal Terkonfirmasi (Booked)</p>
                      <p className="mt-0.5">
                        Pengajuan ini sudah disetujui dan terkunci. Sistem telah mencatat pengiriman
                        konfirmasi WhatsApp ke klien.
                      </p>
                    </div>
                  </div>

                  <a
                    href={outcome?.clientWhatsappHref || booking.client_whatsapp_href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-primary px-4 text-xs font-medium text-text-on-dark transition-colors hover:bg-brand-primary-hover"
                  >
                    <MessageCircle size={15} strokeWidth={1.5} />
                    <span>Chat Klien via WhatsApp</span>
                    <ArrowUpRight size={14} strokeWidth={1.5} />
                  </a>
                </div>
              ) : booking.status === 'rejected' || booking.status === 'cancelled' ? (
                <div className="rounded-xl border border-border-subtle bg-surface-muted p-4 text-xs leading-[1.55] text-text-secondary">
                  <div className="flex items-center gap-2 font-semibold text-text-primary">
                    <XCircle size={16} strokeWidth={1.5} className="text-red-600" />
                    <span>
                      Pengajuan Sudah Berstatus{' '}
                      {booking.status === 'rejected' ? 'Ditolak' : 'Dibatalkan'}
                    </span>
                  </div>
                  {booking.rejection_reason && (
                    <p className="mt-1.5">
                      Alasan: <span className="text-text-primary">{booking.rejection_reason}</span>
                    </p>
                  )}
                  <p className="mt-1">
                    Slot telah dibuka kembali dan notifikasi telah dikirimkan ke Founder &amp; Klien.
                  </p>
                </div>
              ) : booking.is_expired ? (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-800">
                  Link persetujuan ini sudah melewati batas waktu. Silakan koordinasi melalui Admin
                  untuk memproses jadwal ini.
                </div>
              ) : (
                /* ===================== ACTIVE DECISION CONTROLS ===================== */
                <div className="space-y-4 border-t border-border-subtle pt-4">
                  <p className="text-xs font-medium text-text-primary">
                    Apakah Anda bersedia menangani jadwal konsultasi ini?
                  </p>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setMode('approve');
                        setSubmitError(null);
                      }}
                      className={`flex h-11 items-center justify-center gap-2 rounded-lg border text-xs font-medium transition-colors ${
                        mode === 'approve'
                          ? 'border-brand-primary bg-brand-primary text-text-on-dark'
                          : 'border-border-subtle bg-surface-base text-text-primary hover:border-brand-primary'
                      }`}
                    >
                      <Check size={15} strokeWidth={1.75} />
                      <span>Setujui Jadwal</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMode('reject');
                        setSubmitError(null);
                      }}
                      className={`flex h-11 items-center justify-center gap-2 rounded-lg border text-xs font-medium transition-colors ${
                        mode === 'reject'
                          ? 'border-red-600 bg-red-600 text-white'
                          : 'border-border-subtle bg-surface-base text-text-secondary hover:border-red-300 hover:text-red-700'
                      }`}
                    >
                      <X size={15} strokeWidth={1.75} />
                      <span>Tolak / Berhalangan</span>
                    </button>
                  </div>

                  {mode === 'approve' && (
                    <form
                      onSubmit={handleDecision}
                      className="space-y-3.5 rounded-xl border border-border-subtle bg-surface-muted/60 p-4"
                    >
                      <div>
                        <label
                          htmlFor="confirmed-location"
                          className="block text-xs font-medium text-text-primary"
                        >
                          Titik Lokasi Pertemuan Pasti{' '}
                          <span className="font-normal text-brand-accent">(Opsional)</span>
                        </label>
                        <input
                          id="confirmed-location"
                          type="text"
                          value={confirmedLocation}
                          onChange={(e) => setConfirmedLocation(e.target.value)}
                          placeholder="Contoh: Kopi Kenangan Dago / Kantor Klien"
                          className="mt-1.5 h-10 w-full rounded-lg border border-border-subtle bg-surface-base px-3 text-xs text-text-primary focus:border-brand-primary focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="pic-note"
                          className="block text-xs font-medium text-text-primary"
                        >
                          Catatan Internal{' '}
                          <span className="font-normal text-brand-accent">(Opsional)</span>
                        </label>
                        <input
                          id="pic-note"
                          type="text"
                          value={internalNote}
                          onChange={(e) => setInternalNote(e.target.value)}
                          placeholder="Contoh: Siap hadir 15 menit lebih awal"
                          className="mt-1.5 h-10 w-full rounded-lg border border-border-subtle bg-surface-base px-3 text-xs text-text-primary focus:border-brand-primary focus:outline-none"
                        />
                      </div>

                      <p className="text-[11px] leading-[1.5] text-text-secondary">
                        Setelah konfirmasi, status otomatis berubah menjadi{' '}
                        <strong className="text-text-primary">Booked</strong> dan sistem mengirim
                        pesan WhatsApp konfirmasi berisi nama &amp; nomor Anda ke klien.
                      </p>

                      {submitError && (
                        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                          {submitError}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={submitting}
                        className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-primary px-4 text-xs font-medium text-text-on-dark transition-colors hover:bg-brand-primary-hover disabled:opacity-60"
                      >
                        {submitting ? (
                          <Loader2 size={15} className="animate-spin" />
                        ) : (
                          <Check size={15} strokeWidth={2} />
                        )}
                        <span>Konfirmasi &amp; Ambil Jadwal (Booked)</span>
                      </button>
                    </form>
                  )}

                  {mode === 'reject' && (
                    <form
                      onSubmit={handleDecision}
                      className="space-y-3.5 rounded-xl border border-red-200/80 bg-red-50/35 p-4"
                    >
                      <div>
                        <p className="text-xs font-medium text-text-primary">
                          Pilih atau tulis alasan berhalangan <span className="text-red-600">*</span>
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {QUICK_REJECTION_REASONS.map((reason) => (
                            <button
                              key={reason}
                              type="button"
                              onClick={() => setRejectionReason(reason)}
                              className={`rounded-md border px-2.5 py-1 text-[11px] transition-colors ${
                                rejectionReason === reason
                                  ? 'border-brand-primary bg-brand-primary text-text-on-dark'
                                  : 'border-border-subtle bg-surface-base text-text-secondary hover:border-brand-accent'
                              }`}
                            >
                              {reason}
                            </button>
                          ))}
                        </div>
                        <textarea
                          rows={2}
                          required
                          value={rejectionReason}
                          onChange={(e) => setRejectionReason(e.target.value)}
                          placeholder="Tuliskan alasan singkat agar Admin / PIC cadangan mengetahui kondisinya..."
                          className="mt-2.5 w-full rounded-lg border border-border-subtle bg-surface-base p-2.5 text-xs leading-[1.5] text-text-primary focus:border-brand-primary focus:outline-none"
                        />
                      </div>

                      <p className="text-[11px] leading-[1.5] text-text-secondary">
                        {booking.has_backup_pic
                          ? 'Kota ini memiliki PIC Cadangan. Pengajuan akan otomatis diestafetkan ke PIC Cadangan dengan link approval baru.'
                          : 'Belum ada PIC Cadangan tersedia. Slot akan dibuka kembali dan sistem otomatis mengirim alert ke Founder serta info penjadwalan ulang ke klien.'}
                      </p>

                      {submitError && (
                        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                          {submitError}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={submitting}
                        className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-4 text-xs font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-60"
                      >
                        {submitting ? (
                          <Loader2 size={15} className="animate-spin" />
                        ) : (
                          <X size={15} strokeWidth={2} />
                        )}
                        <span>
                          {booking.has_backup_pic
                            ? 'Tolak & Estafet ke PIC Cadangan'
                            : 'Kirim Penolakan'}
                        </span>
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
