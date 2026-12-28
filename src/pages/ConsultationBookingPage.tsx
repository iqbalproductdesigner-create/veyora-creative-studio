import { type FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  BellRing,
  Calendar,
  CalendarX2,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  MessageCircle,
  RefreshCw,
} from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { useCms } from '../context/CmsContext';
import { useToast } from '../context/ToastContext';
import {
  isSupabaseConfigured,
  supabase,
  type OfflineCity,
  type PublicConsultationCity,
  type PublicConsultationSlot,
  type SubmittedConsultationResponse,
} from '../lib/supabase';
import { buildOfflineConsultationWhatsAppUrl } from '../utils/checkoutLinks';
import { usePageMeta } from '../hooks/usePageMeta';

type CityFilter = 'Semua' | OfflineCity;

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

function formatCityListText(cities: string[]): string {
  if (cities.length === 0) return 'area layanan aktif';
  if (cities.length === 1) return cities[0];
  return `${cities.slice(0, -1).join(', ')}, atau ${cities[cities.length - 1]}`;
}

export function ConsultationBookingPage() {
  const { studio } = useCms();
  const { showToast } = useToast();

  const [cities, setCities] = useState<PublicConsultationCity[]>([]);
  const [slots, setSlots] = useState<PublicConsultationSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [cityFilter, setCityFilter] = useState<CityFilter>('Semua');
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);

  // Form states
  const [clientName, setClientName] = useState('');
  const [clientWhatsapp, setClientWhatsapp] = useState('');
  const [topic, setTopic] = useState('');
  const [locationPreference, setLocationPreference] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedResult, setSubmittedResult] = useState<SubmittedConsultationResponse | null>(
    null
  );

  const activeCityNames = useMemo(() => {
    if (cities.length > 0) return cities.map((c) => c.name);
    return [...studio.offlineConsultation.cities];
  }, [cities, studio.offlineConsultation.cities]);

  usePageMeta({
    title: 'Jadwal Konsultasi Offline — Veyora Creative Studio',
    description: `Cek ketersediaan jadwal kosong dan ajukan konsultasi tatap muka bersama Veyora Creative Studio di ${activeCityNames.join(', ')}.`,
  });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const loadSchedule = useCallback(async () => {
    if (!supabase || !isSupabaseConfigured) {
      setFetchError('Konfigurasi jadwal belum aktif. Silakan hubungi langsung via WhatsApp.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setFetchError(null);
    const [citiesRes, slotsRes] = await Promise.all([
      supabase.rpc('get_public_consultation_cities'),
      supabase.rpc('get_public_consultation_slots'),
    ]);

    if (slotsRes.error) {
      setFetchError('Gagal memuat jadwal terbaru. Coba muat ulang beberapa saat lagi.');
    } else {
      setSlots((slotsRes.data as PublicConsultationSlot[]) ?? []);
      if (!citiesRes.error && Array.isArray(citiesRes.data)) {
        setCities(citiesRes.data as PublicConsultationCity[]);
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadSchedule();
  }, [loadSchedule]);

  const filteredSlots = useMemo(() => {
    if (cityFilter === 'Semua') return slots;
    return slots.filter((s) => s.city === cityFilter);
  }, [slots, cityFilter]);

  const groupedByDate = useMemo(() => {
    const map = new Map<string, PublicConsultationSlot[]>();
    for (const slot of filteredSlots) {
      const list = map.get(slot.date) ?? [];
      list.push(slot);
      map.set(slot.date, list);
    }
    return Array.from(map.entries());
  }, [filteredSlots]);

  const selectedSlot = useMemo(
    () => slots.find((s) => s.id === selectedSlotId && s.slot_status === 'available') ?? null,
    [slots, selectedSlotId]
  );

  const cityCounts = useMemo(() => {
    const counts: Record<string, number> = { Semua: 0 };
    for (const city of activeCityNames) {
      counts[city] = 0;
    }
    for (const slot of slots) {
      if (slot.slot_status === 'available') {
        counts.Semua += 1;
        counts[slot.city] = (counts[slot.city] ?? 0) + 1;
      }
    }
    return counts;
  }, [slots, activeCityNames]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || !selectedSlot) return;

    setSubmitError(null);
    if (clientName.trim().length < 2) {
      setSubmitError('Mohon masukkan nama lengkap Anda (minimal 2 karakter).');
      return;
    }
    if (clientWhatsapp.trim().length < 8) {
      setSubmitError('Mohon masukkan nomor WhatsApp aktif yang dapat dihubungi.');
      return;
    }
    if (topic.trim().length < 4) {
      setSubmitError('Mohon tuliskan topik atau kebutuhan proyek secara singkat.');
      return;
    }

    setSubmitting(true);
    const { data, error } = await supabase.rpc('submit_consultation_request', {
      p_availability_id: selectedSlot.id,
      p_client_name: clientName.trim(),
      p_client_whatsapp: clientWhatsapp.trim(),
      p_topic: topic.trim(),
      p_location_preference: locationPreference.trim() || null,
    });

    if (error) {
      setSubmitting(false);
      setSubmitError(error.message || 'Gagal mengirim pengajuan. Silakan coba lagi.');
      await loadSchedule();
      return;
    }

    const row = Array.isArray(data) ? (data[0] as SubmittedConsultationResponse | undefined) : null;
    if (row) {
      // Trigger automatic PIC WhatsApp routing + Magic Approval Link via Edge Function
      let picName: string | undefined;
      let deliveryStatus: 'sent' | 'dry_run' | 'failed' | undefined;
      try {
        const notifyRes = await supabase.functions.invoke('consultation-notify', {
          body: {
            action: 'new_request',
            bookingId: row.id,
          },
        });
        if (!notifyRes.error && notifyRes.data) {
          picName = notifyRes.data.picName;
          deliveryStatus = notifyRes.data.deliveryStatus;
        }
      } catch {
        // Non-blocking: booking is already saved safely in DB
      }

      setSubmittedResult({
        ...row,
        pic_name: picName,
        delivery_status: deliveryStatus,
      });
      setSelectedSlotId(null);
      setClientName('');
      setClientWhatsapp('');
      setTopic('');
      setLocationPreference('');
      showToast(`Pengajuan ${row.request_code} terkirim ke PIC area ${row.city}`, 'success');
      await loadSchedule();
    }

    setSubmitting(false);
  };

  const cityFilterOptions: CityFilter[] = ['Semua', ...activeCityNames];

  return (
    <div className="min-h-screen bg-surface-muted text-text-primary">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        {/* Top Back Link */}
        <Link
          to="/#layanan"
          className="group inline-flex items-center gap-2 text-xs font-medium text-text-secondary transition-colors duration-200 hover:text-text-primary"
        >
          <ArrowLeft
            size={14}
            strokeWidth={1.5}
            className="transition-transform duration-200 group-hover:-translate-x-0.5"
          />
          <span>Kembali ke Layanan</span>
        </Link>

        {/* Page Header */}
        <div className="mt-6 flex flex-col justify-between gap-6 border-b border-border-subtle pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-surface-base px-3 py-1 font-mono text-xs tabular-nums text-brand-accent">
              <MapPin size={12} strokeWidth={1.5} />
              <span>Konsultasi Offline · {activeCityNames.length} Kota Aktif</span>
            </p>
            <h1 className="mt-4 text-3xl font-medium tracking-[-0.03em] text-text-primary sm:text-4xl">
              Jadwal Konsultasi Tatap Muka
            </h1>
            <p className="mt-2.5 max-w-2xl text-sm leading-[1.55] text-text-secondary">
              Pilih kota dan slot waktu kosong untuk mengajukan pertemuan tatap muka di{' '}
              <strong className="font-medium text-text-primary">
                {formatCityListText(activeCityNames)}
              </strong>
              . Pengajuan otomatis diteruskan ke PIC kota terkait dan berstatus{' '}
              <strong className="font-medium text-text-primary">Requested</strong> hingga dikonfirmasi
              menjadi <strong className="font-medium text-text-primary">Booked</strong>.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadSchedule()}
            disabled={loading}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-border-subtle bg-surface-base px-4 text-xs font-medium text-text-primary transition-colors hover:border-brand-accent disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw size={14} strokeWidth={1.5} className={loading ? 'animate-spin' : ''} />
            <span>Perbarui Jadwal</span>
          </button>
        </div>

        {/* Main 2-Column Workspace */}
        <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left Column (7/12): City Filter + Available Dates & Slots */}
          <div className="space-y-6 lg:col-span-7">
            {/* City Filter Bar */}
            <div className="rounded-2xl border border-border-subtle bg-surface-base p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-medium text-text-secondary">Filter Kota</p>
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-text-secondary">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full border border-brand-primary bg-surface-base" />
                    Tersedia
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-amber-500" />
                    Menunggu Approval
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-600" />
                    Booked
                  </span>
                </div>
              </div>

              <div className="mt-3.5 flex flex-wrap gap-2">
                {cityFilterOptions.map((city) => {
                  const isActive = cityFilter === city;
                  const openCount = cityCounts[city] ?? 0;
                  return (
                    <button
                      key={city}
                      type="button"
                      onClick={() => {
                        setCityFilter(city);
                        setSelectedSlotId(null);
                      }}
                      className={`inline-flex h-9 items-center gap-2 rounded-lg border px-3.5 text-xs font-medium transition-colors duration-150 ${
                        isActive
                          ? 'border-brand-primary bg-brand-primary text-text-on-dark'
                          : 'border-border-subtle bg-surface-base text-text-secondary hover:border-brand-accent hover:text-text-primary'
                      }`}
                    >
                      <span>{city}</span>
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                          isActive
                            ? 'bg-white/15 text-text-on-dark'
                            : 'bg-surface-muted text-brand-accent'
                        }`}
                      >
                        {openCount}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Schedule List */}
            {loading ? (
              <div className="space-y-4">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-32 animate-pulse rounded-2xl border border-border-subtle bg-surface-base p-6"
                  />
                ))}
              </div>
            ) : fetchError ? (
              <div className="rounded-2xl border border-border-subtle bg-surface-base p-8 text-center">
                <CalendarX2 size={28} strokeWidth={1.5} className="mx-auto text-brand-accent" />
                <p className="mt-3 text-sm font-medium text-text-primary">{fetchError}</p>
                <a
                  href={buildOfflineConsultationWhatsAppUrl({
                    city: cityFilter === 'Semua' ? undefined : cityFilter,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-brand-primary px-4 text-xs font-medium text-text-on-dark hover:bg-brand-primary-hover"
                >
                  <MessageCircle size={14} strokeWidth={1.5} />
                  <span>Hubungi via WhatsApp</span>
                </a>
              </div>
            ) : groupedByDate.length === 0 ? (
              <div className="rounded-2xl border border-border-subtle bg-surface-base p-8 text-center sm:p-10">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-border-subtle bg-surface-muted text-brand-accent">
                  <CalendarX2 size={20} strokeWidth={1.5} />
                </div>
                <h2 className="mt-4 text-base font-semibold text-text-primary">
                  Belum ada slot terbuka
                  {cityFilter !== 'Semua' ? ` untuk area ${cityFilter}` : ''}
                </h2>
                <p className="mx-auto mt-1.5 max-w-md text-xs leading-[1.55] text-text-secondary sm:text-sm">
                  Jadwal tatap muka diperbarui berkala. Anda tetap bisa mengajukan permintaan jadwal
                  khusus atau diskusi online langsung lewat WhatsApp.
                </p>
                <a
                  href={buildOfflineConsultationWhatsAppUrl({
                    city: cityFilter === 'Semua' ? undefined : cityFilter,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-brand-primary px-4 text-xs font-medium text-text-on-dark transition-colors hover:bg-brand-primary-hover"
                >
                  <MessageCircle size={14} strokeWidth={1.5} />
                  <span>Ajukan Jadwal via WhatsApp</span>
                  <ArrowUpRight size={14} strokeWidth={1.5} />
                </a>
              </div>
            ) : (
              <div className="space-y-4">
                {groupedByDate.map(([dateKey, daySlots]) => (
                  <section
                    key={dateKey}
                    className="rounded-2xl border border-border-subtle bg-surface-base p-5 sm:p-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-4">
                      <div className="flex items-center gap-2.5">
                        <Calendar size={16} strokeWidth={1.5} className="text-brand-accent" />
                        <h2 className="text-sm font-semibold text-text-primary sm:text-base">
                          {formatDateIndonesian(dateKey)}
                        </h2>
                      </div>
                      <span className="font-mono text-xs tabular-nums text-brand-accent">
                        {daySlots.filter((s) => s.slot_status === 'available').length} /{' '}
                        {daySlots.length} tersedia
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {daySlots.map((slot) => {
                        const isAvailable = slot.slot_status === 'available';
                        const isSelected = selectedSlotId === slot.id && isAvailable;
                        const isRequested = slot.slot_status === 'requested';
                        const isBooked = slot.slot_status === 'booked';

                        return (
                          <button
                            key={slot.id}
                            type="button"
                            disabled={!isAvailable}
                            onClick={() => {
                              setSelectedSlotId(slot.id);
                              setSubmittedResult(null);
                              setSubmitError(null);
                            }}
                            className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-[border-color,background-color,color] duration-150 ${
                              isSelected
                                ? 'border-brand-primary bg-brand-primary text-text-on-dark'
                                : isAvailable
                                  ? 'border-border-subtle bg-surface-base text-text-primary hover:border-brand-primary'
                                  : 'cursor-not-allowed border-border-subtle bg-surface-muted/70 text-text-secondary opacity-80'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold tabular-nums">
                                <Clock size={14} strokeWidth={1.5} />
                                {slot.time_slot} WIB
                              </span>

                              {isRequested ? (
                                <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800">
                                  Menunggu Approval
                                </span>
                              ) : isBooked ? (
                                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800">
                                  Booked
                                </span>
                              ) : (
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                                    isSelected
                                      ? 'bg-white/15 text-text-on-dark'
                                      : 'border border-border-subtle bg-surface-muted text-text-secondary'
                                  }`}
                                >
                                  {isSelected ? 'Dipilih' : 'Tersedia'}
                                </span>
                              )}
                            </div>

                            <div className="mt-3 flex items-center justify-between gap-2 text-xs">
                              <span
                                className={`inline-flex items-center gap-1 font-medium ${
                                  isSelected ? 'text-text-on-dark-secondary' : 'text-text-secondary'
                                }`}
                              >
                                <MapPin size={12} strokeWidth={1.5} />
                                {slot.city}
                              </span>
                              {slot.notes && (
                                <span
                                  className={`truncate text-[11px] ${
                                    isSelected ? 'text-white/65' : 'text-brand-accent'
                                  }`}
                                >
                                  {slot.notes}
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                ))}
              </div>
            )}
          </div>

          {/* Right Column (5/12): Sticky Request Form or Confirmation Card */}
          <aside className="lg:sticky lg:top-24 lg:col-span-5">
            {submittedResult ? (
              <div className="rounded-2xl border border-border-subtle bg-surface-base p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700">
                    <CheckCircle2 size={20} strokeWidth={1.75} />
                  </div>
                  <div>
                    <p className="font-mono text-xs tabular-nums text-brand-accent">
                      {submittedResult.request_code}
                    </p>
                    <h2 className="text-base font-semibold text-text-primary">
                      Pengajuan Jadwal Terkirim
                    </h2>
                  </div>
                </div>

                <div className="mt-5 rounded-xl border border-border-subtle bg-surface-muted p-4 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-text-secondary">Status Pengajuan</span>
                    <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800">
                      Requested · Menunggu PIC
                    </span>
                  </div>
                  <dl className="mt-3.5 space-y-2 border-t border-border-subtle pt-3.5 text-xs">
                    <div className="flex justify-between gap-4">
                      <dt className="text-text-secondary">Kota</dt>
                      <dd className="font-medium text-text-primary">{submittedResult.city}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-text-secondary">Tanggal</dt>
                      <dd className="font-medium text-text-primary">
                        {formatDateIndonesian(submittedResult.date)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-text-secondary">Waktu</dt>
                      <dd className="font-mono font-medium tabular-nums text-text-primary">
                        {submittedResult.time_slot} WIB
                      </dd>
                    </div>
                    {submittedResult.pic_name && (
                      <div className="flex justify-between gap-4">
                        <dt className="text-text-secondary">PIC Area</dt>
                        <dd className="font-medium text-text-primary">
                          {submittedResult.pic_name}
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>

                <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-border-subtle bg-surface-base p-3.5 text-xs leading-[1.55] text-text-secondary">
                  <BellRing size={15} strokeWidth={1.5} className="mt-0.5 shrink-0 text-text-primary" />
                  <p>
                    Notifikasi persetujuan otomatis telah diteruskan ke{' '}
                    <strong className="font-medium text-text-primary">
                      {submittedResult.pic_name || `PIC area ${submittedResult.city}`}
                    </strong>
                    . Setelah disetujui menjadi{' '}
                    <strong className="font-medium text-text-primary">Booked</strong>, konfirmasi
                    titik lokasi akan dikirimkan langsung ke WhatsApp Anda.
                  </p>
                </div>

                <div className="mt-5 space-y-2.5">
                  <a
                    href={buildOfflineConsultationWhatsAppUrl({
                      city: submittedResult.city,
                      requestCode: submittedResult.request_code,
                      dateLabel: formatDateIndonesian(submittedResult.date),
                      timeSlot: submittedResult.time_slot,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-primary px-4 text-sm font-medium text-text-on-dark transition-colors hover:bg-brand-primary-hover"
                  >
                    <MessageCircle size={16} strokeWidth={1.5} />
                    <span>Konfirmasi Cepat via WhatsApp</span>
                    <ArrowUpRight size={15} strokeWidth={1.5} />
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmittedResult(null)}
                    className="flex h-10 w-full items-center justify-center rounded-lg border border-border-subtle text-xs font-medium text-text-secondary transition-colors hover:border-brand-accent hover:text-text-primary"
                  >
                    Ajukan Jadwal Lain
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="rounded-2xl border border-border-subtle bg-surface-base p-6"
              >
                <h2 className="text-base font-semibold text-text-primary">
                  Form Pengajuan Pertemuan
                </h2>
                <p className="mt-1 text-xs leading-[1.5] text-text-secondary">
                  Pilih salah satu slot <strong className="font-medium text-text-primary">Tersedia</strong>{' '}
                  di sebelah kiri, lalu lengkapi data singkat berikut.
                </p>

                {/* Selected Slot Summary */}
                <div className="mt-5 rounded-xl border border-border-subtle bg-surface-muted p-4">
                  {selectedSlot ? (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-brand-accent">
                          Jadwal Terpilih
                        </span>
                        <span className="font-medium text-text-primary">{selectedSlot.city}</span>
                      </div>
                      <p className="text-sm font-semibold text-text-primary">
                        {formatDateIndonesian(selectedSlot.date)}
                      </p>
                      <p className="font-mono text-xs tabular-nums text-text-secondary">
                        Pukul {selectedSlot.time_slot} WIB
                      </p>
                    </div>
                  ) : (
                    <p className="text-xs text-text-secondary">
                      Belum ada slot yang dipilih. Klik jam yang tersedia di daftar jadwal.
                    </p>
                  )}
                </div>

                {/* Form Fields */}
                <div className="mt-5 space-y-4">
                  <div>
                    <label
                      htmlFor="client-name"
                      className="block text-xs font-medium text-text-primary"
                    >
                      Nama Lengkap <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="client-name"
                      type="text"
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Contoh: Budi Santoso"
                      className="mt-1.5 h-10 w-full rounded-lg border border-border-subtle bg-surface-base px-3 text-sm text-text-primary placeholder:text-brand-accent/70 focus:border-brand-primary focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="client-whatsapp"
                      className="block text-xs font-medium text-text-primary"
                    >
                      Nomor WhatsApp Aktif <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="client-whatsapp"
                      type="tel"
                      required
                      value={clientWhatsapp}
                      onChange={(e) => setClientWhatsapp(e.target.value)}
                      placeholder="Contoh: 081234567890"
                      className="mt-1.5 h-10 w-full rounded-lg border border-border-subtle bg-surface-base px-3 font-mono text-sm tabular-nums text-text-primary placeholder:font-sans placeholder:text-brand-accent/70 focus:border-brand-primary focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="client-topic"
                      className="block text-xs font-medium text-text-primary"
                    >
                      Topik / Kebutuhan Proyek <span className="text-red-600">*</span>
                    </label>
                    <textarea
                      id="client-topic"
                      rows={3}
                      required
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      placeholder="Contoh: Diskusi pembuatan website company profile & katalog produk"
                      className="mt-1.5 w-full rounded-lg border border-border-subtle bg-surface-base p-3 text-sm leading-[1.5] text-text-primary placeholder:text-brand-accent/70 focus:border-brand-primary focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="client-location"
                      className="block text-xs font-medium text-text-primary"
                    >
                      Preferensi Lokasi Pertemuan{' '}
                      <span className="font-normal text-brand-accent">(Opsional)</span>
                    </label>
                    <input
                      id="client-location"
                      type="text"
                      value={locationPreference}
                      onChange={(e) => setLocationPreference(e.target.value)}
                      placeholder="Contoh: Kantor kami / kafe area pusat kota"
                      className="mt-1.5 h-10 w-full rounded-lg border border-border-subtle bg-surface-base px-3 text-sm text-text-primary placeholder:text-brand-accent/70 focus:border-brand-primary focus:outline-none"
                    />
                  </div>
                </div>

                {submitError && (
                  <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={!selectedSlot || submitting}
                  className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-primary px-4 text-sm font-medium text-text-on-dark transition-colors hover:bg-brand-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Mengirim &amp; Menghubungi PIC...</span>
                    </>
                  ) : (
                    <span>Ajukan Jadwal Konsultasi</span>
                  )}
                </button>
              </form>
            )}
          </aside>
        </div>
      </main>

      <Footer compactCta />
    </div>
  );
}
