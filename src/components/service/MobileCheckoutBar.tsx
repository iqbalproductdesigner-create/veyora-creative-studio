import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageCircle, SlidersHorizontal, X } from 'lucide-react';
import type { ServiceAddon, ServiceItem, ServiceTier } from '../../data/services';
import { formatRupiah } from '../../utils/format';
import { buildWhatsAppOrderUrl } from '../../utils/checkoutLinks';
import { EDITORIAL_EASE } from '../motion/RevealText';
import { CheckoutCard } from './CheckoutCard';

interface MobileCheckoutBarProps {
  service: ServiceItem;
  activeTier: ServiceTier;
  onSelectTier: (tierId: string) => void;
  selectedAddonIds: string[];
  onToggleAddon: (addonId: string) => void;
  totalPrice: number;
  selectedAddons: ServiceAddon[];
  sheetOpen: boolean;
  onOpenSheet: () => void;
  onCloseSheet: () => void;
}

export function MobileCheckoutBar({
  service,
  activeTier,
  onSelectTier,
  selectedAddonIds,
  onToggleAddon,
  totalPrice,
  selectedAddons,
  sheetOpen,
  onOpenSheet,
  onCloseSheet,
}: MobileCheckoutBarProps) {
  const whatsappUrl = buildWhatsAppOrderUrl({
    service,
    tier: activeTier,
    selectedAddons,
    totalPrice,
  });

  useEffect(() => {
    if (!sheetOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseSheet();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sheetOpen, onCloseSheet]);

  return (
    <>
      {/* Fixed Bottom Bar (< 1024px) */}
      <div
        data-testid="mobile-checkout-bar"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border-subtle bg-surface-base/95 backdrop-blur-sm lg:hidden"
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <div className="shrink-0">
            <p className="text-[11px] font-medium text-brand-accent">
              {activeTier.name}
              {selectedAddons.length > 0 ? ` · +${selectedAddons.length}` : ''}
            </p>
            <p
              data-testid="mobile-bar-total-price"
              className="text-sm font-semibold tracking-[-0.015em] tabular-nums text-text-primary sm:text-base"
            >
              {formatRupiah(totalPrice)}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onOpenSheet}
              className="inline-flex h-10 items-center gap-1 rounded-lg border border-border-subtle bg-surface-base px-2.5 text-xs font-medium text-text-primary transition-colors hover:bg-surface-muted"
            >
              <SlidersHorizontal size={13} strokeWidth={1.5} className="text-brand-accent" />
              <span>Ubah Paket</span>
            </button>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="mobile-bar-whatsapp-cta"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-brand-primary px-3 text-xs font-medium text-text-on-dark transition-colors hover:bg-brand-primary-hover"
            >
              <MessageCircle size={13} strokeWidth={1.5} />
              <span>WhatsApp · Prioritas</span>
            </a>
          </div>
        </div>
      </div>

      {/* Mobile Bottom Sheet Configurator */}
      <AnimatePresence>
        {sheetOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Konfigurator Paket Layanan">
            <motion.button
              type="button"
              aria-label="Tutup panel konfigurator"
              onClick={onCloseSheet}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-brand-primary/50"
            />

            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
              className="fixed inset-x-0 bottom-0 max-h-[88vh] overflow-y-auto rounded-t-2xl border-t border-border-subtle bg-surface-base p-4 pb-8"
            >
              <div className="mb-4 flex items-center justify-between border-b border-border-subtle pb-3">
                <div>
                  <p className="text-sm font-medium text-text-primary">Atur Paket &amp; Add-On</p>
                  <p className="text-xs text-text-secondary">{service.name}</p>
                </div>
                <button
                  type="button"
                  onClick={onCloseSheet}
                  aria-label="Tutup konfigurator"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle text-text-primary hover:bg-surface-muted"
                >
                  <X size={16} strokeWidth={1.5} />
                </button>
              </div>

              <CheckoutCard
                service={service}
                activeTier={activeTier}
                onSelectTier={onSelectTier}
                selectedAddonIds={selectedAddonIds}
                onToggleAddon={onToggleAddon}
                totalPrice={totalPrice}
                selectedAddons={selectedAddons}
                layoutIdPrefix="mobile-sheet"
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
