import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Clock, Mail, MapPin, MessageCircle } from 'lucide-react';
import type { ServiceAddon, ServiceItem, ServiceTier } from '../../data/services';
import { formatRupiah } from '../../utils/format';
import { buildEmailOrderUrl, buildWhatsAppOrderUrl } from '../../utils/checkoutLinks';
import { EDITORIAL_EASE } from '../../lib/motion';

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
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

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
      className="flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface-base lg:max-h-[calc(100vh-7rem)]"
    >
      {/* 1. Pinned Top: Segmented Tabs (Fiverr-style 3 Tier Switcher) */}
      <div className="shrink-0 border-b border-border-subtle bg-surface-base p-2">
        <div
          role="tablist"
          aria-label="Pilih level paket"
          className="grid grid-cols-3 gap-1 rounded-xl bg-surface-muted p-1"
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
                className={`relative z-10 flex h-10 items-center justify-center rounded-lg px-2 text-xs font-medium transition-colors duration-200 sm:text-sm ${
                  isActive ? 'text-text-primary' : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId={`${layoutIdPrefix}-tier-indicator-${service.slug}`}
                    transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                    className="absolute inset-0 -z-10 rounded-lg border border-border-subtle bg-surface-base"
                  />
                )}
                <span>{tier.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Body: full height on mobile (no scroll trap), scrollable middle on desktop */}
      <div
        data-lenis-prevent={isDesktop ? '' : undefined}
        className="p-5 sm:p-6 lg:flex-1 lg:overflow-y-auto"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={`${service.slug}-${activeTier.id}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
          >
            <div className="flex items-baseline justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-brand-accent">
                  Paket {activeTier.name}
                </p>
                <p className="mt-1 text-2xl font-semibold tracking-[-0.025em] tabular-nums text-text-primary">
                  {formatRupiah(activeTier.price)}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-border-subtle bg-surface-muted px-2.5 py-1 font-mono text-[11px] font-medium tabular-nums text-text-secondary">
                <Clock size={13} strokeWidth={1.5} className="text-brand-accent" />
                <span>{activeTier.duration}</span>
              </span>
            </div>

            <p className="mt-2.5 text-xs leading-[1.55] text-text-secondary sm:text-sm">
              {activeTier.summary}
            </p>

            {/* Deliverables */}
            <ul className="mt-4 space-y-2 border-t border-border-subtle pt-4">
              {activeTier.deliverables.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-xs leading-[1.5] text-text-primary sm:text-[13px]">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-brand-primary text-text-on-dark">
                    <Check size={10} strokeWidth={2.25} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>

        {/* Add-On Pendukung */}
        <div className="mt-5 border-t border-border-subtle pt-4">
          <div className="flex items-center justify-between">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.06em] text-brand-accent">
              Add-On Pendukung (Opsional)
            </h3>
            {selectedAddonIds.length > 0 && (
              <span className="font-mono text-[11px] tabular-nums text-text-primary">
                {selectedAddonIds.length} dipilih
              </span>
            )}
          </div>

          <div className="mt-2.5 space-y-2">
            {service.addons.map((addon) => {
              const checked = selectedAddonIds.includes(addon.id);
              return (
                <label
                  key={addon.id}
                  className={`flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2.5 transition-colors duration-150 ${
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
                      <span className="text-xs font-medium text-text-primary sm:text-[13px]">
                        {addon.name}
                      </span>
                      <span className="shrink-0 font-mono text-[11px] font-medium tabular-nums text-text-primary">
                        +{formatRupiah(addon.price)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] leading-[1.45] text-text-secondary">
                      {addon.description}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. Pinned Bottom Footer: Total + CTAs ALWAYS visible on screen */}
      <div className="shrink-0 border-t border-border-subtle bg-surface-base px-5 py-4 sm:px-6">
        <div className="flex items-baseline justify-between">
          <div>
            <p className="text-xs font-medium text-text-secondary">Estimasi Total</p>
            <p className="text-[11px] text-brand-accent">Menyesuaikan ruang lingkup final</p>
          </div>
          <p
            data-testid={`${layoutIdPrefix}-total-price`}
            className="text-xl font-semibold tracking-[-0.025em] tabular-nums text-text-primary sm:text-2xl"
          >
            {formatRupiah(totalPrice)}
          </p>
        </div>

        <div className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-12">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid={`${layoutIdPrefix}-whatsapp-cta`}
            className="flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-primary px-4 text-xs font-medium text-text-on-dark transition-colors duration-200 hover:bg-brand-primary-hover active:scale-[0.99] sm:col-span-8 sm:text-sm"
          >
            <MessageCircle size={15} strokeWidth={1.5} className="shrink-0" />
            <span>Pesan via WhatsApp</span>
          </a>

          <a
            href={emailUrl}
            data-testid={`${layoutIdPrefix}-email-cta`}
            className="flex h-11 items-center justify-center gap-1.5 rounded-lg border border-border-subtle bg-surface-base px-3 text-xs font-medium text-text-primary transition-colors duration-200 hover:border-brand-accent hover:bg-surface-muted active:scale-[0.99] sm:col-span-4"
          >
            <Mail size={14} strokeWidth={1.5} className="shrink-0 text-brand-accent" />
            <span>Email</span>
          </a>
        </div>

        <div className="mt-3 flex items-center gap-1.5 text-[11px] text-text-secondary">
          <MapPin size={13} strokeWidth={1.5} className="shrink-0 text-brand-accent" />
          <p className="truncate">
            Tatap muka di Sukabumi, Cimahi, Bandung, Garut ·{' '}
            <Link
              to="/konsultasi"
              className="font-medium text-text-primary underline underline-offset-2 hover:text-brand-accent"
            >
              Cek jadwal
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
