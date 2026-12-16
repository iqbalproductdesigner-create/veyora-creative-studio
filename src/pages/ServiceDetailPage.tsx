import { useEffect, useMemo, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { BottomEdgeBlur } from '../components/layout/BottomEdgeBlur';
import { ServiceSwitcher } from '../components/service/ServiceSwitcher';
import { RelevantWorksSection, ServiceOverview } from '../components/service/ServiceOverview';
import { CheckoutCard } from '../components/service/CheckoutCard';
import { MobileCheckoutBar } from '../components/service/MobileCheckoutBar';
import { useCms } from '../context/CmsContext';
import { usePageMeta } from '../hooks/usePageMeta';

export function ServiceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { services } = useCms();
  const service = services.find((item) => item.slug === slug);

  const [activeTierId, setActiveTierId] = useState<string>(service?.tiers[0]?.id ?? 'starter');
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  // Reset tier & add-ons cleanly when switching service route
  useEffect(() => {
    if (!service) return;
    setActiveTierId(service.tiers[0].id);
    setSelectedAddonIds([]);
    setMobileSheetOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [service?.slug]);

  usePageMeta({
    title: service?.metaTitle ?? 'Layanan — Veyora Creative Studio',
    description:
      service?.metaDescription ??
      'Detail paket layanan Website, UI/UX & Design System, dan Digital Graphic oleh Veyora Creative Studio.',
  });

  if (!service) {
    return <Navigate to="/layanan/website-produk-digital" replace />;
  }

  const activeTier =
    service.tiers.find((tier) => tier.id === activeTierId) ?? service.tiers[0];

  const selectedAddons = useMemo(
    () => service.addons.filter((addon) => selectedAddonIds.includes(addon.id)),
    [service.addons, selectedAddonIds]
  );

  const totalPrice = useMemo(() => {
    const addonsSum = selectedAddons.reduce((sum, addon) => sum + addon.price, 0);
    return activeTier.price + addonsSum;
  }, [activeTier.price, selectedAddons]);

  const handleToggleAddon = (addonId: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId]
    );
  };

  return (
    <div className="min-h-screen bg-surface-base pb-20 text-text-primary lg:pb-0">
      <Navbar />
      <ServiceSwitcher currentService={service} />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column (~58%) */}
          <div className="lg:col-span-7">
            <ServiceOverview
              service={service}
              activeTierId={activeTier.id}
            />
            <div className="mt-12 hidden lg:block">
              <RelevantWorksSection service={service} />
            </div>
          </div>

          {/* Right Column (~42% — On mobile appears BEFORE Relevant Case Studies) */}
          <aside
            aria-label="Konfigurator dan Checkout Paket"
            className="lg:sticky lg:top-24 lg:col-span-5 lg:self-start"
          >
            <CheckoutCard
              service={service}
              activeTier={activeTier}
              onSelectTier={setActiveTierId}
              selectedAddonIds={selectedAddonIds}
              onToggleAddon={handleToggleAddon}
              totalPrice={totalPrice}
              selectedAddons={selectedAddons}
              layoutIdPrefix="desktop"
            />
          </aside>
        </div>

        {/* Mobile Only: Relevant Case Studies AFTER Checkout & CTA */}
        <div className="mt-12 lg:hidden">
          <RelevantWorksSection service={service} />
        </div>
      </main>

      <Footer compactCta />
      <BottomEdgeBlur />

      {/* Mobile Floating Bottom Bar + Configurator Sheet */}
      <MobileCheckoutBar
        service={service}
        activeTier={activeTier}
        onSelectTier={setActiveTierId}
        selectedAddonIds={selectedAddonIds}
        onToggleAddon={handleToggleAddon}
        totalPrice={totalPrice}
        selectedAddons={selectedAddons}
        sheetOpen={mobileSheetOpen}
        onOpenSheet={() => setMobileSheetOpen(true)}
        onCloseSheet={() => setMobileSheetOpen(false)}
      />
    </div>
  );
}
