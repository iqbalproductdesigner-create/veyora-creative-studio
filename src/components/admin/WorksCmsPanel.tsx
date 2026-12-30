import { useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Image as ImageIcon,
  Loader2,
  Pencil,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import type { WorkApproachStep, WorkDesignDecision, WorkItem } from '../../data/works';
import { ImageUploadField } from './ImageUploadField';
import { TagChipInput } from './TagChipInput';

interface WorksCmsPanelProps {
  onNotify: (type: 'success' | 'error', text: string) => void;
}

const YEAR_OPTIONS = ['2027', '2026', '2025', '2024', '2023', '2022'] as const;

function slugifyTitle(title: string): string {
  return title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]+/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function createEmptyWork(nextIndex: number): WorkItem {
  const padded = String(nextIndex).padStart(2, '0');
  const id = `proyek-baru-${Date.now().toString().slice(-4)}`;
  return {
    id,
    index: padded,
    title: '',
    category: 'Website Bisnis',
    role: 'UI/UX & Web Development',
    year: String(new Date().getFullYear()),
    summary: '',
    problem: '',
    solution: '',
    highlights: ['Responsif Desktop & Mobile', 'Struktur Informasi Rapi'],
    liveUrl: '',
    previewImage: '',
    previewType: 'screenshot',
    relatedServices: ['website-produk-digital'],
    caseStudy: {
      overview: '',
      industry: 'Digital & Bisnis',
      deliverables: ['UI/UX Design', 'Frontend Development'],
      approachIntro: 'Pendekatan kerja terstruktur mulai dari pemetaan masalah hingga implementasi.',
      approachSteps: [
        {
          title: 'Discovery & Pemetaan Masalah',
          detail: 'Menyelaraskan tujuan bisnis dan kebutuhan pengguna.',
        },
        {
          title: 'Desain & Implementasi',
          detail: 'Menyusun antarmuka bersih dan membangun versi produksi.',
        },
      ],
      impact: '',
      keyLearning: '',
      designDecisions: [
        {
          id: `decision-${Date.now()}`,
          tag: 'UX & Hierarki',
          title: '',
          rationale: '',
          outcome: '',
        },
      ],
    },
  };
}

export function WorksCmsPanel({ onNotify }: WorksCmsPanelProps) {
  const { works, services, saveCmsSection } = useCms();
  const [editingWork, setEditingWork] = useState<WorkItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);

  const persistWorks = async (nextWorks: WorkItem[], message: string) => {
    setSaving(true);
    const reindexed = nextWorks.map((item, idx) => ({
      ...item,
      index: String(idx + 1).padStart(2, '0'),
    }));
    const { error } = await saveCmsSection('works', reindexed);
    setSaving(false);
    if (error) {
      onNotify('error', error);
      return false;
    }
    onNotify('success', message);
    return true;
  };

  const handleSaveEdit = async () => {
    if (!editingWork) return;
    const cleanTitle = editingWork.title.trim();
    const cleanId = slugifyTitle(editingWork.id || cleanTitle);

    if (!cleanTitle || !cleanId) {
      onNotify('error', 'Judul proyek wajib diisi.');
      return;
    }

    const sanitized: WorkItem = {
      ...editingWork,
      id: cleanId,
      title: cleanTitle,
      liveUrl: editingWork.liveUrl?.trim() || undefined,
      previewImage: editingWork.previewImage?.trim() || undefined,
      previewType: editingWork.previewImage?.trim() ? 'screenshot' : editingWork.previewType,
      highlights: editingWork.highlights.filter((h) => h.trim().length > 0),
      caseStudy: {
        ...editingWork.caseStudy,
        overview: editingWork.caseStudy.overview.trim() || editingWork.summary.trim(),
        deliverables: editingWork.caseStudy.deliverables.filter((d) => d.trim().length > 0),
        approachIntro: editingWork.caseStudy.approachIntro.trim(),
        approachSteps: editingWork.caseStudy.approachSteps
          .filter((s) => s.title.trim().length > 0 || s.detail.trim().length > 0)
          .map((s) => ({
            title: s.title.trim(),
            detail: s.detail.trim(),
          })),
        designDecisions: editingWork.caseStudy.designDecisions
          .filter((d) => d.title.trim().length > 0 || d.rationale.trim().length > 0)
          .map((d) => ({
            ...d,
            image: d.image?.trim() || undefined,
          })),
      },
    };

    const nextWorks = isNew
      ? [...works, sanitized]
      : works.map((item) => (item.id === sanitized.id ? sanitized : item));

    const ok = await persistWorks(
      nextWorks,
      isNew
        ? `Karya "${sanitized.title}" berhasil ditambahkan.`
        : `Karya "${sanitized.title}" berhasil diperbarui.`
    );
    if (ok) {
      setEditingWork(null);
      setIsNew(false);
      setSlugTouched(false);
    }
  };

  const handleDelete = async (target: WorkItem) => {
    if (works.length <= 1) {
      onNotify('error', 'Minimal harus ada 1 karya tersisa.');
      return;
    }
    if (!window.confirm(`Hapus karya "${target.title}" dari daftar portofolio?`)) {
      return;
    }
    const nextWorks = works.filter((w) => w.id !== target.id);
    await persistWorks(nextWorks, `Karya "${target.title}" dihapus.`);
  };

  const toggleRelatedService = (slug: string) => {
    if (!editingWork) return;
    const exists = editingWork.relatedServices.includes(slug);
    const next = exists
      ? editingWork.relatedServices.filter((s) => s !== slug)
      : [...editingWork.relatedServices, slug];
    setEditingWork({ ...editingWork, relatedServices: next });
  };

  const updateApproachStep = (idx: number, patch: Partial<WorkApproachStep>) => {
    if (!editingWork) return;
    const nextSteps = editingWork.caseStudy.approachSteps.map((s, i) =>
      i === idx ? { ...s, ...patch } : s
    );
    setEditingWork({
      ...editingWork,
      caseStudy: { ...editingWork.caseStudy, approachSteps: nextSteps },
    });
  };

  const addApproachStep = () => {
    if (!editingWork) return;
    setEditingWork({
      ...editingWork,
      caseStudy: {
        ...editingWork.caseStudy,
        approachSteps: [...editingWork.caseStudy.approachSteps, { title: '', detail: '' }],
      },
    });
  };

  const removeApproachStep = (idx: number) => {
    if (!editingWork) return;
    setEditingWork({
      ...editingWork,
      caseStudy: {
        ...editingWork.caseStudy,
        approachSteps: editingWork.caseStudy.approachSteps.filter((_, i) => i !== idx),
      },
    });
  };

  const updateDecision = (idx: number, patch: Partial<WorkDesignDecision>) => {
    if (!editingWork) return;
    const nextDecisions = editingWork.caseStudy.designDecisions.map((d, i) =>
      i === idx ? { ...d, ...patch } : d
    );
    setEditingWork({
      ...editingWork,
      caseStudy: { ...editingWork.caseStudy, designDecisions: nextDecisions },
    });
  };

  const addDecision = () => {
    if (!editingWork) return;
    const next: WorkDesignDecision = {
      id: `decision-${Date.now()}`,
      tag: 'UX & UI',
      title: '',
      rationale: '',
      outcome: '',
    };
    setEditingWork({
      ...editingWork,
      caseStudy: {
        ...editingWork.caseStudy,
        designDecisions: [...editingWork.caseStudy.designDecisions, next],
      },
    });
  };

  const removeDecision = (idx: number) => {
    if (!editingWork) return;
    setEditingWork({
      ...editingWork,
      caseStudy: {
        ...editingWork.caseStudy,
        designDecisions: editingWork.caseStudy.designDecisions.filter((_, i) => i !== idx),
      },
    });
  };

  if (editingWork) {
    return (
      <div className="divide-y divide-border-subtle">
        {/* HCIS-Style Form Header with Back Link */}
        <div className="p-5 sm:p-6">
          <button
            type="button"
            onClick={() => {
              setEditingWork(null);
              setIsNew(false);
              setSlugTouched(false);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary transition-colors hover:text-text-primary"
          >
            <ArrowLeft size={14} strokeWidth={1.5} />
            <span>Kembali ke Daftar Karya</span>
          </button>

          <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold tracking-[-0.02em] text-text-primary">
                {isNew ? 'Tambah Karya & Studi Kasus' : `Edit Karya — ${editingWork.title}`}
              </h2>
              <p className="mt-0.5 text-xs text-text-secondary">
                Lengkapi informasi proyek, unggah thumbnail, dan dokumentasikan keputusan desain.
              </p>
            </div>
          </div>

          {/* Auto-generated Metadata Strip (HCIS Request Information style) */}
          <dl className="mt-5 grid grid-cols-2 gap-4 rounded-xl border border-border-subtle bg-surface-muted/50 p-4 text-xs sm:grid-cols-3">
            <div>
              <dt className="text-[11px] text-text-secondary">Urutan Tampil</dt>
              <dd className="mt-0.5 font-mono font-semibold tabular-nums text-text-primary">
                #{editingWork.index}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-text-secondary">URL Studi Kasus</dt>
              <dd className="mt-0.5 truncate font-mono font-medium text-text-primary">
                /karya/{editingWork.id || '...'}
              </dd>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <dt className="text-[11px] text-text-secondary">Status Thumbnail</dt>
              <dd className="mt-0.5 font-medium text-text-primary">
                {editingWork.previewImage ? 'Gambar Terpasang' : 'Belum diunggah'}
              </dd>
            </div>
          </dl>
        </div>

        {/* Section 1: Informasi Proyek */}
        <section className="p-5 sm:p-6">
          <h3 className="text-sm font-semibold text-text-primary">Informasi Proyek</h3>
          <p className="mt-0.5 text-xs text-text-secondary">
            Identitas utama proyek yang tampil pada kartu karya dan header studi kasus.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="work-title" className="block text-xs font-medium text-text-primary">
                Judul Proyek <span className="text-red-600">*</span>
              </label>
              <input
                id="work-title"
                type="text"
                required
                value={editingWork.title}
                onChange={(e) => {
                  const nextTitle = e.target.value;
                  setEditingWork({
                    ...editingWork,
                    title: nextTitle,
                    id: isNew && !slugTouched ? slugifyTitle(nextTitle) : editingWork.id,
                  });
                }}
                placeholder="Contoh: Bismika Interior"
                className="mt-1.5 h-10 w-full rounded-lg border border-border-subtle bg-surface-base px-3 text-xs text-text-primary focus:border-brand-primary focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="work-slug" className="block text-xs font-medium text-text-primary">
                Slug URL <span className="font-normal text-brand-accent">(Otomatis dari judul)</span>
              </label>
              <input
                id="work-slug"
                type="text"
                value={editingWork.id}
                disabled={!isNew}
                onChange={(e) => {
                  setSlugTouched(true);
                  setEditingWork({ ...editingWork, id: e.target.value });
                }}
                placeholder="bismika-interior"
                className="mt-1.5 h-10 w-full rounded-lg border border-border-subtle bg-surface-base px-3 font-mono text-xs text-text-primary disabled:bg-surface-muted disabled:text-text-secondary focus:border-brand-primary focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="work-category" className="block text-xs font-medium text-text-primary">
                Kategori Proyek
              </label>
              <input
                id="work-category"
                type="text"
                value={editingWork.category}
                onChange={(e) => setEditingWork({ ...editingWork, category: e.target.value })}
                placeholder="Contoh: Website Bisnis · Desain Interior"
                className="mt-1.5 h-10 w-full rounded-lg border border-border-subtle bg-surface-base px-3 text-xs text-text-primary focus:border-brand-primary focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="work-industry" className="block text-xs font-medium text-text-primary">
                Industri Klien
              </label>
              <input
                id="work-industry"
                type="text"
                value={editingWork.caseStudy.industry}
                onChange={(e) =>
                  setEditingWork({
                    ...editingWork,
                    caseStudy: { ...editingWork.caseStudy, industry: e.target.value },
                  })
                }
                placeholder="Contoh: Arsitektur & Kontraktor Interior"
                className="mt-1.5 h-10 w-full rounded-lg border border-border-subtle bg-surface-base px-3 text-xs text-text-primary focus:border-brand-primary focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <label htmlFor="work-role" className="block text-xs font-medium text-text-primary">
                  Peran Tim
                </label>
                <input
                  id="work-role"
                  type="text"
                  value={editingWork.role}
                  onChange={(e) => setEditingWork({ ...editingWork, role: e.target.value })}
                  placeholder="UI/UX & Web Development"
                  className="mt-1.5 h-10 w-full rounded-lg border border-border-subtle bg-surface-base px-3 text-xs text-text-primary focus:border-brand-primary focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="work-year" className="block text-xs font-medium text-text-primary">
                  Tahun
                </label>
                <select
                  id="work-year"
                  value={editingWork.year}
                  onChange={(e) => setEditingWork({ ...editingWork, year: e.target.value })}
                  className="mt-1.5 h-10 w-full rounded-lg border border-border-subtle bg-surface-base px-2.5 font-mono text-xs tabular-nums text-text-primary focus:border-brand-primary focus:outline-none"
                >
                  {YEAR_OPTIONS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="work-live-url" className="block text-xs font-medium text-text-primary">
                Link Live Demo <span className="font-normal text-brand-accent">(Opsional)</span>
              </label>
              <input
                id="work-live-url"
                type="url"
                value={editingWork.liveUrl ?? ''}
                onChange={(e) => setEditingWork({ ...editingWork, liveUrl: e.target.value })}
                placeholder="https://nama-website.com"
                className="mt-1.5 h-10 w-full rounded-lg border border-border-subtle bg-surface-base px-3 text-xs text-text-primary focus:border-brand-primary focus:outline-none"
              />
            </div>

            {/* Related Services Toggle Pills */}
            <div className="md:col-span-2">
              <p className="text-xs font-medium text-text-primary">Layanan Terkait</p>
              <p className="mt-0.5 text-[11px] text-text-secondary">
                Pilih layanan yang akan muncul pada tombol CTA di bagian bawah halaman studi kasus.
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {services.map((svc) => {
                  const selected = editingWork.relatedServices.includes(svc.slug);
                  return (
                    <button
                      key={svc.slug}
                      type="button"
                      onClick={() => toggleRelatedService(svc.slug)}
                      className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${
                        selected
                          ? 'border-brand-primary bg-brand-primary text-text-on-dark'
                          : 'border-border-subtle bg-surface-base text-text-secondary hover:border-brand-accent hover:text-text-primary'
                      }`}
                    >
                      {selected && <Check size={12} strokeWidth={2} />}
                      <span>{svc.shortName}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Media & Thumbnail (Real Drag & Drop File Upload to Supabase Storage) */}
        <section className="p-5 sm:p-6">
          <h3 className="text-sm font-semibold text-text-primary">Media &amp; Thumbnail</h3>
          <p className="mt-0.5 text-xs text-text-secondary">
            Unggah tangkapan layar utama proyek langsung dari perangkat Anda (tersimpan otomatis di
            cloud).
          </p>

          <div className="mt-4">
            <ImageUploadField
              label="Thumbnail Utama Proyek"
              helperText="Rekomendasi rasio landscape 16:10 (contoh: 1600×1000 px) agar tajam di kartu & detail studi kasus."
              value={editingWork.previewImage ?? ''}
              folder="works"
              onChange={(url) =>
                setEditingWork({
                  ...editingWork,
                  previewImage: url,
                  previewType: url ? 'screenshot' : 'coded-cms',
                })
              }
            />
          </div>
        </section>

        {/* Section 3: Narasi Studi Kasus & Fitur */}
        <section className="p-5 sm:p-6">
          <h3 className="text-sm font-semibold text-text-primary">Narasi Studi Kasus</h3>
          <p className="mt-0.5 text-xs text-text-secondary">
            Ceritakan konteks masalah, solusi, hasil bisnis, dan fitur utama yang dibangun.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-text-primary">
                Ringkasan Kartu Homepage (2–3 baris)
              </label>
              <textarea
                rows={2}
                value={editingWork.summary}
                onChange={(e) => setEditingWork({ ...editingWork, summary: e.target.value })}
                placeholder="Ringkasan singkat mengenai proyek dan nilai utama yang dihasilkan..."
                className="mt-1.5 w-full rounded-lg border border-border-subtle bg-surface-base p-3 text-xs leading-[1.55] text-text-primary focus:border-brand-primary focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-text-primary">
                Gambaran Umum Studi Kasus (Overview)
              </label>
              <textarea
                rows={2}
                value={editingWork.caseStudy.overview}
                onChange={(e) =>
                  setEditingWork({
                    ...editingWork,
                    caseStudy: { ...editingWork.caseStudy, overview: e.target.value },
                  })
                }
                placeholder="Penjelasan konteks bisnis klien yang tampil di bagian atas halaman studi kasus..."
                className="mt-1.5 w-full rounded-lg border border-border-subtle bg-surface-base p-3 text-xs leading-[1.55] text-text-primary focus:border-brand-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-text-primary">Masalah Bisnis</label>
              <textarea
                rows={3}
                value={editingWork.problem}
                onChange={(e) => setEditingWork({ ...editingWork, problem: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-border-subtle bg-surface-base p-3 text-xs leading-[1.55] text-text-primary focus:border-brand-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-text-primary">Solusi Desain &amp; Sistem</label>
              <textarea
                rows={3}
                value={editingWork.solution}
                onChange={(e) => setEditingWork({ ...editingWork, solution: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-border-subtle bg-surface-base p-3 text-xs leading-[1.55] text-text-primary focus:border-brand-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-text-primary">Dampak (Impact)</label>
              <textarea
                rows={2}
                value={editingWork.caseStudy.impact}
                onChange={(e) =>
                  setEditingWork({
                    ...editingWork,
                    caseStudy: { ...editingWork.caseStudy, impact: e.target.value },
                  })
                }
                className="mt-1.5 w-full rounded-lg border border-border-subtle bg-surface-base p-3 text-xs leading-[1.55] text-text-primary focus:border-brand-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-text-primary">Pelajaran Utama</label>
              <textarea
                rows={2}
                value={editingWork.caseStudy.keyLearning}
                onChange={(e) =>
                  setEditingWork({
                    ...editingWork,
                    caseStudy: { ...editingWork.caseStudy, keyLearning: e.target.value },
                  })
                }
                className="mt-1.5 w-full rounded-lg border border-border-subtle bg-surface-base p-3 text-xs leading-[1.55] text-text-primary focus:border-brand-primary focus:outline-none"
              />
            </div>

            <div>
              <TagChipInput
                label="Fitur Utama (Highlights)"
                helperText="Tampil di kartu karya dan daftar solusi."
                values={editingWork.highlights}
                placeholder="Contoh: Hotspot Material Interaktif"
                onChange={(next) => setEditingWork({ ...editingWork, highlights: next })}
              />
            </div>

            <div>
              <TagChipInput
                label="Deliverables"
                helperText="Tag hasil pekerjaan di header studi kasus."
                values={editingWork.caseStudy.deliverables}
                placeholder="Contoh: UI/UX Design, Frontend Development"
                onChange={(next) =>
                  setEditingWork({
                    ...editingWork,
                    caseStudy: { ...editingWork.caseStudy, deliverables: next },
                  })
                }
              />
            </div>
          </div>
        </section>

        {/* Section 4: Pendekatan Kerja (Masalah & Pendekatan) */}
        <section className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-text-primary">
                Pendekatan Kerja ({editingWork.caseStudy.approachSteps.length} Tahap)
              </h3>
              <p className="mt-0.5 text-xs text-text-secondary">
                Tampil di section &ldquo;Masalah &amp; Pendekatan&rdquo; pada halaman detail studi
                kasus (pengantar di kiri dan daftar langkah bernomor 01, 02, dst. di kanan).
              </p>
            </div>
            <button
              type="button"
              onClick={addApproachStep}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border-subtle bg-surface-base px-3 text-xs font-medium text-text-primary transition-colors hover:border-brand-primary"
            >
              <Plus size={13} strokeWidth={1.75} />
              <span>Tambah Tahap</span>
            </button>
          </div>

          <div className="mt-4">
            <label className="block text-xs font-medium text-text-primary">
              Pengantar Pendekatan (Teks di bawah kotak Permasalahan Utama)
            </label>
            <textarea
              rows={2}
              value={editingWork.caseStudy.approachIntro}
              onChange={(e) =>
                setEditingWork({
                  ...editingWork,
                  caseStudy: { ...editingWork.caseStudy, approachIntro: e.target.value },
                })
              }
              placeholder="Contoh: Pendekatan kerja terstruktur mulai dari pemetaan masalah hingga implementasi."
              className="mt-1.5 w-full rounded-lg border border-border-subtle bg-surface-base p-3 text-xs leading-[1.55] text-text-primary focus:border-brand-primary focus:outline-none"
            />
          </div>

          <div className="mt-4 space-y-3">
            {editingWork.caseStudy.approachSteps.map((step, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-border-subtle bg-surface-muted/40 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-mono text-xs font-medium tabular-nums text-brand-accent">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-border-subtle bg-surface-base text-[11px] text-text-primary">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span>Tahap Pendekatan</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => removeApproachStep(idx)}
                    className="inline-flex items-center gap-1 text-xs text-text-secondary transition-colors hover:text-red-700"
                  >
                    <Trash2 size={12} strokeWidth={1.5} />
                    <span>Hapus</span>
                  </button>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-text-secondary">
                      Judul Tahap
                    </label>
                    <input
                      type="text"
                      value={step.title}
                      onChange={(e) => updateApproachStep(idx, { title: e.target.value })}
                      placeholder="Contoh: Discovery & Pemetaan Masalah"
                      className="mt-1 h-9 w-full rounded-lg border border-border-subtle bg-surface-base px-3 text-xs text-text-primary focus:border-brand-primary focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-text-secondary">
                      Penjelasan Singkat
                    </label>
                    <textarea
                      rows={2}
                      value={step.detail}
                      onChange={(e) => updateApproachStep(idx, { detail: e.target.value })}
                      placeholder="Contoh: Menyelaraskan tujuan bisnis dan kebutuhan pengguna."
                      className="mt-1 w-full rounded-lg border border-border-subtle bg-surface-base p-2.5 text-xs leading-[1.5] text-text-primary focus:border-brand-primary focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            ))}

            {editingWork.caseStudy.approachSteps.length === 0 && (
              <div className="rounded-xl border border-dashed border-border-subtle bg-surface-muted/30 p-5 text-center text-xs text-text-secondary">
                Belum ada tahap pendekatan. Klik{' '}
                <strong className="font-medium text-text-primary">Tambah Tahap</strong> untuk
                menambahkan langkah di kolom kanan studi kasus.
              </div>
            )}
          </div>
        </section>

        {/* Section 5: Keputusan Desain */}
        <section className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-text-primary">
                Keputusan Desain ({editingWork.caseStudy.designDecisions.length})
              </h3>
              <p className="mt-0.5 text-xs text-text-secondary">
                Dokumentasi alasan UX dan dampak dari setiap keputusan antarmuka.
              </p>
            </div>
            <button
              type="button"
              onClick={addDecision}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border-subtle bg-surface-base px-3 text-xs font-medium text-text-primary transition-colors hover:border-brand-primary"
            >
              <Plus size={13} strokeWidth={1.75} />
              <span>Tambah Keputusan</span>
            </button>
          </div>

          <div className="mt-4 space-y-4">
            {editingWork.caseStudy.designDecisions.map((dec, idx) => (
              <div
                key={dec.id}
                className="rounded-xl border border-border-subtle bg-surface-muted/40 p-4 sm:p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-medium tabular-nums text-brand-accent">
                    Keputusan 0{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeDecision(idx)}
                    className="inline-flex items-center gap-1 text-xs text-text-secondary transition-colors hover:text-red-700"
                  >
                    <Trash2 size={12} strokeWidth={1.5} />
                    <span>Hapus</span>
                  </button>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                  <div>
                    <label className="block text-[11px] font-medium text-text-secondary">Tag</label>
                    <input
                      type="text"
                      value={dec.tag}
                      onChange={(e) => updateDecision(idx, { tag: e.target.value })}
                      placeholder="Mis. Interaksi"
                      className="mt-1 h-9 w-full rounded-lg border border-border-subtle bg-surface-base px-3 text-xs text-text-primary focus:border-brand-primary focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-medium text-text-secondary">
                      Judul Keputusan
                    </label>
                    <input
                      type="text"
                      value={dec.title}
                      onChange={(e) => updateDecision(idx, { title: e.target.value })}
                      placeholder="Judul keputusan desain..."
                      className="mt-1 h-9 w-full rounded-lg border border-border-subtle bg-surface-base px-3 text-xs text-text-primary focus:border-brand-primary focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-medium text-text-secondary">
                      Alasan &amp; Konteks
                    </label>
                    <textarea
                      rows={2}
                      value={dec.rationale}
                      onChange={(e) => updateDecision(idx, { rationale: e.target.value })}
                      placeholder="Kenapa pendekatan ini dipilih?"
                      className="mt-1 w-full rounded-lg border border-border-subtle bg-surface-base p-2.5 text-xs leading-[1.5] text-text-primary focus:border-brand-primary focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-medium text-text-secondary">
                      Hasil yang Dicapai
                    </label>
                    <textarea
                      rows={2}
                      value={dec.outcome}
                      onChange={(e) => updateDecision(idx, { outcome: e.target.value })}
                      placeholder="Dampak nyata bagi pengguna atau bisnis..."
                      className="mt-1 w-full rounded-lg border border-border-subtle bg-surface-base p-2.5 text-xs leading-[1.5] text-text-primary focus:border-brand-primary focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <ImageUploadField
                      label="Gambar Pendukung Keputusan (Opsional)"
                      value={dec.image ?? ''}
                      folder="decisions"
                      compact
                      onChange={(url) => updateDecision(idx, { image: url || undefined })}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom Sticky Action Footer Bar (HCIS Cancel | Save style) */}
        <div className="flex items-center justify-between gap-4 bg-surface-muted/50 px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={() => {
              setEditingWork(null);
              setIsNew(false);
              setSlugTouched(false);
            }}
            className="inline-flex h-10 items-center rounded-lg px-3 text-xs font-medium text-text-secondary transition-colors hover:text-text-primary"
          >
            Batal
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSaveEdit()}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-primary px-5 text-xs font-medium text-text-on-dark transition-colors hover:bg-brand-primary-hover disabled:opacity-50"
          >
            {saving ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Save size={14} strokeWidth={1.5} />
            )}
            <span>Simpan Karya</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle px-5 py-4 sm:px-6">
        <p className="text-xs text-text-secondary">
          Total <strong className="font-mono tabular-nums text-text-primary">{works.length}</strong>{' '}
          studi kasus tampil di homepage dan halaman detail.
        </p>
        <button
          type="button"
          onClick={() => {
            setEditingWork(createEmptyWork(works.length + 1));
            setIsNew(true);
            setSlugTouched(false);
          }}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand-primary px-3.5 text-xs font-medium text-text-on-dark hover:bg-brand-primary-hover"
        >
          <Plus size={14} strokeWidth={1.75} />
          <span>Tambah Karya</span>
        </button>
      </div>

      <div data-lenis-prevent className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left">
          <thead>
            <tr className="border-b border-border-subtle bg-surface-muted/70 text-[11px] font-medium text-text-secondary">
              <th className="py-3 pr-3 pl-6">No</th>
              <th className="px-3 py-3">Proyek &amp; Thumbnail</th>
              <th className="px-3 py-3">Peran &amp; Tahun</th>
              <th className="px-3 py-3">Keputusan Desain</th>
              <th className="py-3 pr-6 pl-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle text-xs">
            {works.map((item) => (
              <tr key={item.id} className="transition-colors hover:bg-surface-muted/40">
                <td className="py-4 pr-3 pl-6 font-mono tabular-nums text-text-secondary">
                  {item.index}
                </td>
                <td className="px-3 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border-subtle bg-surface-muted">
                      {item.previewImage ? (
                        <img
                          src={item.previewImage}
                          alt={item.title}
                          className="h-full w-full object-cover object-top"
                        />
                      ) : (
                        <ImageIcon size={14} strokeWidth={1.5} className="text-brand-accent" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-text-primary">{item.title}</p>
                      <p className="mt-0.5 text-[11px] text-text-secondary">{item.category}</p>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-4">
                  <p className="text-text-primary">{item.role}</p>
                  <p className="mt-0.5 font-mono text-[11px] tabular-nums text-text-secondary">
                    {item.year}
                  </p>
                </td>
                <td className="px-3 py-4 font-mono tabular-nums text-text-secondary">
                  {item.caseStudy.designDecisions.length} keputusan
                </td>
                <td className="py-4 pr-6 pl-3 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <a
                      href={`/karya/${item.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Buka halaman studi kasus"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border-subtle text-text-secondary hover:border-brand-primary hover:text-text-primary"
                    >
                      <ArrowUpRight size={14} strokeWidth={1.5} />
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingWork(structuredClone(item));
                        setIsNew(false);
                        setSlugTouched(true);
                      }}
                      className="inline-flex h-8 items-center gap-1 rounded-md border border-border-subtle px-2.5 text-[11px] font-medium text-text-primary hover:border-brand-primary"
                    >
                      <Pencil size={12} strokeWidth={1.5} />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handleDelete(item)}
                      aria-label={`Hapus ${item.title}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border-subtle text-text-secondary hover:border-red-200 hover:text-red-700"
                    >
                      <Trash2 size={13} strokeWidth={1.5} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
