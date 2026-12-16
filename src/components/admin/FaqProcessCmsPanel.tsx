import { useEffect, useState } from 'react';
import { Loader2, Plus, Save, Trash2 } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import type { FaqItem, ProcessStep } from '../../data/studio';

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
    <div className="p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle pb-4">
        <div>
          <h2 className="text-sm font-semibold text-text-primary">Alur Kerja &amp; FAQ</h2>
          <p className="text-xs text-text-secondary">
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

      {/* FAQ Section */}
      <div className="mt-6">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-text-primary">
            Daftar FAQ ({faqDraft.length})
          </h3>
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
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-border-subtle px-3 text-xs font-medium text-text-primary hover:border-brand-primary"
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
              <div className="flex items-center justify-between gap-3">
                <input
                  type="text"
                  value={item.question}
                  onChange={(e) =>
                    setFaqDraft((prev) =>
                      prev.map((f, i) => (i === idx ? { ...f, question: e.target.value } : f))
                    )
                  }
                  className="h-9 flex-1 rounded-lg border border-border-subtle bg-surface-base px-3 text-xs font-medium text-text-primary"
                />
                <button
                  type="button"
                  onClick={() => setFaqDraft((prev) => prev.filter((_, i) => i !== idx))}
                  aria-label="Hapus FAQ"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle bg-surface-base text-text-secondary hover:border-red-200 hover:text-red-700"
                >
                  <Trash2 size={14} strokeWidth={1.5} />
                </button>
              </div>
              <textarea
                rows={2}
                value={item.answer}
                onChange={(e) =>
                  setFaqDraft((prev) =>
                    prev.map((f, i) => (i === idx ? { ...f, answer: e.target.value } : f))
                  )
                }
                className="mt-2.5 w-full rounded-lg border border-border-subtle bg-surface-base p-2.5 text-xs leading-[1.5] text-text-secondary"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Process Steps Section */}
      <div className="mt-8 border-t border-border-subtle pt-6">
        <h3 className="text-sm font-semibold text-text-primary">5 Tahap Alur Kerja (Bento 3+2)</h3>
        <div className="mt-4 space-y-3">
          {processDraft.map((step, idx) => (
            <div
              key={step.number}
              className="rounded-xl border border-border-subtle bg-surface-muted/40 p-4"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                <input
                  type="text"
                  value={step.title}
                  onChange={(e) =>
                    setProcessDraft((prev) =>
                      prev.map((p, i) => (i === idx ? { ...p, title: e.target.value } : p))
                    )
                  }
                  className="h-9 rounded-lg border border-border-subtle bg-surface-base px-3 text-xs font-medium text-text-primary sm:col-span-4"
                />
                <input
                  type="text"
                  value={step.duration}
                  onChange={(e) =>
                    setProcessDraft((prev) =>
                      prev.map((p, i) => (i === idx ? { ...p, duration: e.target.value } : p))
                    )
                  }
                  className="h-9 rounded-lg border border-border-subtle bg-surface-base px-3 font-mono text-xs text-text-primary sm:col-span-3"
                />
                <input
                  type="text"
                  value={step.tags.join(', ')}
                  onChange={(e) =>
                    setProcessDraft((prev) =>
                      prev.map((p, i) =>
                        i === idx
                          ? {
                              ...p,
                              tags: e.target.value
                                .split(',')
                                .map((t) => t.trim())
                                .filter(Boolean),
                            }
                          : p
                      )
                    )
                  }
                  placeholder="Tag dipisah koma"
                  className="h-9 rounded-lg border border-border-subtle bg-surface-base px-3 text-xs text-text-secondary sm:col-span-5"
                />
                <textarea
                  rows={2}
                  value={step.description}
                  onChange={(e) =>
                    setProcessDraft((prev) =>
                      prev.map((p, i) => (i === idx ? { ...p, description: e.target.value } : p))
                    )
                  }
                  className="rounded-lg border border-border-subtle bg-surface-base p-2.5 text-xs leading-[1.5] text-text-secondary sm:col-span-12"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
