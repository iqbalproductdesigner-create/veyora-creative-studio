import { useEffect, useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import type { ServiceItem } from '../../data/services';
import { formatRupiah } from '../../utils/format';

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
    <div className="p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle pb-4">
        <div className="flex flex-wrap gap-2">
          {draft.map((svc) => (
            <button
              key={svc.slug}
              type="button"
              onClick={() => setSelectedSlug(svc.slug)}
              className={`h-9 rounded-lg border px-3 text-xs font-medium transition-colors ${
                svc.slug === activeService.slug
                  ? 'border-brand-primary bg-brand-primary text-text-on-dark'
                  : 'border-border-subtle bg-surface-base text-text-secondary hover:text-text-primary'
              }`}
            >
              {svc.index} · {svc.shortName}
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

      {/* Service Info */}
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-text-primary">Nama Pilar Layanan</label>
          <input
            type="text"
            value={activeService.name}
            onChange={(e) => updateService({ name: e.target.value })}
            className="mt-1.5 h-9 w-full rounded-lg border border-border-subtle px-3 text-xs text-text-primary focus:border-brand-primary focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-text-primary">Label Harga Mulai</label>
          <input
            type="text"
            value={activeService.startingPriceLabel}
            onChange={(e) => updateService({ startingPriceLabel: e.target.value })}
            className="mt-1.5 h-9 w-full rounded-lg border border-border-subtle px-3 text-xs text-text-primary focus:border-brand-primary focus:outline-none"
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
            className="mt-1.5 w-full rounded-lg border border-border-subtle p-3 text-xs leading-[1.5] text-text-primary focus:border-brand-primary focus:outline-none"
          />
        </div>
      </div>

      {/* Tiers Editor */}
      <div className="mt-8 border-t border-border-subtle pt-6">
        <h3 className="text-sm font-semibold text-text-primary">Level Paket (Tiers)</h3>
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {activeService.tiers.map((tier, tIdx) => (
            <div
              key={tier.id}
              className="rounded-xl border border-border-subtle bg-surface-muted/50 p-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-text-primary">{tier.name}</span>
                <span className="font-mono text-xs tabular-nums text-brand-accent">
                  {formatRupiah(tier.price)}
                </span>
              </div>

              <div className="mt-3 space-y-3">
                <div>
                  <label className="block text-[11px] text-text-secondary">Harga (Rp)</label>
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
                    className="mt-1 h-9 w-full rounded-lg border border-border-subtle bg-surface-base px-3 font-mono text-xs tabular-nums text-text-primary"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-text-secondary">Estimasi Durasi</label>
                  <input
                    type="text"
                    value={tier.duration}
                    onChange={(e) => {
                      const nextTiers = activeService.tiers.map((t, i) =>
                        i === tIdx ? { ...t, duration: e.target.value } : t
                      );
                      updateService({ tiers: nextTiers });
                    }}
                    className="mt-1 h-9 w-full rounded-lg border border-border-subtle bg-surface-base px-3 text-xs text-text-primary"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-text-secondary">Ringkasan Paket</label>
                  <textarea
                    rows={2}
                    value={tier.summary}
                    onChange={(e) => {
                      const nextTiers = activeService.tiers.map((t, i) =>
                        i === tIdx ? { ...t, summary: e.target.value } : t
                      );
                      updateService({ tiers: nextTiers });
                    }}
                    className="mt-1 w-full rounded-lg border border-border-subtle bg-surface-base p-2.5 text-xs text-text-primary"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add-ons Editor */}
      <div className="mt-8 border-t border-border-subtle pt-6">
        <h3 className="text-sm font-semibold text-text-primary">Add-On Pendukung</h3>
        <div className="mt-4 space-y-3">
          {activeService.addons.map((addon, aIdx) => (
            <div
              key={addon.id}
              className="grid grid-cols-1 gap-3 rounded-xl border border-border-subtle bg-surface-muted/40 p-4 sm:grid-cols-12"
            >
              <input
                type="text"
                value={addon.name}
                onChange={(e) => {
                  const nextAddons = activeService.addons.map((a, i) =>
                    i === aIdx ? { ...a, name: e.target.value } : a
                  );
                  updateService({ addons: nextAddons });
                }}
                className="h-9 rounded-lg border border-border-subtle bg-surface-base px-3 text-xs font-medium text-text-primary sm:col-span-4"
              />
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
                className="h-9 rounded-lg border border-border-subtle bg-surface-base px-3 font-mono text-xs tabular-nums text-text-primary sm:col-span-3"
              />
              <input
                type="text"
                value={addon.description}
                onChange={(e) => {
                  const nextAddons = activeService.addons.map((a, i) =>
                    i === aIdx ? { ...a, description: e.target.value } : a
                  );
                  updateService({ addons: nextAddons });
                }}
                className="h-9 rounded-lg border border-border-subtle bg-surface-base px-3 text-xs text-text-secondary sm:col-span-5"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
