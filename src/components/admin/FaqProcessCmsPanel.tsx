import { useEffect, useState } from 'react';
import { Loader2, Plus, Save, Trash2 } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import type { FaqItem, ProcessStep } from '../../data/studio';
import { TagChipInput } from './TagChipInput';

interface FaqProcessCmsPanelProps {
  onNotify: (type: 'success' | 'error', text: string) => void;
}

export function FaqProcessCmsPanel({ onNotify }: FaqProcessCmsPanelProps) {
  const { faqItems, processSteps, saveCmsSection } = useCms();
  const [faqDraft, setFaqDraft] = useState<FaqItem[]>(() => structuredClone(faqItems));
  const [processDraft, setProcessDraft] = useState<ProcessStep[]>(() =>
    structuredClone(processSteps)
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setFaqDraft(structuredClone(faqItems));
  }, [faqItems]);

  useEffect(() => {
    setProcessDraft(structuredClone(processSteps));
  }, [processSteps]);

  const handleSaveAll = async () => {
    setSaving(true);
    const [faqRes, procRes] = await Promise.all([
      saveCmsSection('faq', faqDraft),
      saveCmsSection('process', processDraft),
    ]);
    setSaving(false);
    if (faqRes.error || procRes.error) {
      onNotify('error', faqRes.error || procRes.error || 'Gagal menyimpan perubahan.');
      return;
    }
    onNotify('success', 'Perubahan FAQ dan Alur Kerja berhasil disimpan.');
  };

  return (
    <div className="divide-y divide-border-subtle">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
        <div>
          <h2 className="text-sm font-semibold text-text-primary">Alur Kerja &amp; FAQ</h2>
          <p className="mt-0.5 text-xs text-text-secondary">
            Kelola 5 tahap proses kerja dan daftar pertanyaan umum yang tampil di homepage.
          </p>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={() => void handleSaveAll()}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand-primary px-4 text-xs font-medium text-text-on-dark hover:bg-brand-primary-hover disabled:opacity-50"
        >
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} strokeWidth={1.5} />}
          <span>Simpan Perubahan</span>
        </button>
      </div>

      {/* Section 1: FAQ */}
      <section className="p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-text-primary">
              Daftar FAQ ({faqDraft.length})
            </h3>
            <p className="mt-0.5 text-xs text-text-secondary">
              Pertanyaan dan jawaban yang sering diajukan calon klien.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setFaqDraft((prev) => [
                ...prev,
                {
                  id: `faq-${Date.now()}`,
                  question: 'Pertanyaan baru?',
                  answer: 'Jawaban singkat dan jelas untuk calon klien.',
                },
              ])
            }
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border-subtle bg-surface-base px-3 text-xs font-medium text-text-primary hover:border-brand-primary"
          >
            <Plus size={13} strokeWidth={1.75} />
            <span>Tambah FAQ</span>
          </button>
        </div>

        <div className="mt-4 space-y-3">
          {faqDraft.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-xl border border-border-subtle bg-surface-muted/40 p-4"
            >
              <div className="flex items-end justify-between gap-3">
                <div className="flex-1">
                  <label className="block text-[11px] font-medium text-text-secondary">
                    Pertanyaan #{idx + 1}
                  </label>
                  <input
                    type="text"
                    value={item.question}
                    onChange={(e) =>
                      setFaqDraft((prev) =>
                        prev.map((f, i) => (i === idx ? { ...f, question: e.target.value } : f))
                      )
                    }
                    className="mt-1 h-9 w-full rounded-lg border border-border-subtle bg-surface-base px-3 text-xs font-medium text-text-primary focus:border-brand-primary focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setFaqDraft((prev) => prev.filter((_, i) => i !== idx))}
                  aria-label="Hapus FAQ"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-surface-base text-text-secondary hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 size={14} strokeWidth={1.5} />
                </button>
              </div>
              <div className="mt-3">
                <label className="block text-[11px] font-medium text-text-secondary">Jawaban</label>
                <textarea
                  rows={2}
                  value={item.answer}
                  onChange={(e) =>
                    setFaqDraft((prev) =>
                      prev.map((f, i) => (i === idx ? { ...f, answer: e.target.value } : f))
                    )
                  }
                  className="mt-1 w-full rounded-lg border border-border-subtle bg-surface-base p-2.5 text-xs leading-[1.5] text-text-secondary focus:border-brand-primary focus:outline-none"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: Process Steps */}
      <section className="p-5 sm:p-6">
        <h3 className="text-sm font-semibold text-text-primary">5 Tahap Alur Kerja</h3>
        <p className="mt-0.5 text-xs text-text-secondary">
          Setiap tahap tampil pada bento grid 3+2 di section Alur Kerja.
        </p>

        <div className="mt-4 space-y-4">
          {processDraft.map((step, idx) => (
            <div
              key={step.number}
              className="rounded-xl border border-border-subtle bg-surface-muted/40 p-4"
            >
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-12">
                <div className="sm:col-span-6">
                  <label className="block text-[11px] font-medium text-text-secondary">
                    Judul Tahap {step.number}
                  </label>
                  <input
                    type="text"
                    value={step.title}
                    onChange={(e) =>
                      setProcessDraft((prev) =>
                        prev.map((p, i) => (i === idx ? { ...p, title: e.target.value } : p))
                      )
                    }
                    className="mt-1 h-9 w-full rounded-lg border border-border-subtle bg-surface-base px-3 text-xs font-medium text-text-primary focus:border-brand-primary focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-6">
                  <label className="block text-[11px] font-medium text-text-secondary">
                    Estimasi Durasi
                  </label>
                  <input
                    type="text"
                    value={step.duration}
                    onChange={(e) =>
                      setProcessDraft((prev) =>
                        prev.map((p, i) => (i === idx ? { ...p, duration: e.target.value } : p))
                      )
                    }
                    className="mt-1 h-9 w-full rounded-lg border border-border-subtle bg-surface-base px-3 font-mono text-xs text-text-primary focus:border-brand-primary focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-12">
                  <label className="block text-[11px] font-medium text-text-secondary">
                    Deskripsi Tahap
                  </label>
                  <textarea
                    rows={2}
                    value={step.description}
                    onChange={(e) =>
                      setProcessDraft((prev) =>
                        prev.map((p, i) => (i === idx ? { ...p, description: e.target.value } : p))
                      )
                    }
                    className="mt-1 w-full rounded-lg border border-border-subtle bg-surface-base p-2.5 text-xs leading-[1.5] text-text-secondary focus:border-brand-primary focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-12">
                  <TagChipInput
                    label="Tag Deliverable"
                    values={step.tags}
                    placeholder="Contoh: Wireframing"
                    onChange={(next) =>
                      setProcessDraft((prev) =>
                        prev.map((p, i) => (i === idx ? { ...p, tags: next } : p))
                      )
                    }
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
