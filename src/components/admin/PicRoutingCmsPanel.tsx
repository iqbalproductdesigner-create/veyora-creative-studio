import { type FormEvent, useState } from 'react';
import {
  Edit3,
  Loader2,
  MapPin,
  Phone,
  Plus,
  Shield,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  supabase,
  type ConsultationCityConfig,
  type ConsultationStaff,
} from '../../lib/supabase';
import { useCms } from '../../context/CmsContext';

interface PicRoutingCmsPanelProps {
  staffList: ConsultationStaff[];
  cities: ConsultationCityConfig[];
  onRefresh: () => Promise<void>;
  onNotify: (type: 'success' | 'error', text: string) => void;
}

function normalizeWaInput(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('62')) return digits;
  return `62${digits}`;
}

export function PicRoutingCmsPanel({
  staffList,
  cities,
  onRefresh,
  onNotify,
}: PicRoutingCmsPanelProps) {
  const { refreshCms } = useCms();

  // Staff form state
  const [editingStaffId, setEditingStaffId] = useState<string | null>(null);
  const [staffName, setStaffName] = useState('');
  const [staffRole, setStaffRole] = useState('Konsultan Lapangan');
  const [staffWhatsapp, setStaffWhatsapp] = useState('');
  const [staffFounder, setStaffFounder] = useState(false);
  const [savingStaff, setSavingStaff] = useState(false);

  // City form state
  const [editingCityId, setEditingCityId] = useState<string | null>(null);
  const [cityName, setCityName] = useState('');
  const [primaryStaffId, setPrimaryStaffId] = useState('');
  const [backupStaffId, setBackupStaffId] = useState('');
  const [cityNote, setCityNote] = useState('');
  const [citySortOrder, setCitySortOrder] = useState(cities.length + 1);
  const [savingCity, setSavingCity] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const staffMap = new Map(staffList.map((s) => [s.id, s]));
  const activeStaff = staffList.filter((s) => s.is_active);

  const resetStaffForm = () => {
    setEditingStaffId(null);
    setStaffName('');
    setStaffRole('Konsultan Lapangan');
    setStaffWhatsapp('');
    setStaffFounder(false);
  };

  const resetCityForm = () => {
    setEditingCityId(null);
    setCityName('');
    setPrimaryStaffId('');
    setBackupStaffId('');
    setCityNote('');
    setCitySortOrder(cities.length + 1);
  };

  const handleSaveStaff = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;

    const normalizedWa = normalizeWaInput(staffWhatsapp);
    if (staffName.trim().length < 2 || normalizedWa.length < 10) {
      onNotify('error', 'Masukkan nama staff (min. 2 huruf) dan nomor WhatsApp aktif.');
      return;
    }

    setSavingStaff(true);
    const payload = {
      name: staffName.trim(),
      role: staffRole.trim() || 'Konsultan Lapangan',
      whatsapp_number: normalizedWa,
      is_founder: staffFounder,
      is_active: true,
    };

    const { error } = editingStaffId
      ? await supabase.from('consultation_staff').update(payload).eq('id', editingStaffId)
      : await supabase.from('consultation_staff').insert(payload);

    setSavingStaff(false);

    if (error) {
      onNotify('error', error.message || 'Gagal menyimpan data staff PIC.');
      return;
    }

    onNotify(
      'success',
      editingStaffId
        ? `Data PIC ${payload.name} berhasil diperbarui.`
        : `PIC baru ${payload.name} berhasil ditambahkan.`
    );
    resetStaffForm();
    await onRefresh();
  };

  const handleToggleStaffActive = async (staff: ConsultationStaff) => {
    if (!supabase) return;
    setBusyId(staff.id);
    const { error } = await supabase
      .from('consultation_staff')
      .update({ is_active: !staff.is_active })
      .eq('id', staff.id);
    setBusyId(null);
    if (error) {
      onNotify('error', error.message);
      return;
    }
    await onRefresh();
  };

  const handleDeleteStaff = async (staff: ConsultationStaff) => {
    if (!supabase) return;
    if (!window.confirm(`Hapus staff PIC "${staff.name}"? Penugasan kota yang terkait akan dikosongkan.`)) {
      return;
    }
    setBusyId(staff.id);
    const { error } = await supabase.from('consultation_staff').delete().eq('id', staff.id);
    setBusyId(null);
    if (error) {
      onNotify('error', error.message);
      return;
    }
    onNotify('success', `PIC ${staff.name} dihapus.`);
    if (editingStaffId === staff.id) resetStaffForm();
    await onRefresh();
  };

  const handleSaveCity = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;

    if (cityName.trim().length < 2) {
      onNotify('error', 'Masukkan nama kota yang valid.');
      return;
    }
    if (primaryStaffId && backupStaffId && primaryStaffId === backupStaffId) {
      onNotify('error', 'PIC Cadangan harus berbeda dari PIC Utama.');
      return;
    }

    setSavingCity(true);
    const payload = {
      name: cityName.trim(),
      primary_staff_id: primaryStaffId || null,
      backup_staff_id: backupStaffId || null,
      default_meeting_note: cityNote.trim() || null,
      sort_order: Number(citySortOrder) || 0,
      is_active: true,
    };

    const { error } = editingCityId
      ? await supabase.from('consultation_cities').update(payload).eq('id', editingCityId)
      : await supabase.from('consultation_cities').insert(payload);

    setSavingCity(false);

    if (error) {
      onNotify('error', error.message || 'Gagal menyimpan kota layanan.');
      return;
    }

    onNotify(
      'success',
      editingCityId
        ? `Kota ${payload.name} dan penugasan PIC berhasil diperbarui.`
        : `Kota ${payload.name} berhasil ditambahkan dan aktif di halaman publik.`
    );
    resetCityForm();
    await Promise.all([onRefresh(), refreshCms()]);
  };

  const handleToggleCityActive = async (city: ConsultationCityConfig) => {
    if (!supabase) return;
    setBusyId(city.id);
    const { error } = await supabase
      .from('consultation_cities')
      .update({ is_active: !city.is_active })
      .eq('id', city.id);
    setBusyId(null);
    if (error) {
      onNotify('error', error.message);
      return;
    }
    await Promise.all([onRefresh(), refreshCms()]);
  };

  const handleDeleteCity = async (city: ConsultationCityConfig) => {
    if (!supabase) return;
    if (
      !window.confirm(
        `Hapus kota "${city.name}"? Jika kota masih memiliki slot jadwal aktif, nonaktifkan saja daripada menghapus.`
      )
    ) {
      return;
    }
    setBusyId(city.id);
    const { error } = await supabase.from('consultation_cities').delete().eq('id', city.id);
    setBusyId(null);
    if (error) {
      onNotify(
        'error',
        'Kota tidak dapat dihapus karena masih dipakai oleh slot jadwal. Gunakan tombol Nonaktifkan saja.'
      );
      return;
    }
    onNotify('success', `Kota ${city.name} dihapus.`);
    if (editingCityId === city.id) resetCityForm();
    await Promise.all([onRefresh(), refreshCms()]);
  };

  return (
    <div className="space-y-8 p-5 sm:p-6">
      {/* ===================== 1. MASTER STAFF / PIC ===================== */}
      <section>
        <div className="flex items-center justify-between gap-4 border-b border-border-subtle pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle bg-surface-muted text-text-primary">
              <Users size={15} strokeWidth={1.5} />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-text-primary">Master Staff / PIC Kota</h2>
              <p className="text-xs text-text-secondary">
                Satu PIC boleh memegang lebih dari satu kota berdekatan; sistem otomatis mencegah bentrok jam.
              </p>
            </div>
          </div>
          <span className="font-mono text-xs tabular-nums text-brand-accent">
            {staffList.length} Staff
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Form Tambah / Edit Staff */}
          <form
            onSubmit={handleSaveStaff}
            className="rounded-xl border border-border-subtle bg-surface-muted/50 p-4 sm:p-5 lg:col-span-5"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-text-primary">
                {editingStaffId ? 'Edit Data PIC' : 'Tambah Staff / PIC Baru'}
              </h3>
              {editingStaffId && (
                <button
                  type="button"
                  onClick={resetStaffForm}
                  className="inline-flex items-center gap-1 text-[11px] text-text-secondary hover:text-text-primary"
                >
                  <X size={12} strokeWidth={1.5} />
                  Batal
                </button>
              )}
            </div>

            <div className="mt-4 space-y-3.5">
              <div>
                <label htmlFor="pic-name" className="block text-xs font-medium text-text-primary">
                  Nama Lengkap <span className="text-red-600">*</span>
                </label>
                <input
                  id="pic-name"
                  type="text"
                  required
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  placeholder="Contoh: Reza Pratama"
                  className="mt-1 h-9 w-full rounded-lg border border-border-subtle bg-surface-base px-3 text-xs text-text-primary focus:border-brand-primary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="pic-role" className="block text-xs font-medium text-text-primary">
                    Peran / Jabatan
                  </label>
                  <input
                    id="pic-role"
                    type="text"
                    value={staffRole}
                    onChange={(e) => setStaffRole(e.target.value)}
                    placeholder="Konsultan Lapangan"
                    className="mt-1 h-9 w-full rounded-lg border border-border-subtle bg-surface-base px-3 text-xs text-text-primary focus:border-brand-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="pic-wa" className="block text-xs font-medium text-text-primary">
                    Nomor WhatsApp <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="pic-wa"
                    type="tel"
                    required
                    value={staffWhatsapp}
                    onChange={(e) => setStaffWhatsapp(e.target.value)}
                    placeholder="081234567890"
                    className="mt-1 h-9 w-full rounded-lg border border-border-subtle bg-surface-base px-3 font-mono text-xs tabular-nums text-text-primary focus:border-brand-primary focus:outline-none"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-text-secondary">
                <input
                  type="checkbox"
                  checked={staffFounder}
                  onChange={(e) => setStaffFounder(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-border-subtle accent-brand-primary"
                />
                <span>Tandai sebagai Founder / Backup Eskalasi Utama</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={savingStaff}
              className="mt-4 flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-brand-primary text-xs font-medium text-text-on-dark transition-colors hover:bg-brand-primary-hover disabled:opacity-50"
            >
              {savingStaff ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <>
                  <UserPlus size={14} strokeWidth={1.5} />
                  <span>{editingStaffId ? 'Simpan Perubahan PIC' : 'Tambah Staff PIC'}</span>
                </>
              )}
            </button>
          </form>

          {/* Daftar Staff */}
          <div className="lg:col-span-7">
            <div className="divide-y divide-border-subtle overflow-hidden rounded-xl border border-border-subtle">
              {staffList.length === 0 ? (
                <div className="p-8 text-center text-xs text-text-secondary">
                  Belum ada staff PIC terdaftar.
                </div>
              ) : (
                staffList.map((staff) => {
                  const ownedCities = cities
                    .filter((c) => c.primary_staff_id === staff.id)
                    .map((c) => c.name);
                  const backupCities = cities
                    .filter((c) => c.backup_staff_id === staff.id)
                    .map((c) => c.name);
                  const busy = busyId === staff.id;

                  return (
                    <div
                      key={staff.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-xs transition-colors hover:bg-surface-muted/40"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold text-text-primary">{staff.name}</p>
                          <span className="text-[11px] text-text-secondary">· {staff.role}</span>
                          {staff.is_founder && (
                            <span className="inline-flex items-center gap-1 rounded border border-border-subtle bg-surface-muted px-1.5 py-0.5 font-mono text-[10px] text-text-primary">
                              <Shield size={10} strokeWidth={1.5} />
                              Founder
                            </span>
                          )}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-text-secondary">
                          <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                            <Phone size={11} strokeWidth={1.5} className="text-brand-accent" />
                            {staff.whatsapp_number}
                          </span>
                          {ownedCities.length > 0 && (
                            <span>
                              Utama: <strong className="font-medium text-text-primary">{ownedCities.join(', ')}</strong>
                            </span>
                          )}
                          {backupCities.length > 0 && (
                            <span>Cadangan: {backupCities.join(', ')}</span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleToggleStaffActive(staff)}
                          className={`h-7 rounded-full border px-2.5 text-[11px] font-medium transition-colors ${
                            staff.is_active
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                              : 'border-border-subtle bg-surface-muted text-text-secondary'
                          }`}
                        >
                          {staff.is_active ? 'Aktif' : 'Nonaktif'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingStaffId(staff.id);
                            setStaffName(staff.name);
                            setStaffRole(staff.role);
                            setStaffWhatsapp(staff.whatsapp_number);
                            setStaffFounder(staff.is_founder);
                          }}
                          aria-label={`Edit ${staff.name}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border-subtle text-text-secondary hover:border-brand-primary hover:text-text-primary"
                        >
                          <Edit3 size={12} strokeWidth={1.5} />
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleDeleteStaff(staff)}
                          aria-label={`Hapus ${staff.name}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border-subtle text-text-secondary hover:border-red-200 hover:text-red-700"
                        >
                          <Trash2 size={12} strokeWidth={1.5} />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ===================== 2. MASTER KOTA & ROUTING PIC ===================== */}
      <section className="border-t border-border-subtle pt-8">
        <div className="flex items-center justify-between gap-4 border-b border-border-subtle pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle bg-surface-muted text-text-primary">
              <MapPin size={15} strokeWidth={1.5} />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-text-primary">
                Master Kota Layanan &amp; Routing PIC
              </h2>
              <p className="text-xs text-text-secondary">
                Kota aktif di sini otomatis muncul di Landing Page &amp; halaman /konsultasi.
              </p>
            </div>
          </div>
          <span className="font-mono text-xs tabular-nums text-brand-accent">
            {cities.filter((c) => c.is_active).length} / {cities.length} Aktif
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Form Tambah / Edit Kota */}
          <form
            onSubmit={handleSaveCity}
            className="rounded-xl border border-border-subtle bg-surface-muted/50 p-4 sm:p-5 lg:col-span-5"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-text-primary">
                {editingCityId ? 'Edit Kota & PIC' : 'Tambah Kota Layanan Baru'}
              </h3>
              {editingCityId && (
                <button
                  type="button"
                  onClick={resetCityForm}
                  className="inline-flex items-center gap-1 text-[11px] text-text-secondary hover:text-text-primary"
                >
                  <X size={12} strokeWidth={1.5} />
                  Batal
                </button>
              )}
            </div>

            <div className="mt-4 space-y-3.5">
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label htmlFor="city-name" className="block text-xs font-medium text-text-primary">
                    Nama Kota <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="city-name"
                    type="text"
                    required
                    value={cityName}
                    onChange={(e) => setCityName(e.target.value)}
                    placeholder="Contoh: Bogor / Tasikmalaya"
                    className="mt-1 h-9 w-full rounded-lg border border-border-subtle bg-surface-base px-3 text-xs text-text-primary focus:border-brand-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="city-order" className="block text-xs font-medium text-text-primary">
                    Urutan
                  </label>
                  <input
                    id="city-order"
                    type="number"
                    min={0}
                    value={citySortOrder}
                    onChange={(e) => setCitySortOrder(Number(e.target.value))}
                    className="mt-1 h-9 w-full rounded-lg border border-border-subtle bg-surface-base px-3 font-mono text-xs tabular-nums text-text-primary focus:border-brand-primary focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="city-primary-pic" className="block text-xs font-medium text-text-primary">
                  PIC Utama (Penerima WA Pertama)
                </label>
                <select
                  id="city-primary-pic"
                  value={primaryStaffId}
                  onChange={(e) => setPrimaryStaffId(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-border-subtle bg-surface-base px-3 text-xs text-text-primary focus:border-brand-primary focus:outline-none"
                >
                  <option value="">-- Fallback ke Founder --</option>
                  {activeStaff.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.whatsapp_number})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="city-backup-pic" className="block text-xs font-medium text-text-primary">
                  PIC Cadangan <span className="font-normal text-brand-accent">(Estafet jika Utama menolak)</span>
                </label>
                <select
                  id="city-backup-pic"
                  value={backupStaffId}
                  onChange={(e) => setBackupStaffId(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-border-subtle bg-surface-base px-3 text-xs text-text-primary focus:border-brand-primary focus:outline-none"
                >
                  <option value="">-- Tidak ada PIC Cadangan --</option>
                  {activeStaff
                    .filter((s) => s.id !== primaryStaffId)
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.whatsapp_number})
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label htmlFor="city-note" className="block text-xs font-medium text-text-primary">
                  Catatan Area Default
                </label>
                <input
                  id="city-note"
                  type="text"
                  value={cityNote}
                  onChange={(e) => setCityNote(e.target.value)}
                  placeholder="Contoh: Area pusat kota / Dago / Cikole"
                  className="mt-1 h-9 w-full rounded-lg border border-border-subtle bg-surface-base px-3 text-xs text-text-primary focus:border-brand-primary focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingCity}
              className="mt-4 flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-brand-primary text-xs font-medium text-text-on-dark transition-colors hover:bg-brand-primary-hover disabled:opacity-50"
            >
              {savingCity ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <>
                  <Plus size={14} strokeWidth={1.75} />
                  <span>{editingCityId ? 'Simpan Perubahan Kota' : 'Tambah Kota Layanan'}</span>
                </>
              )}
            </button>
          </form>

          {/* Daftar Kota */}
          <div className="lg:col-span-7">
            <div className="divide-y divide-border-subtle overflow-hidden rounded-xl border border-border-subtle">
              {cities.map((city) => {
                const primary = city.primary_staff_id ? staffMap.get(city.primary_staff_id) : null;
                const backup = city.backup_staff_id ? staffMap.get(city.backup_staff_id) : null;
                const busy = busyId === city.id;

                return (
                  <div
                    key={city.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-xs transition-colors hover:bg-surface-muted/40"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[11px] tabular-nums text-brand-accent">
                          #{city.sort_order}
                        </span>
                        <p className="font-semibold text-text-primary">{city.name}</p>
                        {city.default_meeting_note && (
                          <span className="truncate text-[11px] text-text-secondary">
                            · {city.default_meeting_note}
                          </span>
                        )}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-text-secondary">
                        <span>
                          PIC Utama:{' '}
                          <strong className="font-medium text-text-primary">
                            {primary ? primary.name : 'Fallback Founder'}
                          </strong>
                        </span>
                        <span>
                          Cadangan:{' '}
                          <span className="text-text-primary">
                            {backup ? backup.name : 'Belum diset'}
                          </span>
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleToggleCityActive(city)}
                        className={`h-7 rounded-full border px-2.5 text-[11px] font-medium transition-colors ${
                          city.is_active
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                            : 'border-border-subtle bg-surface-muted text-text-secondary'
                        }`}
                      >
                        {city.is_active ? 'Aktif' : 'Nonaktif'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCityId(city.id);
                          setCityName(city.name);
                          setPrimaryStaffId(city.primary_staff_id || '');
                          setBackupStaffId(city.backup_staff_id || '');
                          setCityNote(city.default_meeting_note || '');
                          setCitySortOrder(city.sort_order);
                        }}
                        aria-label={`Edit kota ${city.name}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border-subtle text-text-secondary hover:border-brand-primary hover:text-text-primary"
                      >
                        <Edit3 size={12} strokeWidth={1.5} />
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleDeleteCity(city)}
                        aria-label={`Hapus kota ${city.name}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border-subtle text-text-secondary hover:border-red-200 hover:text-red-700"
                      >
                        <Trash2 size={12} strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
