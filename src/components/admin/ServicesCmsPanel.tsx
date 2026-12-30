import { useEffect, useState } from 'react';
import { Loader2, Plus, Save, Trash2 } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import type { ServiceAddon, ServiceItem } from '../../data/services';
import { formatRupiah } from '../../utils/format';
import { TagChipInput } from './TagChipInput';

interface ServicesCmsPanelProps {
  onNotify: (type: 'success' | 'error', text: string) => void;
}

export function ServicesCmsPanel({ onNotify }: ServicesCmsPanelProps) {
  const { services, saveCmsSection } = useCms();
  const [draft, setDraft] = useState<ServiceItem[]>(() => structuredClone(services));
  const [selectedSlug, setSelectedSlug] = useState<string>(services[0]?.slug ?? '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(structuredClone(services));
  }, [services]);

  const activeIdx = Math.max(
    0,
    draft.findIndex((s) => s.slug === selectedSlug)
  );
  const activeService = draft[activeIdx];

  const updateService = (patch: Partial<ServiceItem>) => {
    setDraft((prev) => prev.map((s, i) => (i === activeIdx ? { ...s, ...patch } : s)));
  };

  const addAddon = () => {
    if (!activeService) return;
    const next: ServiceAddon = {
      id: `addon-${Date.now()}`,
      name: 'Add-on Baru',
      price: 250000,
      description: 'Deskripsi singkat manfaat add-on ini.',
    };
    updateService({ addons: [...activeService.addons, next] });
  };

  const removeAddon = (aIdx: number) => {
    if (!activeService) return;
    updateService({ addons: activeService.addons.filter((_, i) => i !== aIdx) });
  };

  const handleSave = async () => {
    setSaving(true);
    const { error } = await saveCmsSection('services', draft);
    setSaving(false);
    if (error) {
      onNotify('error', error);
      return;
    }
    onNotify('success', 'Perubahan layanan & paket harga berhasil disimpan.');
  };

  if (!activeService) return null;

  return (
    <div className="divide-y divide-border-subtle">
      {/* Top Pillar Selector */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
        <div className="flex flex-wrap gap-2">
          {draft.map((svc) => (
            <button
              key={svc.slug}
              type="button"
              onClick={() => setSelectedSlug(svc.slug)}
              className={`h-9 rounded-lg border px-3.5 text-xs font-medium transition-colors ${
                svc.slug === activeService.slug
                  ? 'border-brand-primary bg-brand-primary text-text-on-dark'
                  : 'border-border-subtle bg-surface-base text-text-secondary hover:border-brand-accent hover:text-text-primary'
              }`}
            >
              {svc.shortName}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={() => void handleSave()}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand-primary px-4 text-xs font-medium text-text-on-dark hover:bg-brand-primary-hover disabled:opacity-50"
        >
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} strokeWidth={1.5} />}
          <span>Simpan Semua Layanan</span>
        </button>
      </div>

      {/* Section 1: Informasi Pilar */}
      <section className="p-5 sm:p-6">
        <h3 className="text-sm font-semibold text-text-primary">Informasi Pilar Layanan</h3>
        <p className="mt-0.5 text-xs text-text-secondary">
          Tampil di kartu layanan homepage dan header halaman detail layanan.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-text-primary">Nama Pilar Layanan</label>
            <input
              type="text"
              value={activeService.name}
              onChange={(e) => updateService({ name: e.target.value })}
              className="mt-1.5 h-10 w-full rounded-lg border border-border-subtle bg-surface-base px-3 text-xs text-text-primary focus:border-brand-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-text-primary">Label Harga Mulai</label>
            <input
              type="text"
              value={activeService.startingPriceLabel}
              onChange={(e) => updateService({ startingPriceLabel: e.target.value })}
              placeholder="Mulai dari Rp1.500.000"
              className="mt-1.5 h-10 w-full rounded-lg border border-border-subtle bg-surface-base px-3 text-xs text-text-primary focus:border-brand-primary focus:outline-none"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-text-primary">
              Ringkasan di Homepage
            </label>
            <textarea
              rows={2}
              value={activeService.homeSummary}
              onChange={(e) => updateService({ homeSummary: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-border-subtle bg-surface-base p-3 text-xs leading-[1.55] text-text-primary focus:border-brand-primary focus:outline-none"
            />
          </div>
          <div className="md:col-span-2">
            <TagChipInput
              label="Standar Kualitas Layanan"
              helperText="Tampil di kartu layanan & halaman detail."
              values={activeService.qualityStandards}
              placeholder="Contoh: Desain responsif desktop & mobile"
              onChange={(next) => updateService({ qualityStandards: next })}
            />
          </div>
        </div>
      </section>

      {/* Section 2: Tiers Editor */}
      <section className="p-5 sm:p-6">
        <h3 className="text-sm font-semibold text-text-primary">Level Paket (Tiers)</h3>
        <p className="mt-0.5 text-xs text-text-secondary">
          Atur harga, durasi pengerjaan, dan ringkasan untuk tiap level paket.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {activeService.tiers.map((tier, tIdx) => (
            <div
              key={tier.id}
              className="rounded-xl border border-border-subtle bg-surface-muted/40 p-4"
            >
              <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-3">
                <span className="text-xs font-semibold text-text-primary">{tier.name}</span>
                <span className="font-mono text-xs font-semibold tabular-nums text-text-primary">
                  {formatRupiah(tier.price)}
                </span>
              </div>

              <div className="mt-3.5 space-y-3">
                <div>
                  <label className="block text-[11px] font-medium text-text-secondary">
                    Harga Paket
                  </label>
                  <div className="relative mt-1">
                    <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 font-mono text-xs text-brand-accent">
                      Rp
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={50000}
                      value={tier.price}
                      onChange={(e) => {
                        const nextTiers = activeService.tiers.map((t, i) =>
                          i === tIdx ? { ...t, price: Number(e.target.value) || 0 } : t
                        );
                        updateService({ tiers: nextTiers });
                      }}
                      className="h-9 w-full rounded-lg border border-border-subtle bg-surface-base pr-3 pl-9 font-mono text-xs tabular-nums text-text-primary focus:border-brand-primary focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-text-secondary">
                    Estimasi Durasi
                  </label>
                  <input
                    type="text"
                    value={tier.duration}
                    onChange={(e) => {
                      const nextTiers = activeService.tiers.map((t, i) =>
                        i === tIdx ? { ...t, duration: e.target.value } : t
                      );
                      updateService({ tiers: nextTiers });
                    }}
                    className="mt-1 h-9 w-full rounded-lg border border-border-subtle bg-surface-base px-3 text-xs text-text-primary focus:border-brand-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-text-secondary">
                    Ringkasan Paket
                  </label>
                  <textarea
                    rows={2}
                    value={tier.summary}
                    onChange={(e) => {
                      const nextTiers = activeService.tiers.map((t, i) =>
                        i === tIdx ? { ...t, summary: e.target.value } : t
                      );
                      updateService({ tiers: nextTiers });
                    }}
                    className="mt-1 w-full rounded-lg border border-border-subtle bg-surface-base p-2.5 text-xs leading-[1.5] text-text-primary focus:border-brand-primary focus:outline-none"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 3: Add-ons Editor */}
      <section className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-text-primary">
              Add-On Pendukung ({activeService.addons.length})
            </h3>
            <p className="mt-0.5 text-xs text-text-secondary">
              Opsi tambahan yang bisa dicentang klien pada kalkulator estimasi biaya.
            </p>
          </div>
          <button
            type="button"
            onClick={addAddon}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border-subtle bg-surface-base px-3 text-xs font-medium text-text-primary transition-colors hover:border-brand-primary"
          >
            <Plus size={13} strokeWidth={1.75} />
            <span>Tambah Add-On</span>
          </button>
        </div>

        <div className="mt-4 space-y-3">
          {activeService.addons.map((addon, aIdx) => (
            <div
              key={addon.id}
              className="grid grid-cols-1 items-end gap-3 rounded-xl border border-border-subtle bg-surface-muted/40 p-4 sm:grid-cols-12"
            >
              <div className="sm:col-span-4">
                <label className="block text-[11px] font-medium text-text-secondary">
                  Nama Add-On
                </label>
                <input
                  type="text"
                  value={addon.name}
                  onChange={(e) => {
                    const nextAddons = activeService.addons.map((a, i) =>
                      i === aIdx ? { ...a, name: e.target.value } : a
                    );
                    updateService({ addons: nextAddons });
                  }}
                  className="mt-1 h-9 w-full rounded-lg border border-border-subtle bg-surface-base px-3 text-xs font-medium text-text-primary focus:border-brand-primary focus:outline-none"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block text-[11px] font-medium text-text-secondary">Harga</label>
                <div className="relative mt-1">
                  <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 font-mono text-xs text-brand-accent">
                    Rp
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={50000}
                    value={addon.price}
                    onChange={(e) => {
                      const nextAddons = activeService.addons.map((a, i) =>
                        i === aIdx ? { ...a, price: Number(e.target.value) || 0 } : a
                      );
                      updateService({ addons: nextAddons });
                    }}
                    className="h-9 w-full rounded-lg border border-border-subtle bg-surface-base pr-3 pl-9 font-mono text-xs tabular-nums text-text-primary focus:border-brand-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="sm:col-span-4">
                <label className="block text-[11px] font-medium text-text-secondary">
                  Deskripsi Singkat
                </label>
                <input
                  type="text"
                  value={addon.description}
                  onChange={(e) => {
                    const nextAddons = activeService.addons.map((a, i) =>
                      i === aIdx ? { ...a, description: e.target.value } : a
                    );
                    updateService({ addons: nextAddons });
                  }}
                  className="mt-1 h-9 w-full rounded-lg border border-border-subtle bg-surface-base px-3 text-xs text-text-secondary focus:border-brand-primary focus:outline-none"
                />
              </div>

              <div className="flex justify-end sm:col-span-1">
                <button
                  type="button"
                  onClick={() => removeAddon(aIdx)}
                  aria-label={`Hapus ${addon.name}`}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle bg-surface-base text-text-secondary transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 size={14} strokeWidth={1.5} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
