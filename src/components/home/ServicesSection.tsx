import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SERVICES } from '../../data/services';
import { FadeIn } from '../motion/FadeIn';
import { RevealText } from '../motion/RevealText';

export function ServicesSection() {
  return (
    <section id="layanan" className="scroll-mt-20 border-b border-border-subtle bg-surface-muted">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs text-brand-accent">03 · Layanan Kami</p>
            <h2 className="mt-3 text-3xl font-medium tracking-[-0.025em] text-text-primary sm:text-4xl">
              <RevealText>Tiga pilar layanan dengan paket transparan</RevealText>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-text-secondary">
            Pilih bidang yang Anda butuhkan untuk melihat rincian level paket, estimasi waktu,
            serta simulasi biaya dengan add-on pendukung.
          </p>
        </div>

        {/* 3 Pillars Grid */}
        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {SERVICES.map((service, idx) => (
            <FadeIn key={service.slug} delay={idx * 0.08}>
              <article className="group flex h-full flex-col justify-between rounded-xl border border-border-subtle bg-surface-base p-6 transition-colors duration-200 hover:border-brand-accent sm:p-8">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs tabular-nums text-brand-accent">
                      {service.index}
                    </span>
                    <span className="rounded-md border border-border-subtle bg-surface-muted px-2.5 py-1 text-xs font-medium tabular-nums text-text-primary">
                      {service.startingPriceLabel}
                    </span>
                  </div>

                  <h3 className="mt-6 text-xl font-medium tracking-[-0.015em] text-text-primary">
                    {service.name}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                    {service.homeSummary}
                  </p>

                  {/* Quick Tier Preview */}
                  <div className="mt-6 border-t border-border-subtle pt-5">
                    <p className="text-xs font-medium text-brand-accent">Pilihan Level Paket</p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {service.tiers.map((tier) => (
                        <span
                          key={tier.id}
                          className="rounded border border-border-subtle px-2.5 py-1 text-xs text-text-secondary"
                        >
                          {tier.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-8 pt-2">
                  <Link
                    to={`/layanan/${service.slug}`}
                    className="inline-flex h-11 w-full items-center justify-between rounded-lg bg-brand-primary px-4 text-sm font-medium text-text-on-dark transition-colors duration-200 hover:bg-brand-primary-hover"
                  >
                    <span>Lihat Detail &amp; Paket</span>
                    <ArrowRight
                      size={16}
                      strokeWidth={1.5}
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </Link>
                </div>
              </article>
            </FadeIn>
          ))}
        </div>

        <p className="mt-6 text-xs text-text-secondary">
          Harga final menyesuaikan ruang lingkup dan kebutuhan proyek.
        </p>
      </div>
    </section>
  );
}
