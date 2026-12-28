import { type FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Session } from '@supabase/supabase-js';
import {
  AlertTriangle,
  ArrowUpRight,
  Bell,
  Briefcase,
  Calendar,
  CalendarClock,
  Check,
  Clock,
  Copy,
  Forward,
  HelpCircle,
  Inbox,
  Layers,
  Loader2,
  LogOut,
  MapPin,
  MessageCircle,
  Plus,
  RefreshCw,
  Search,
  Send,
  Settings,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { STUDIO } from '../data/studio';
import { WorksCmsPanel } from '../components/admin/WorksCmsPanel';
import { ServicesCmsPanel } from '../components/admin/ServicesCmsPanel';
import { FaqProcessCmsPanel } from '../components/admin/FaqProcessCmsPanel';
import { StudioSettingsCmsPanel } from '../components/admin/StudioSettingsCmsPanel';
import { PicRoutingCmsPanel } from '../components/admin/PicRoutingCmsPanel';
import { SlaNotificationPanel } from '../components/admin/SlaNotificationPanel';
import { useToast } from '../context/ToastContext';
import {
  isSupabaseConfigured,
  supabase,
  type AdminAvailabilitySlot,
  type AdminConsultationRequest,
  type ConsultationCityConfig,
  type ConsultationNotificationLog,
  type ConsultationRequestStatus,
  type ConsultationSettings,
  type ConsultationStaff,
  type OfflineCity,
} from '../lib/supabase';
import { usePageMeta } from '../hooks/usePageMeta';

const PRESET_TIME_SLOTS = ['09:00', '10:00', '13:30', '15:00', '16:30', '19:00'] as const;

function formatShortDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const d = new Date(year, (month ?? 1) - 1, day ?? 1);
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

function formatWaitDuration(isoString: string): { label: string; hours: number } {
  const diffMs = Math.max(0, Date.now() - Date.parse(isoString));
  const totalMinutes = Math.floor(diffMs / 60000);
  const hours = diffMs / 3600000;
  if (totalMinutes < 60) {
    return { label: `${totalMinutes}m`, hours };
  }
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return { label: `${h}j ${m}m`, hours };
}

function formatClientWhatsAppHref(rawPhone: string, req: AdminConsultationRequest): string {
  const digits = rawPhone.replace(/\D/g, '');
  const normalized = digits.startsWith('0')
    ? `62${digits.slice(1)}`
    : digits.startsWith('62')
      ? digits
      : `62${digits}`;
  const statusText =
    req.status === 'booked'
      ? `sudah kami *KONFIRMASI (Booked)*`
      : req.status === 'rejected'
        ? `mohon maaf belum dapat kami penuhi di slot tersebut dan bisa dijadwalkan ulang`
        : `sedang kami tinjau`;
  const msg = `Halo ${req.client_name}, terkait pengajuan konsultasi offline Veyora Creative Studio (${req.request_code}) di ${req.city} pada ${formatShortDate(req.date)} pukul ${req.time_slot} WIB — jadwal Anda ${statusText}.`;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(msg)}`;
}

function StatusBadge({ status }: { status: ConsultationRequestStatus }) {
  const styles: Record<ConsultationRequestStatus, string> = {
    requested: 'border-amber-200 bg-amber-50 text-amber-800',
    booked: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    rejected: 'border-red-200 bg-red-50 text-red-700',
    cancelled: 'border-border-subtle bg-surface-muted text-text-secondary',
  };
  const labels: Record<ConsultationRequestStatus, string> = {
    requested: 'Requested',
    booked: 'Booked',
    rejected: 'Rejected',
    cancelled: 'Cancelled',
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}

type AdminModule = 'schedule' | 'works' | 'services' | 'faq-process' | 'studio';
type ScheduleSubTab = 'requests' | 'availability' | 'routing' | 'sla';

const ADMIN_NAV_ITEMS: {
  id: AdminModule;
  label: string;
  group: 'Operasional' | 'Konten Website';
  icon: typeof CalendarClock;
}[] = [
  { id: 'schedule', label: 'Jadwal Konsultasi', group: 'Operasional', icon: CalendarClock },
  { id: 'works', label: 'Karya & Studi Kasus', group: 'Konten Website', icon: Briefcase },
  { id: 'services', label: 'Layanan & Paket', group: 'Konten Website', icon: Layers },
  { id: 'faq-process', label: 'Alur Kerja & FAQ', group: 'Konten Website', icon: HelpCircle },
  { id: 'studio', label: 'Pengaturan Studio', group: 'Konten Website', icon: Settings },
];

export function AdminSchedulePage() {
  const { showToast } = useToast();
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [activeModule, setActiveModule] = useState<AdminModule>('schedule');

  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Admin workspace state
  const [activeTab, setActiveTab] = useState<ScheduleSubTab>('requests');
  const [requests, setRequests] = useState<AdminConsultationRequest[]>([]);
  const [slots, setSlots] = useState<AdminAvailabilitySlot[]>([]);
  const [staffList, setStaffList] = useState<ConsultationStaff[]>([]);
  const [cities, setCities] = useState<ConsultationCityConfig[]>([]);
  const [settings, setSettings] = useState<ConsultationSettings | null>(null);
  const [notificationLogs, setNotificationLogs] = useState<ConsultationNotificationLog[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ConsultationRequestStatus>('all');
  const [cityFilter, setCityFilter] = useState<'all' | OfflineCity>('all');

  // Add availability slot form
  const [newDate, setNewDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  });
  const [newCityId, setNewCityId] = useState<string>('');
  const [selectedTimes, setSelectedTimes] = useState<string[]>(['10:00', '14:00']);
  const [customTime, setCustomTime] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [savingSlots, setSavingSlots] = useState(false);

  usePageMeta({
    title: 'Admin Jadwal & CMS — Veyora Creative Studio',
    description:
      'Panel internal persetujuan pengajuan konsultasi offline, routing PIC kota, dan pengelolaan CMS.',
    noIndex: true,
  });

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    void supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadAdminData = useCallback(async () => {
    if (!supabase || !session) return;
    setDataLoading(true);

    const [reqRes, slotRes, staffRes, cityRes, settingRes, logRes] = await Promise.all([
      supabase
        .from('consultation_bookings')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('consultation_slots')
        .select('*')
        .order('date', { ascending: true })
        .order('time_slot', { ascending: true }),
      supabase
        .from('consultation_staff')
        .select('*')
        .order('is_founder', { ascending: false })
        .order('name', { ascending: true }),
      supabase
        .from('consultation_cities')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('name', { ascending: true }),
      supabase.from('consultation_settings').select('*').eq('id', 1).single(),
      supabase
        .from('consultation_notification_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100),
    ]);

    if (reqRes.error || slotRes.error) {
      setFeedbackBanner({
        type: 'error',
        text: reqRes.error?.message || slotRes.error?.message || 'Gagal memuat data jadwal.',
      });
    } else {
      setRequests((reqRes.data as AdminConsultationRequest[]) ?? []);
      setSlots((slotRes.data as AdminAvailabilitySlot[]) ?? []);
      setStaffList((staffRes.data as ConsultationStaff[]) ?? []);
      const loadedCities = (cityRes.data as ConsultationCityConfig[]) ?? [];
      setCities(loadedCities);
      setNewCityId((prev) => prev || loadedCities.find((c) => c.is_active)?.id || '');
      if (!settingRes.error && settingRes.data) {
        setSettings(settingRes.data as ConsultationSettings);
      }
      setNotificationLogs((logRes.data as ConsultationNotificationLog[]) ?? []);
    }
    setDataLoading(false);
  }, [session]);

  useEffect(() => {
    if (session) {
      void loadAdminData();
    }
  }, [session, loadAdminData]);

  const staffMap = useMemo(() => new Map(staffList.map((s) => [s.id, s])), [staffList]);
  const cityMap = useMemo(() => new Map(cities.map((c) => [c.id, c])), [cities]);
  const bookingCodeMap = useMemo(
    () => new Map(requests.map((r) => [r.id, r.request_code])),
    [requests]
  );

  const latestLogByBooking = useMemo(() => {
    const map = new Map<string, ConsultationNotificationLog>();
    for (const log of notificationLogs) {
      if (!map.has(log.booking_id)) {
        map.set(log.booking_id, log);
      }
    }
    return map;
  }, [notificationLogs]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setLoginLoading(true);
    setLoginError(null);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoginLoading(false);
    if (error) {
      setLoginError(
        'Email atau password tidak sesuai. Pastikan akun admin sudah terdaftar di Supabase Auth.'
      );
    }
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setRequests([]);
    setSlots([]);
  };

  const handleUpdateRequestStatus = async (
    req: AdminConsultationRequest,
    nextStatus: ConsultationRequestStatus
  ) => {
    if (!supabase) return;
    setActionBusyId(req.id);
    setFeedbackBanner(null);

    const { error } = await supabase
      .from('consultation_bookings')
      .update({
        status: nextStatus,
        responded_at: nextStatus === 'booked' || nextStatus === 'rejected' ? new Date().toISOString() : req.responded_at,
      })
      .eq('id', req.id);

    if (error) {
      setActionBusyId(null);
      setFeedbackBanner({
        type: 'error',
        text: error.message || 'Gagal memperbarui status pengajuan.',
      });
      return;
    }

    if (nextStatus === 'booked' || nextStatus === 'rejected') {
      await supabase.functions.invoke('consultation-notify', {
        body: {
          action: 'admin_status_notify',
          bookingId: req.id,
          status: nextStatus,
        },
      });
    }

    setActionBusyId(null);
    setFeedbackBanner({
      type: 'success',
      text: `Status ${req.request_code} (${req.client_name}) diubah menjadi ${nextStatus.toUpperCase()}.`,
    });
    await loadAdminData();
  };

  const handleCopyApprovalLink = async (req: AdminConsultationRequest) => {
    const base = (settings?.site_base_url || window.location.origin).replace(/\/$/, '');
    const url = `${base}/approval/${req.approval_token}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast(`Link approval ${req.request_code} disalin`, 'success');
    } catch {
      showToast(url, 'info');
    }
  };

  const handleResendWaPic = async (req: AdminConsultationRequest) => {
    if (!supabase) return;
    setActionBusyId(req.id);
    const { data, error } = await supabase.functions.invoke('consultation-notify', {
      body: { action: 'manual_resend', bookingId: req.id },
    });
    setActionBusyId(null);

    if (error || !data?.ok) {
      setFeedbackBanner({
        type: 'error',
        text: data?.error || error?.message || 'Gagal mengirim ulang notifikasi WA.',
      });
      return;
    }

    const modeLabel = data.deliveryStatus === 'sent' ? 'terkirim' : 'dicatat (Dry-Run)';
    setFeedbackBanner({
      type: 'success',
      text: `Notifikasi WA untuk ${req.request_code} ke ${data.recipientName} berhasil ${modeLabel}.`,
    });
    await loadAdminData();
  };

  const handleRelayToBackup = async (req: AdminConsultationRequest) => {
    if (!supabase) return;
    setActionBusyId(req.id);
    const { data, error } = await supabase.functions.invoke('consultation-notify', {
      body: { action: 'manual_relay', bookingId: req.id },
    });
    setActionBusyId(null);

    if (error || !data?.ok) {
      setFeedbackBanner({
        type: 'error',
        text: data?.error || error?.message || 'Gagal estafet ke PIC Cadangan.',
      });
      return;
    }

    setFeedbackBanner({
      type: 'success',
      text: `${req.request_code} berhasil diestafet ke ${data.assignedStaffName} dengan Magic Link baru.`,
    });
    await loadAdminData();
  };

  const handleToggleTimePreset = (time: string) => {
    setSelectedTimes((prev) =>
      prev.includes(time) ? prev.filter((t) => t !== time) : [...prev, time].sort()
    );
  };

  const handleAddSlots = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;

    const chosenCity = cityMap.get(newCityId);
    const allTimes = Array.from(
      new Set([
        ...selectedTimes,
        ...(customTime.trim() ? [customTime.trim()] : []),
      ])
    ).sort();

    if (!newDate || !chosenCity || allTimes.length === 0) {
      setFeedbackBanner({
        type: 'error',
        text: 'Pilih tanggal, kota aktif, dan minimal satu slot jam.',
      });
      return;
    }

    setSavingSlots(true);
    setFeedbackBanner(null);

    const payload = allTimes.map((time_slot) => ({
      date: newDate,
      time_slot,
      city_id: chosenCity.id,
      city: chosenCity.name,
      assigned_staff_id: chosenCity.primary_staff_id,
      is_open: true,
      notes: newNotes.trim() || chosenCity.default_meeting_note || null,
    }));

    const { error } = await supabase
      .from('consultation_slots')
      .upsert(payload, { onConflict: 'city_id,date,time_slot' });

    setSavingSlots(false);

    if (error) {
      const friendly = error.message.includes('idx_consultation_slots_unique_staff_time')
        ? 'PIC kota ini sudah memiliki slot terbuka di tanggal & jam yang sama pada kota lain.'
        : error.message;
      setFeedbackBanner({
        type: 'error',
        text: friendly || 'Gagal menyimpan slot jadwal.',
      });
      return;
    }

    setCustomTime('');
    setNewNotes('');
    setFeedbackBanner({
      type: 'success',
      text: `${payload.length} slot jadwal untuk ${chosenCity.name} (${formatShortDate(newDate)}) berhasil disimpan.`,
    });
    await loadAdminData();
  };

  const handleToggleSlotOpen = async (slot: AdminAvailabilitySlot) => {
    if (!supabase) return;
    setActionBusyId(slot.id);
    const { error } = await supabase
      .from('consultation_slots')
      .update({ is_open: !slot.is_open })
      .eq('id', slot.id);
    setActionBusyId(null);
    if (error) {
      setFeedbackBanner({
        type: 'error',
        text: error.message.includes('idx_consultation_slots_unique_staff_time')
          ? 'Tidak bisa membuka slot karena PIC sedang memiliki slot terbuka di kota lain pada jam yang sama.'
          : error.message,
      });
      return;
    }
    await loadAdminData();
  };

  const handleDeleteSlot = async (slot: AdminAvailabilitySlot) => {
    if (!supabase) return;
    setActionBusyId(slot.id);
    const { error } = await supabase.from('consultation_slots').delete().eq('id', slot.id);
    setActionBusyId(null);
    if (!error) {
      await loadAdminData();
    }
  };

  const escalateAfterHours = settings?.escalate_after_hours ?? 4;
  const reminderAfterHours = settings?.reminder_after_hours ?? 2;

  const kpi = useMemo(() => {
    const pendingList = requests.filter((r) => r.status === 'requested');
    const overdue = pendingList.filter(
      (r) => formatWaitDuration(r.assigned_at || r.created_at).hours >= escalateAfterHours
    ).length;
    const booked = requests.filter((r) => r.status === 'booked').length;
    const openSlots = slots.filter((s) => s.is_open).length;
    const activeCities = cities.filter((c) => c.is_active).length;
    const activeStaff = staffList.filter((s) => s.is_active).length;
    return { pending: pendingList.length, overdue, booked, openSlots, activeCities, activeStaff };
  }, [requests, slots, cities, staffList, escalateAfterHours]);

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return requests.filter((req) => {
      if (statusFilter !== 'all' && req.status !== statusFilter) return false;
      if (cityFilter !== 'all' && req.city !== cityFilter) return false;
      if (!q) return true;
      const picName = req.assigned_staff_id
        ? (staffMap.get(req.assigned_staff_id)?.name ?? '').toLowerCase()
        : '';
      return (
        req.request_code.toLowerCase().includes(q) ||
        req.client_name.toLowerCase().includes(q) ||
        req.client_whatsapp.toLowerCase().includes(q) ||
        req.topic.toLowerCase().includes(q) ||
        req.city.toLowerCase().includes(q) ||
        picName.includes(q)
      );
    });
  }, [requests, searchQuery, statusFilter, cityFilter, staffMap]);

  if (!isSupabaseConfigured) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-muted p-4">
        <div className="max-w-md rounded-2xl border border-border-subtle bg-surface-base p-6 text-center">
          <p className="text-sm font-semibold text-text-primary">Supabase belum terkonfigurasi</p>
          <p className="mt-2 text-xs text-text-secondary">
            Tambahkan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_PUBLISHABLE_KEY` pada environment.
          </p>
        </div>
      </div>
    );
  }

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-muted">
        <Loader2 size={24} className="animate-spin text-brand-accent" />
      </div>
    );
  }

  // ===================== AUTH GATE =====================
  if (!session) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-surface-muted px-4 py-12">
        <div className="w-full max-w-sm rounded-2xl border border-border-subtle bg-surface-base p-6 sm:p-8">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo-veyora.png"
              alt="Veyora Creative Studio"
              width={26}
              height={26}
              className="h-6 w-6 object-contain"
            />
            <span className="text-sm font-semibold tracking-[0.14em] text-text-primary">
              {STUDIO.wordmark}
            </span>
          </div>

          <h1 className="mt-6 text-xl font-semibold tracking-[-0.02em] text-text-primary">
            Admin Jadwal &amp; CMS
          </h1>
          <p className="mt-1.5 text-xs leading-[1.5] text-text-secondary">
            Masuk dengan akun admin Supabase untuk mengelola PIC kota, pengajuan, dan konten website.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-medium text-text-primary">
                Email Admin
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="veyoracreativestudio7@gmail.com"
                className="mt-1.5 h-10 w-full rounded-lg border border-border-subtle bg-surface-base px-3 text-sm text-text-primary focus:border-brand-primary focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-medium text-text-primary"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1.5 h-10 w-full rounded-lg border border-border-subtle bg-surface-base px-3 text-sm text-text-primary focus:border-brand-primary focus:outline-none"
              />
            </div>

            {loginError && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loginLoading}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-primary text-sm font-medium text-text-on-dark transition-colors hover:bg-brand-primary-hover disabled:opacity-60"
            >
              {loginLoading ? <Loader2 size={16} className="animate-spin" /> : 'Masuk ke Panel Admin'}
            </button>
          </form>

          <div className="mt-6 border-t border-border-subtle pt-4 text-center">
            <Link to="/" className="text-xs font-medium text-text-secondary hover:text-text-primary">
              ← Kembali ke Website Veyora
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ===================== ADMIN DASHBOARD =====================
  const notify = (type: 'success' | 'error', text: string) => {
    setFeedbackBanner({ type, text });
  };

  const scheduleSubtitle: Record<ScheduleSubTab, string> = {
    requests:
      'Pantau pengajuan masuk, PIC yang ditugaskan, status SLA, kirim ulang WA, dan link approval.',
    availability:
      'Buka atau tutup slot konsultasi per kota aktif; slot paralel otomatis dicek anti-bentrok per PIC.',
    routing:
      'Atur daftar kota layanan, staff PIC utama & cadangan secara dinamis tanpa ubah kode.',
    sla: 'Konfigurasi jam reminder & eskalasi otomatis, status WA Gateway, serta riwayat pesan terkirim.',
  };

  const scheduleTitle: Record<ScheduleSubTab, string> = {
    requests: 'Pengajuan Konsultasi Offline',
    availability: 'Kelola Slot Ketersediaan',
    routing: 'Kota Layanan & Staff PIC',
    sla: 'Pengaturan SLA & Log WhatsApp',
  };

  const moduleMeta: Record<AdminModule, { title: string; subtitle: string }> = {
    schedule: {
      title: scheduleTitle[activeTab],
      subtitle: scheduleSubtitle[activeTab],
    },
    works: {
      title: 'Karya & Studi Kasus',
      subtitle: 'Kelola portofolio, thumbnail, ringkasan, dan dokumentasi keputusan desain.',
    },
    services: {
      title: 'Layanan & Paket Harga',
      subtitle: 'Atur harga level paket, estimasi pengerjaan, dan add-on pendukung.',
    },
    'faq-process': {
      title: 'Alur Kerja & FAQ',
      subtitle: 'Perbarui 5 tahap proses kerja dan pertanyaan yang sering diajukan klien.',
    },
    studio: {
      title: 'Pengaturan Studio',
      subtitle: 'Kelola kontak WhatsApp, email, lokasi, area layanan, dan bio founder.',
    },
  };

  const selectedSlotCity = cityMap.get(newCityId);
  const selectedSlotCityPic = selectedSlotCity?.primary_staff_id
    ? staffMap.get(selectedSlotCity.primary_staff_id)
    : null;

  return (
    <div className="flex min-h-screen bg-surface-muted text-text-primary">
      {/* Left Enterprise Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-border-subtle bg-surface-base lg:flex">
        <div>
          <div className="flex h-16 items-center gap-2.5 border-b border-border-subtle px-5">
            <img
              src="/logo-veyora.png"
              alt="Veyora"
              width={24}
              height={24}
              className="h-6 w-6 object-contain"
            />
            <div>
              <p className="text-xs font-semibold tracking-[0.14em] text-text-primary">
                {STUDIO.wordmark}
              </p>
              <p className="text-[10px] text-brand-accent">Studio CMS &amp; PIC Routing</p>
            </div>
          </div>

          <nav aria-label="Menu Admin CMS" className="space-y-6 p-3.5">
            {(['Operasional', 'Konten Website'] as const).map((group) => (
              <div key={group}>
                <p className="px-2.5 text-[11px] font-medium text-brand-accent">{group}</p>
                <ul className="mt-2 space-y-1">
                  {ADMIN_NAV_ITEMS.filter((item) => item.group === group).map((item) => {
                    const Icon = item.icon;
                    const active = activeModule === item.id;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveModule(item.id);
                            setFeedbackBanner(null);
                          }}
                          className={`flex h-9 w-full items-center justify-between rounded-lg px-2.5 text-xs font-medium transition-colors ${
                            active
                              ? 'bg-brand-primary text-text-on-dark'
                              : 'text-text-secondary hover:bg-surface-muted hover:text-text-primary'
                          }`}
                        >
                          <span className="inline-flex items-center gap-2.5">
                            <Icon size={15} strokeWidth={1.5} />
                            <span>{item.label}</span>
                          </span>
                          {item.id === 'schedule' && kpi.pending > 0 && (
                            <span
                              className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                                kpi.overdue > 0
                                  ? 'bg-red-600 text-white'
                                  : active
                                    ? 'bg-white/20 text-text-on-dark'
                                    : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {kpi.pending}
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="space-y-1.5 border-t border-border-subtle p-3.5">
          <Link
            to="/konsultasi"
            className="flex h-9 w-full items-center justify-between rounded-lg px-2.5 text-xs font-medium text-text-secondary transition-colors hover:bg-surface-muted hover:text-text-primary"
          >
            <span>Halaman Booking</span>
            <ArrowUpRight size={14} strokeWidth={1.5} />
          </Link>
          <Link
            to="/"
            className="flex h-9 w-full items-center justify-between rounded-lg px-2.5 text-xs font-medium text-text-secondary transition-colors hover:bg-surface-muted hover:text-text-primary"
          >
            <span>Lihat Website</span>
            <ArrowUpRight size={14} strokeWidth={1.5} />
          </Link>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="flex h-9 w-full items-center gap-2 rounded-lg px-2.5 text-xs font-medium text-text-secondary transition-colors hover:bg-red-50 hover:text-red-700"
          >
            <LogOut size={14} strokeWidth={1.5} />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Right Main Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-40 border-b border-border-subtle bg-surface-base lg:hidden">
          <div className="flex h-14 items-center justify-between px-4">
            <div className="flex items-center gap-2">
              <img src="/logo-veyora.png" alt="Veyora" width={20} height={20} className="h-5 w-5" />
              <span className="text-xs font-semibold tracking-[0.14em] text-text-primary">
                VEYORA CMS
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to="/"
                className="inline-flex h-8 items-center gap-1 rounded-md border border-border-subtle px-2.5 text-[11px] font-medium text-text-primary"
              >
                <span>Web</span>
                <ArrowUpRight size={12} strokeWidth={1.5} />
              </Link>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="inline-flex h-8 items-center rounded-md border border-border-subtle px-2.5 text-[11px] text-text-secondary"
              >
                <LogOut size={13} strokeWidth={1.5} />
              </button>
            </div>
          </div>
          <div className="flex gap-1.5 overflow-x-auto border-t border-border-subtle px-4 py-2">
            {ADMIN_NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveModule(item.id)}
                className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-medium ${
                  activeModule === item.id
                    ? 'bg-brand-primary text-text-on-dark'
                    : 'bg-surface-muted text-text-secondary'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {/* 4 KPI Strip on Schedule Module */}
          {activeModule === 'schedule' && (
            <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="rounded-xl border border-border-subtle bg-surface-base p-5">
                <p className="text-xs font-medium text-text-secondary">Menunggu Approval</p>
                <div className="mt-2 flex items-baseline justify-between gap-2">
                  <p className="text-3xl font-semibold tracking-[-0.03em] tabular-nums text-text-primary">
                    {kpi.pending}
                  </p>
                  {kpi.overdue > 0 ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-700">
                      <AlertTriangle size={10} strokeWidth={2} />
                      {kpi.overdue} Overdue
                    </span>
                  ) : (
                    <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800">
                      Requested
                    </span>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-border-subtle bg-surface-base p-5">
                <p className="text-xs font-medium text-text-secondary">Terkonfirmasi</p>
                <div className="mt-2 flex items-baseline justify-between gap-2">
                  <p className="text-3xl font-semibold tracking-[-0.03em] tabular-nums text-text-primary">
                    {kpi.booked}
                  </p>
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800">
                    Booked
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-border-subtle bg-surface-base p-5">
                <p className="text-xs font-medium text-text-secondary">Slot Terbuka</p>
                <div className="mt-2 flex items-baseline justify-between gap-2">
                  <p className="text-3xl font-semibold tracking-[-0.03em] tabular-nums text-text-primary">
                    {kpi.openSlots}
                  </p>
                  <span className="rounded-full border border-border-subtle bg-surface-muted px-2.5 py-0.5 font-mono text-[11px] tabular-nums text-brand-accent">
                    {kpi.activeCities} Kota
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-border-subtle bg-surface-base p-5">
                <p className="text-xs font-medium text-text-secondary">Staff PIC Aktif</p>
                <div className="mt-2 flex items-baseline justify-between gap-2">
                  <p className="text-3xl font-semibold tracking-[-0.03em] tabular-nums text-text-primary">
                    {kpi.activeStaff}
                  </p>
                  <span className="rounded-full border border-border-subtle bg-surface-muted px-2.5 py-0.5 font-mono text-[11px] text-brand-accent">
                    SLA {reminderAfterHours}j/{escalateAfterHours}j
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Feedback Alert */}
          {feedbackBanner && (
            <div
              className={`mb-5 flex items-center justify-between gap-4 rounded-xl border px-4 py-3 text-xs font-medium ${
                feedbackBanner.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-red-200 bg-red-50 text-red-700'
              }`}
            >
              <span>{feedbackBanner.text}</span>
              <button
                type="button"
                onClick={() => setFeedbackBanner(null)}
                aria-label="Tutup notifikasi"
              >
                <X size={14} strokeWidth={1.5} />
              </button>
            </div>
          )}

          {/* Main Enterprise Card Container */}
          <div className="rounded-2xl border border-border-subtle bg-surface-base">
            {/* Card Header */}
            <div className="flex flex-col justify-between gap-4 border-b border-border-subtle p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="text-xl font-semibold tracking-[-0.02em] text-text-primary">
                    {moduleMeta[activeModule].title}
                  </h1>
                  <p className="mt-0.5 text-xs text-text-secondary">
                    {moduleMeta[activeModule].subtitle}
                  </p>
                </div>

                {activeModule === 'schedule' && (
                  <button
                    type="button"
                    onClick={() => void loadAdminData()}
                    disabled={dataLoading}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-subtle px-3 text-xs font-medium text-text-secondary transition-colors hover:border-brand-accent hover:text-text-primary"
                  >
                    <RefreshCw
                      size={14}
                      strokeWidth={1.5}
                      className={dataLoading ? 'animate-spin' : ''}
                    />
                    <span>Muat Ulang</span>
                  </button>
                )}
              </div>

              {activeModule === 'schedule' && (
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'requests', label: 'Pengajuan', count: requests.length, icon: Inbox },
                      { id: 'availability', label: 'Slot Kosong', count: slots.length, icon: Calendar },
                      { id: 'routing', label: 'Kota & Staff PIC', count: cities.length, icon: Users },
                      { id: 'sla', label: 'SLA & Log WA', count: notificationLogs.length, icon: Bell },
                    ] as const
                  ).map((tab) => {
                    const TabIcon = tab.icon;
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${
                          active
                            ? 'border-brand-primary bg-brand-primary text-text-on-dark'
                            : 'border-border-subtle bg-surface-muted/50 text-text-secondary hover:border-brand-accent hover:text-text-primary'
                        }`}
                      >
                        <TabIcon size={13} strokeWidth={1.5} />
                        <span>{tab.label}</span>
                        <span
                          className={`rounded px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                            active
                              ? 'bg-white/20 text-text-on-dark'
                              : 'bg-surface-base text-brand-accent'
                          }`}
                        >
                          {tab.count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {activeModule === 'works' ? (
              <WorksCmsPanel onNotify={notify} />
            ) : activeModule === 'services' ? (
              <ServicesCmsPanel onNotify={notify} />
            ) : activeModule === 'faq-process' ? (
              <FaqProcessCmsPanel onNotify={notify} />
            ) : activeModule === 'studio' ? (
              <StudioSettingsCmsPanel onNotify={notify} />
            ) : activeTab === 'routing' ? (
              <PicRoutingCmsPanel
                staffList={staffList}
                cities={cities}
                onRefresh={loadAdminData}
                onNotify={notify}
              />
            ) : activeTab === 'sla' ? (
              <SlaNotificationPanel
                settings={settings}
                logs={notificationLogs}
                bookingCodeMap={bookingCodeMap}
                onRefresh={loadAdminData}
                onNotify={notify}
              />
            ) : activeTab === 'requests' ? (
              <div>
                {/* Search & Filter Toolbar */}
                <div className="flex flex-col gap-3 border-b border-border-subtle p-4 sm:flex-row sm:items-center sm:px-6">
                  <div className="relative flex-1">
                    <Search
                      size={15}
                      strokeWidth={1.5}
                      className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-brand-accent"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Cari kode request, nama klien, WA, PIC, atau topik..."
                      className="h-9 w-full rounded-lg border border-border-subtle bg-surface-base pr-3 pl-9 text-xs text-text-primary placeholder:text-brand-accent/70 focus:border-brand-primary focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <select
                      aria-label="Filter status"
                      value={statusFilter}
                      onChange={(e) =>
                        setStatusFilter(e.target.value as 'all' | ConsultationRequestStatus)
                      }
                      className="h-9 rounded-lg border border-border-subtle bg-surface-base px-3 text-xs text-text-primary focus:border-brand-primary focus:outline-none"
                    >
                      <option value="all">Semua Status</option>
                      <option value="requested">Requested</option>
                      <option value="booked">Booked</option>
                      <option value="rejected">Rejected</option>
                      <option value="cancelled">Cancelled</option>
                    </select>

                    <select
                      aria-label="Filter kota"
                      value={cityFilter}
                      onChange={(e) => setCityFilter(e.target.value as 'all' | OfflineCity)}
                      className="h-9 rounded-lg border border-border-subtle bg-surface-base px-3 text-xs text-text-primary focus:border-brand-primary focus:outline-none"
                    >
                      <option value="all">Semua Kota</option>
                      {cities.map((city) => (
                        <option key={city.id} value={city.name}>
                          {city.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Data Table */}
                {filteredRequests.length === 0 ? (
                  <div className="p-12 text-center">
                    <Inbox size={28} strokeWidth={1.5} className="mx-auto text-brand-accent" />
                    <p className="mt-3 text-sm font-medium text-text-primary">
                      Belum ada pengajuan konsultasi
                    </p>
                    <p className="mt-1 text-xs text-text-secondary">
                      Pengajuan baru dari halaman `/konsultasi` akan muncul di sini dan otomatis
                      diteruskan ke PIC kota terkait.
                    </p>
                  </div>
                ) : (
                  <div data-lenis-prevent className="overflow-x-auto">
                    <table className="w-full min-w-[980px] border-collapse text-left">
                      <thead>
                        <tr className="border-b border-border-subtle bg-surface-muted/70 text-[11px] font-medium text-text-secondary">
                          <th className="py-3 pr-3 pl-6">Kode</th>
                          <th className="px-3 py-3">Jadwal &amp; Kota</th>
                          <th className="px-3 py-3">Klien &amp; Topik</th>
                          <th className="px-3 py-3">PIC Ditugaskan</th>
                          <th className="px-3 py-3">Status &amp; SLA</th>
                          <th className="py-3 pr-6 pl-3 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border-subtle text-xs">
                        {filteredRequests.map((req) => {
                          const busy = actionBusyId === req.id;
                          const assignedStaff = req.assigned_staff_id
                            ? staffMap.get(req.assigned_staff_id)
                            : null;
                          const cityCfg = req.city_id ? cityMap.get(req.city_id) : null;
                          const canRelay =
                            req.status === 'requested' &&
                            Boolean(
                              cityCfg?.backup_staff_id &&
                                cityCfg.backup_staff_id !== req.assigned_staff_id
                            );
                          const wait = formatWaitDuration(req.assigned_at || req.created_at);
                          const isOverdue =
                            req.status === 'requested' && wait.hours >= escalateAfterHours;
                          const isReminderDue =
                            req.status === 'requested' &&
                            !isOverdue &&
                            wait.hours >= reminderAfterHours;
                          const latestLog = latestLogByBooking.get(req.id);

                          return (
                            <tr
                              key={req.id}
                              className="transition-colors hover:bg-surface-muted/40"
                            >
                              <td className="py-4 pr-3 pl-6 align-top">
                                <p className="font-mono font-semibold tabular-nums text-text-primary">
                                  {req.request_code}
                                </p>
                                {latestLog && (
                                  <span className="mt-1 inline-block rounded bg-surface-muted px-1.5 py-0.5 font-mono text-[10px] text-brand-accent">
                                    WA: {latestLog.delivery_status}
                                  </span>
                                )}
                              </td>
                              <td className="px-3 py-4 align-top">
                                <p className="font-medium text-text-primary">
                                  {formatShortDate(req.date)} ·{' '}
                                  <span className="font-mono tabular-nums">{req.time_slot}</span>
                                </p>
                                <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-text-secondary">
                                  <MapPin size={11} strokeWidth={1.5} className="text-brand-accent" />
                                  {req.city}
                                </p>
                                <p className="mt-0.5 max-w-[180px] truncate text-[11px] text-brand-accent">
                                  {req.confirmed_location ||
                                    req.location_preference ||
                                    'Lokasi disepakati via WA'}
                                </p>
                              </td>
                              <td className="max-w-[230px] px-3 py-4 align-top">
                                <p className="font-medium text-text-primary">{req.client_name}</p>
                                <p className="font-mono text-[11px] tabular-nums text-text-secondary">
                                  {req.client_whatsapp}
                                </p>
                                <p className="mt-1 line-clamp-2 text-[11px] leading-[1.45] text-text-secondary">
                                  {req.topic}
                                </p>
                              </td>
                              <td className="px-3 py-4 align-top">
                                <div className="flex items-center gap-1.5 font-medium text-text-primary">
                                  <UserCheck size={13} strokeWidth={1.5} className="text-brand-accent" />
                                  <span>{assignedStaff?.name || 'Belum diset'}</span>
                                </div>
                                {assignedStaff && (
                                  <p className="mt-0.5 font-mono text-[11px] tabular-nums text-text-secondary">
                                    {assignedStaff.whatsapp_number}
                                  </p>
                                )}
                                {req.relay_count > 0 && (
                                  <span className="mt-1 inline-block rounded border border-blue-200 bg-blue-50 px-1.5 py-0.5 text-[10px] font-medium text-blue-800">
                                    Estafet #{req.relay_count}
                                  </span>
                                )}
                              </td>
                              <td className="px-3 py-4 align-top">
                                <div className="flex flex-col items-start gap-1.5">
                                  <StatusBadge status={req.status} />
                                  {req.status === 'requested' && (
                                    <span
                                      className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                                        isOverdue
                                          ? 'bg-red-50 font-semibold text-red-700'
                                          : isReminderDue
                                            ? 'bg-amber-50 text-amber-800'
                                            : 'bg-surface-muted text-text-secondary'
                                      }`}
                                    >
                                      {isOverdue && <AlertTriangle size={10} strokeWidth={2} />}
                                      <span>
                                        {isOverdue ? `Overdue · ${wait.label}` : `Tunggu ${wait.label}`}
                                      </span>
                                    </span>
                                  )}
                                  {req.rejection_reason && (
                                    <span className="max-w-[160px] truncate text-[10px] text-red-700">
                                      Alasan: {req.rejection_reason}
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="py-4 pr-6 pl-3 text-right align-top">
                                <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                                  {req.status === 'requested' && (
                                    <>
                                      <button
                                        type="button"
                                        disabled={busy}
                                        onClick={() => void handleUpdateRequestStatus(req, 'booked')}
                                        className="inline-flex h-8 items-center gap-1 rounded-md bg-brand-primary px-2.5 text-[11px] font-medium text-text-on-dark transition-colors hover:bg-brand-primary-hover disabled:opacity-50"
                                      >
                                        <Check size={12} strokeWidth={2} />
                                        <span>Approve</span>
                                      </button>
                                      <button
                                        type="button"
                                        disabled={busy}
                                        onClick={() =>
                                          void handleUpdateRequestStatus(req, 'rejected')
                                        }
                                        className="inline-flex h-8 items-center gap-1 rounded-md border border-border-subtle bg-surface-base px-2 text-[11px] font-medium text-text-secondary transition-colors hover:border-red-200 hover:text-red-700 disabled:opacity-50"
                                      >
                                        <X size={12} strokeWidth={2} />
                                        <span>Tolak</span>
                                      </button>
                                      <button
                                        type="button"
                                        disabled={busy}
                                        onClick={() => void handleCopyApprovalLink(req)}
                                        title="Salin Magic Approval Link untuk PIC"
                                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border-subtle text-text-secondary transition-colors hover:border-brand-primary hover:text-text-primary"
                                      >
                                        <Copy size={13} strokeWidth={1.5} />
                                      </button>
                                      <button
                                        type="button"
                                        disabled={busy}
                                        onClick={() => void handleResendWaPic(req)}
                                        title="Kirim Ulang WA Approval ke PIC"
                                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border-subtle text-text-secondary transition-colors hover:border-brand-primary hover:text-text-primary disabled:opacity-50"
                                      >
                                        <Send size={13} strokeWidth={1.5} />
                                      </button>
                                      {canRelay && (
                                        <button
                                          type="button"
                                          disabled={busy}
                                          onClick={() => void handleRelayToBackup(req)}
                                          title="Estafet ke PIC Cadangan"
                                          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border-subtle text-text-secondary transition-colors hover:border-blue-400 hover:text-blue-700 disabled:opacity-50"
                                        >
                                          <Forward size={13} strokeWidth={1.5} />
                                        </button>
                                      )}
                                    </>
                                  )}
                                  {req.status === 'booked' && (
                                    <button
                                      type="button"
                                      disabled={busy}
                                      onClick={() =>
                                        void handleUpdateRequestStatus(req, 'cancelled')
                                      }
                                      className="inline-flex h-8 items-center rounded-md border border-border-subtle px-2.5 text-[11px] font-medium text-text-secondary transition-colors hover:border-red-200 hover:text-red-700 disabled:opacity-50"
                                    >
                                      Batalkan
                                    </button>
                                  )}
                                  <a
                                    href={formatClientWhatsAppHref(req.client_whatsapp, req)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title="Hubungi klien via WhatsApp"
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border-subtle text-text-secondary transition-colors hover:border-brand-primary hover:text-text-primary"
                                  >
                                    <MessageCircle size={14} strokeWidth={1.5} />
                                  </a>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ) : (
              /* ===================== TAB 2: AVAILABILITY SLOT MANAGER ===================== */
              <div className="grid grid-cols-1 gap-6 p-5 sm:p-6 lg:grid-cols-12">
                {/* Left: Quick Add Slot Form */}
                <form
                  onSubmit={handleAddSlots}
                  className="rounded-xl border border-border-subtle bg-surface-muted/50 p-5 lg:col-span-5"
                >
                  <h2 className="text-sm font-semibold text-text-primary">Tambah Slot Kosong</h2>
                  <p className="mt-1 text-xs text-text-secondary">
                    Slot otomatis mengikuti PIC Utama kota terpilih. Kota dengan PIC berbeda bisa
                    dibuka di jam yang sama secara paralel.
                  </p>

                  <div className="mt-4 space-y-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="slot-date"
                          className="block text-xs font-medium text-text-primary"
                        >
                          Tanggal
                        </label>
                        <input
                          id="slot-date"
                          type="date"
                          required
                          value={newDate}
                          onChange={(e) => setNewDate(e.target.value)}
                          className="mt-1.5 h-9 w-full rounded-lg border border-border-subtle bg-surface-base px-3 font-mono text-xs text-text-primary focus:border-brand-primary focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="slot-city"
                          className="block text-xs font-medium text-text-primary"
                        >
                          Kota Aktif
                        </label>
                        <select
                          id="slot-city"
                          value={newCityId}
                          onChange={(e) => setNewCityId(e.target.value)}
                          className="mt-1.5 h-9 w-full rounded-lg border border-border-subtle bg-surface-base px-3 text-xs text-text-primary focus:border-brand-primary focus:outline-none"
                        >
                          {cities
                            .filter((c) => c.is_active)
                            .map((city) => (
                              <option key={city.id} value={city.id}>
                                {city.name}
                              </option>
                            ))}
                        </select>
                      </div>
                    </div>

                    {selectedSlotCity && (
                      <div className="flex items-center justify-between rounded-lg border border-border-subtle bg-surface-base px-3 py-2 text-[11px]">
                        <span className="text-text-secondary">PIC Penanggung Jawab:</span>
                        <span className="font-medium text-text-primary">
                          {selectedSlotCityPic ? selectedSlotCityPic.name : 'Fallback Founder'}
                        </span>
                      </div>
                    )}

                    <div>
                      <p className="text-xs font-medium text-text-primary">Pilih Jam (WIB)</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {PRESET_TIME_SLOTS.map((time) => {
                          const active = selectedTimes.includes(time);
                          return (
                            <button
                              key={time}
                              type="button"
                              onClick={() => handleToggleTimePreset(time)}
                              className={`h-8 rounded-md border px-2.5 font-mono text-xs tabular-nums transition-colors ${
                                active
                                  ? 'border-brand-primary bg-brand-primary text-text-on-dark'
                                  : 'border-border-subtle bg-surface-base text-text-secondary hover:border-brand-accent'
                              }`}
                            >
                              {time}
                            </button>
                          );
                        })}
                      </div>
                      <input
                        type="text"
                        value={customTime}
                        onChange={(e) => setCustomTime(e.target.value)}
                        placeholder="Atau jam custom (contoh: 11:00)"
                        className="mt-2.5 h-9 w-full rounded-lg border border-border-subtle bg-surface-base px-3 font-mono text-xs text-text-primary placeholder:font-sans placeholder:text-brand-accent/70 focus:border-brand-primary focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="slot-notes"
                        className="block text-xs font-medium text-text-primary"
                      >
                        Catatan Singkat{' '}
                        <span className="font-normal text-brand-accent">(Opsional)</span>
                      </label>
                      <input
                        id="slot-notes"
                        type="text"
                        value={newNotes}
                        onChange={(e) => setNewNotes(e.target.value)}
                        placeholder={
                          selectedSlotCity?.default_meeting_note ||
                          'Contoh: Area pusat kota / Dago / Cikole'
                        }
                        className="mt-1.5 h-9 w-full rounded-lg border border-border-subtle bg-surface-base px-3 text-xs text-text-primary placeholder:text-brand-accent/70 focus:border-brand-primary focus:outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={savingSlots}
                    className="mt-5 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand-primary text-xs font-medium text-text-on-dark transition-colors hover:bg-brand-primary-hover disabled:opacity-50"
                  >
                    {savingSlots ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <>
                        <Plus size={14} strokeWidth={1.75} />
                        <span>Simpan Slot Kosong</span>
                      </>
                    )}
                  </button>
                </form>

                {/* Right: Existing Slots Table */}
                <div className="lg:col-span-7">
                  {slots.length === 0 ? (
                    <div className="rounded-xl border border-border-subtle p-10 text-center">
                      <Calendar size={24} strokeWidth={1.5} className="mx-auto text-brand-accent" />
                      <p className="mt-3 text-sm font-medium text-text-primary">
                        Belum ada slot jadwal
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-hidden rounded-xl border border-border-subtle">
                      <div className="divide-y divide-border-subtle">
                        {slots.map((slot) => {
                          const busy = actionBusyId === slot.id;
                          const slotPic = slot.assigned_staff_id
                            ? staffMap.get(slot.assigned_staff_id)
                            : null;
                          return (
                            <div
                              key={slot.id}
                              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-xs transition-colors hover:bg-surface-muted/40"
                            >
                              <div className="flex flex-wrap items-center gap-3">
                                <span className="inline-flex items-center gap-1.5 font-medium text-text-primary">
                                  <Calendar
                                    size={13}
                                    strokeWidth={1.5}
                                    className="text-brand-accent"
                                  />
                                  {formatShortDate(slot.date)}
                                </span>
                                <span className="inline-flex items-center gap-1 font-mono font-medium tabular-nums text-text-primary">
                                  <Clock size={13} strokeWidth={1.5} className="text-brand-accent" />
                                  {slot.time_slot} WIB
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-md border border-border-subtle bg-surface-muted px-2 py-0.5 font-medium text-text-primary">
                                  <MapPin size={11} strokeWidth={1.5} />
                                  {slot.city}
                                </span>
                                {slotPic && (
                                  <span className="text-[11px] text-text-secondary">
                                    PIC: {slotPic.name}
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => void handleToggleSlotOpen(slot)}
                                  className={`h-7 rounded-full border px-2.5 text-[11px] font-medium transition-colors ${
                                    slot.is_open
                                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                                      : 'border-border-subtle bg-surface-muted text-text-secondary hover:text-text-primary'
                                  }`}
                                >
                                  {slot.is_open ? 'Terbuka' : 'Ditutup'}
                                </button>
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => void handleDeleteSlot(slot)}
                                  aria-label="Hapus slot"
                                  className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border-subtle text-text-secondary transition-colors hover:border-red-200 hover:text-red-700"
                                >
                                  <Trash2 size={13} strokeWidth={1.5} />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
