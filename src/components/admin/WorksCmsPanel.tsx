import { useState } from 'react';
import { ArrowUpRight, Loader2, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import type { WorkDesignDecision, WorkItem } from '../../data/works';

interface WorksCmsPanelProps {
  onNotify: (type: 'success' | 'error', text: string) => void;
}

function createEmptyWork(nextIndex: number): WorkItem {
  const padded = String(nextIndex).padStart(2, '0');
  const id = `proyek-baru-${Date.now().toString().slice(-4)}`;
  return {
    id,
    index: padded,
    title: 'Proyek Baru',
    category: 'Website Bisnis',
    role: 'UI/UX & Web Development',
    year: String(new Date().getFullYear()),
    summary: 'Ringkasan singkat mengenai proyek dan nilai utama yang dihasilkan.',
    problem: 'Hambatan bisnis atau pengalaman pengguna yang ingin diselesaikan.',
    solution: 'Solusi desain dan implementasi yang dibangun.',
    highlights: ['Responsif Desktop & Mobile', 'Struktur Informasi Rapi'],
    liveUrl: '',
    previewImage: '',
    previewType: 'screenshot',
    relatedServices: ['website-produk-digital'],
    caseStudy: {
      overview: 'Gambaran umum proyek dan konteks bisnis klien.',
      industry: 'Digital & Bisnis',
      deliverables: ['UI/UX Design', 'Frontend Development'],
      approachIntro: 'Pendekatan kerja terstruktur mulai dari pemetaan masalah hingga implementasi.',
      approachSteps: [
        { title: 'Discovery & Pemetaan Masalah', detail: 'Menyelaraskan tujuan bisnis dan kebutuhan pengguna.' },
        { title: 'Desain & Implementasi', detail: 'Menyusun antarmuka bersih dan membangun versi produksi.' },
      ],
      impact: 'Dampak nyata bagi bisnis dan kemudahan pengguna.',
      keyLearning: 'Pelajaran utama yang dibawa ke proyek berikutnya.',
      designDecisions: [
        {
          id: `decision-${Date.now()}`,
          tag: 'UX & Hierarki',
          title: 'Keputusan Desain Utama',
          rationale: 'Alasan pemilihan pendekatan desain ini.',
          outcome: 'Hasil yang dicapai bagi pengguna dan bisnis.',
        },
      ],
    },
  };
}

export function WorksCmsPanel({ onNotify }: WorksCmsPanelProps) {
  const { works, saveCmsSection } = useCms();
  const [editingWork, setEditingWork] = useState<WorkItem | null>(null);
  const [isNew, setIsNew] = useState(false);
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
    if (!editingWork.title.trim() || !editingWork.id.trim()) {
      onNotify('error', 'Judul dan slug/ID proyek wajib diisi.');
      return;
    }

    const sanitized: WorkItem = {
      ...editingWork,
      id: editingWork.id
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-'),
      liveUrl: editingWork.liveUrl?.trim() || undefined,
      previewImage: editingWork.previewImage?.trim() || undefined,
      highlights: editingWork.highlights.filter((h) => h.trim().length > 0),
    };

    const nextWorks = isNew
      ? [...works, sanitized]
      : works.map((item) => (item.id === sanitized.id ? sanitized : item));

    const ok = await persistWorks(
      nextWorks,
      isNew ? `Karya "${sanitized.title}" berhasil ditambahkan.` : `Karya "${sanitized.title}" berhasil diperbarui.`
    );
    if (ok) {
      setEditingWork(null);
      setIsNew(false);
    }
  };

  const handleDelete = async (target: WorkItem) => {
    if (works.length <= 1) {
      onNotify('error', 'Minimal harus ada 1 karya tersisa.');
      return;
    }
    const nextWorks = works.filter((w) => w.id !== target.id);
    await persistWorks(nextWorks, `Karya "${target.title}" dihapus.`);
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
      title: 'Keputusan Desain Baru',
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
      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle pb-4">
          <div>
            <h2 className="text-base font-semibold text-text-primary">
              {isNew ? 'Tambah Karya & Studi Kasus Baru' : `Edit Karya: ${editingWork.title}`}
            </h2>
            <p className="text-xs text-text-secondary">
              Perubahan akan langsung tampil di homepage (`#karya`) dan halaman `/karya/{editingWork.id}`.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setEditingWork(null);
                setIsNew(false);
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-subtle px-3 text-xs font-medium text-text-secondary hover:text-text-primary"
            >
              <X size={14} strokeWidth={1.5} />
              <span>Batal</span>
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSaveEdit()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand-primary px-4 text-xs font-medium text-text-on-dark hover:bg-brand-primary-hover disabled:opacity-50"
            >
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} strokeWidth={1.5} />}
              <span>Simpan Karya</span>
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-text-primary">Judul Proyek</label>
            <input
              type="text"
              value={editingWork.title}
              onChange={(e) => setEditingWork({ ...editingWork, title: e.target.value })}
              className="mt-1.5 h-9 w-full rounded-lg border border-border-subtle px-3 text-xs text-text-primary focus:border-brand-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-text-primary">
              Slug URL (`/karya/...`)
            </label>
            <input
              type="text"
              value={editingWork.id}
              disabled={!isNew}
              onChange={(e) => setEditingWork({ ...editingWork, id: e.target.value })}
              className="mt-1.5 h-9 w-full rounded-lg border border-border-subtle px-3 font-mono text-xs text-text-primary disabled:bg-surface-muted disabled:text-text-secondary focus:border-brand-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-text-primary">Kategori</label>
            <input
              type="text"
              value={editingWork.category}
              onChange={(e) => setEditingWork({ ...editingWork, category: e.target.value })}
              className="mt-1.5 h-9 w-full rounded-lg border border-border-subtle px-3 text-xs text-text-primary focus:border-brand-primary focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-text-primary">Peran</label>
              <input
                type="text"
                value={editingWork.role}
                onChange={(e) => setEditingWork({ ...editingWork, role: e.target.value })}
                className="mt-1.5 h-9 w-full rounded-lg border border-border-subtle px-3 text-xs text-text-primary focus:border-brand-primary focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-primary">Tahun</label>
              <input
                type="text"
                value={editingWork.year}
                onChange={(e) => setEditingWork({ ...editingWork, year: e.target.value })}
                className="mt-1.5 h-9 w-full rounded-lg border border-border-subtle px-3 font-mono text-xs tabular-nums text-text-primary focus:border-brand-primary focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-text-primary">
              URL Live Demo (Opsional)
            </label>
            <input
              type="url"
              value={editingWork.liveUrl ?? ''}
              onChange={(e) => setEditingWork({ ...editingWork, liveUrl: e.target.value })}
              placeholder="https://..."
              className="mt-1.5 h-9 w-full rounded-lg border border-border-subtle px-3 text-xs text-text-primary focus:border-brand-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-text-primary">
              URL / Path Gambar Thumbnail
            </label>
            <input
              type="text"
              value={editingWork.previewImage ?? ''}
              onChange={(e) => setEditingWork({ ...editingWork, previewImage: e.target.value })}
              placeholder="/works/nama-file.png atau https://..."
              className="mt-1.5 h-9 w-full rounded-lg border border-border-subtle px-3 font-mono text-xs text-text-primary focus:border-brand-primary focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-text-primary">
              Ringkasan Kartu Homepage (2–3 baris)
            </label>
            <textarea
              rows={2}
              value={editingWork.summary}
              onChange={(e) => setEditingWork({ ...editingWork, summary: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-border-subtle p-3 text-xs leading-[1.5] text-text-primary focus:border-brand-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-text-primary">Masalah Bisnis</label>
            <textarea
              rows={3}
              value={editingWork.problem}
              onChange={(e) => setEditingWork({ ...editingWork, problem: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-border-subtle p-3 text-xs leading-[1.5] text-text-primary focus:border-brand-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-text-primary">Solusi</label>
            <textarea
              rows={3}
              value={editingWork.solution}
              onChange={(e) => setEditingWork({ ...editingWork, solution: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-border-subtle p-3 text-xs leading-[1.5] text-text-primary focus:border-brand-primary focus:outline-none"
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
              className="mt-1.5 w-full rounded-lg border border-border-subtle p-3 text-xs leading-[1.5] text-text-primary focus:border-brand-primary focus:outline-none"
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
              className="mt-1.5 w-full rounded-lg border border-border-subtle p-3 text-xs leading-[1.5] text-text-primary focus:border-brand-primary focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-text-primary">
              Fitur Utama (pisahkan dengan koma)
            </label>
            <input
              type="text"
              value={editingWork.highlights.join(', ')}
              onChange={(e) =>
                setEditingWork({
                  ...editingWork,
                  highlights: e.target.value.split(',').map((s) => s.trim()),
                })
              }
              className="mt-1.5 h-9 w-full rounded-lg border border-border-subtle px-3 text-xs text-text-primary focus:border-brand-primary focus:outline-none"
            />
          </div>
        </div>

        {/* Design Decisions Editor */}
        <div className="mt-8 border-t border-border-subtle pt-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-text-primary">
                Keputusan Desain ({editingWork.caseStudy.designDecisions.length})
              </h3>
              <p className="text-xs text-text-secondary">
                Dokumentasi alasan dan dampak setiap keputusan UI/UX di halaman studi kasus.
              </p>
            </div>
            <button
              type="button"
              onClick={addDecision}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-border-subtle px-3 text-xs font-medium text-text-primary hover:border-brand-primary"
            >
              <Plus size={13} strokeWidth={1.75} />
              <span>Tambah Keputusan</span>
            </button>
          </div>

          <div className="mt-4 space-y-4">
            {editingWork.caseStudy.designDecisions.map((dec, idx) => (
              <div
                key={dec.id}
                className="rounded-xl border border-border-subtle bg-surface-muted/50 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs tabular-nums text-brand-accent">
                    Keputusan 0{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeDecision(idx)}
                    className="text-xs text-text-secondary hover:text-red-700"
                  >
                    Hapus
                  </button>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <input
                    type="text"
                    value={dec.tag}
                    onChange={(e) => updateDecision(idx, { tag: e.target.value })}
                    placeholder="Tag (mis. Interaksi)"
                    className="h-9 rounded-lg border border-border-subtle bg-surface-base px-3 text-xs text-text-primary"
                  />
                  <input
                    type="text"
                    value={dec.title}
                    onChange={(e) => updateDecision(idx, { title: e.target.value })}
                    placeholder="Judul keputusan desain"
                    className="h-9 rounded-lg border border-border-subtle bg-surface-base px-3 text-xs text-text-primary sm:col-span-2"
                  />
                  <textarea
                    rows={2}
                    value={dec.rationale}
                    onChange={(e) => updateDecision(idx, { rationale: e.target.value })}
                    placeholder="Alasan & konteks..."
                    className="rounded-lg border border-border-subtle bg-surface-base p-2.5 text-xs text-text-primary sm:col-span-3"
                  />
                  <textarea
                    rows={2}
                    value={dec.outcome}
                    onChange={(e) => updateDecision(idx, { outcome: e.target.value })}
                    placeholder="Hasil yang dicapai..."
                    className="rounded-lg border border-border-subtle bg-surface-base p-2.5 text-xs text-text-primary sm:col-span-3"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle px-5 py-4 sm:px-6">
        <p className="text-xs text-text-secondary">
          Total <strong className="font-mono tabular-nums text-text-primary">{works.length}</strong>{' '}
          studi kasus tampil di homepage dan halaman detail `/karya/:id`.
        </p>
        <button
          type="button"
          onClick={() => {
            setEditingWork(createEmptyWork(works.length + 1));
            setIsNew(true);
          }}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand-primary px-3.5 text-xs font-medium text-text-on-dark hover:bg-brand-primary-hover"
        >
          <Plus size={14} strokeWidth={1.75} />
          <span>Tambah Karya</span>
        </button>
      </div>

      <div data-lenis-prevent className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left">
          <thead>
            <tr className="border-b border-border-subtle bg-surface-muted/70 text-[11px] font-medium text-text-secondary">
              <th className="py-3 pr-3 pl-6">No</th>
              <th className="px-3 py-3">Proyek</th>
              <th className="px-3 py-3">Peran &amp; Tahun</th>
              <th className="px-3 py-3">Design Decisions</th>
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
                  <p className="font-medium text-text-primary">{item.title}</p>
                  <p className="mt-0.5 text-[11px] text-text-secondary">{item.category}</p>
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
