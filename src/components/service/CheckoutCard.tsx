import { AnimatePresence, motion } from 'framer-motion';
import { Check, Clock, Mail, MessageCircle } from 'lucide-react';
import type { ServiceAddon, ServiceItem, ServiceTier } from '../../data/services';
import { formatRupiah } from '../../utils/format';
import { buildEmailOrderUrl, buildWhatsAppOrderUrl } from '../../utils/checkoutLinks';
import { EDITORIAL_EASE } from '../motion/RevealText';

interface CheckoutCardProps {
  service: ServiceItem;
  activeTier: ServiceTier;
  onSelectTier: (tierId: string) => void;
  selectedAddonIds: string[];
  onToggleAddon: (addonId: string) => void;
  totalPrice: number;
  selectedAddons: ServiceAddon[];
  layoutIdPrefix?: string;
}

export function CheckoutCard({
  service,
  activeTier,
  onSelectTier,
  selectedAddonIds,
  onToggleAddon,
  totalPrice,
  selectedAddons,
  layoutIdPrefix = 'desktop',
}: CheckoutCardProps) {
  const orderInput = {
    service,
    tier: activeTier,
    selectedAddons,
    totalPrice,
  };

  const whatsappUrl = buildWhatsAppOrderUrl(orderInput);
  const emailUrl = buildEmailOrderUrl(orderInput);

  return (
    <div
      data-testid={`${layoutIdPrefix}-checkout-card`}
      className="rounded-xl border border-border-subtle bg-surface-base"
    >
      {/* Segmented Tabs: 3 Level Paket */}
      <div className="border-b border-border-subtle p-2">
        <div
          role="tablist"
          aria-label="Pilih level paket"
          className="grid grid-cols-3 gap-1 rounded-lg bg-surface-muted p-1"
        >
          {service.tiers.map((tier) => {
            const isActive = tier.id === activeTier.id;
            return (
              <button
                key={tier.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectTier(tier.id)}
                className={`relative z-10 flex h-10 items-center justify-center rounded-md px-2 text-xs font-medium transition-colors duration-200 sm:text-sm ${
                  isActive ? 'text-text-primary' : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId={`${layoutIdPrefix}-tier-indicator-${service.slug}`}
                    transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                    className="absolute inset-0 -z-10 rounded-md border border-border-subtle bg-surface-base"
                  />
                )}
                <span>{tier.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Tier Details */}
      <div className="p-5 sm:p-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${service.slug}-${activeTier.id}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
          >
            <div className="flex items-baseline justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-brand-accent">Paket {activeTier.name}</p>
                <p className="mt-1 text-2xl font-semibold tracking-[-0.02em] tabular-nums text-text-primary">
                  {formatRupiah(activeTier.price)}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-border-subtle bg-surface-muted px-2.5 py-1 text-xs font-medium tabular-nums text-text-secondary">
                <Clock size={14} strokeWidth={1.5} className="text-brand-accent" />
                <span>{activeTier.duration}</span>
              </span>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-text-secondary">
              {activeTier.summary}
            </p>

            {/* Deliverables */}
            <ul className="mt-5 space-y-2.5 border-t border-border-subtle pt-5">
              {activeTier.deliverables.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-text-primary">
                  <Check size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-brand-accent" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>

        {/* Add-On Pendukung */}
        <div className="mt-6 border-t border-border-subtle pt-5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-medium text-brand-accent">Add-On Pendukung (Opsional)</h3>
            {selectedAddonIds.length > 0 && (
              <span className="font-mono text-xs tabular-nums text-text-secondary">
                {selectedAddonIds.length} dipilih
              </span>
            )}
          </div>

          <div className="mt-3 space-y-2">
            {service.addons.map((addon) => {
              const checked = selectedAddonIds.includes(addon.id);
              return (
                <label
                  key={addon.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors duration-150 ${
                    checked
                      ? 'border-brand-primary bg-surface-muted'
                      : 'border-border-subtle bg-surface-base hover:border-brand-accent'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleAddon(addon.id)}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-border-subtle accent-brand-primary"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-medium text-text-primary">{addon.name}</span>
                      <span className="shrink-0 font-mono text-xs font-medium tabular-nums text-text-primary">
                        +{formatRupiah(addon.price)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-text-secondary">
                      {addon.description}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        {/* Estimasi Total */}
        <div className="mt-6 flex items-baseline justify-between border-t border-border-subtle pt-5">
          <div>
            <p className="text-xs font-medium text-text-secondary">Estimasi Total</p>
            <p className="text-[11px] text-brand-accent">Menyesuaikan ruang lingkup final</p>
          </div>
          <p
            data-testid={`${layoutIdPrefix}-total-price`}
            className="text-2xl font-semibold tracking-[-0.02em] tabular-nums text-text-primary"
          >
            {formatRupiah(totalPrice)}
          </p>
        </div>

        {/* 2 Follow-up CTAs */}
        <div className="mt-5 space-y-2.5">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid={`${layoutIdPrefix}-whatsapp-cta`}
            className="group flex min-h-12 w-full flex-wrap items-center justify-center gap-2 rounded-lg bg-brand-primary px-4 py-2.5 text-sm font-medium text-text-on-dark transition-colors duration-200 hover:bg-brand-primary-hover active:scale-[0.99]"
          >
            <MessageCircle size={16} strokeWidth={1.5} className="shrink-0" />
            <span>Pesan via WhatsApp</span>
            <span className="rounded border border-border-dark bg-surface-dark-elevated px-2 py-0.5 text-[11px] font-medium text-text-on-dark-secondary">
              Prioritas · Respon Cepat
            </span>
          </a>

          <a
            href={emailUrl}
            data-testid={`${layoutIdPrefix}-email-cta`}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-border-subtle bg-surface-base px-4 text-sm font-medium text-text-primary transition-colors duration-200 hover:border-brand-accent hover:bg-surface-muted active:scale-[0.99]"
          >
            <Mail size={16} strokeWidth={1.5} className="shrink-0 text-brand-accent" />
            <span>Kirim via Email</span>
          </a>
        </div>
      </div>
    </div>
  );
}
