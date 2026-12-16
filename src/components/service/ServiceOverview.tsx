import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check, Clock, Lock, ShieldCheck } from 'lucide-react';
import type { ServiceItem } from '../../data/services';
import { useCms } from '../../context/CmsContext';
import { formatRupiah } from '../../utils/format';
import { FadeIn } from '../motion/FadeIn';
import { RevealText } from '../motion/RevealText';

interface ServiceOverviewProps {
  service: ServiceItem;
  activeTierId: string;
}

export function ServiceOverview({ service, activeTierId }: ServiceOverviewProps) {
  const { studio } = useCms();

  return (
    <div className="space-y-12">
      {/* 1. Fiverr-Inspired Service Header + Studio Trust Row (Zero Images, Pure Typography) */}
      <header className="border-b border-border-subtle pb-8">
        <p className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-surface-muted px-3 py-1 font-mono text-xs text-brand-accent">
          <span className="tabular-nums">Layanan {service.index}</span>
          <span aria-hidden="true">·</span>
          <span>{service.startingPriceLabel}</span>
        </p>

        <h1 className="mt-4 text-3xl leading-[1.14] font-medium tracking-[-0.03em] text-text-primary sm:text-4xl">
          <RevealText immediate>{service.name}</RevealText>
        </h1>

        <p className="mt-3 text-base font-medium text-brand-accent sm:text-lg">
          {service.headline}
        </p>

        {/* Compact Trust Bar (Fiverr Seller Identity Rhythm in Veyora Monochrome) */}
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-xl border border-border-subtle bg-surface-muted/70 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-primary font-mono text-[11px] font-medium text-text-on-dark"
            >
              MI
            </span>
            <div>
              <p className="text-xs font-semibold text-text-primary">{studio.founder.name}</p>
              <p className="text-[11px] text-text-secondary">{studio.founder.role}</p>
            </div>
          </div>

          <span aria-hidden="true" className="hidden h-5 w-px bg-border-subtle sm:block" />

          <div className="flex flex-wrap items-center gap-3 text-xs text-text-secondary">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck size={14} strokeWidth={1.5} className="text-text-primary" />
              <span>4+ Thn Enterprise UI/UX</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tabular-nums">
              <Clock size={13} strokeWidth={1.5} className="text-text-primary" />
              <span>Mulai {service.tiers[0]?.duration}</span>
            </span>
          </div>
        </div>
      </header>

      {/* 2. Tentang Layanan & Cocok Untuk Siapa */}
      <FadeIn>
        <section aria-labelledby="about-service-heading">
          <h2
            id="about-service-heading"
            className="text-lg font-semibold tracking-[-0.015em] text-text-primary"
          >
            Tentang layanan ini
          </h2>
          <p className="mt-3 text-sm leading-[1.65] text-text-secondary sm:text-[15px]">
            {service.outcomeDescription}
          </p>

          <div className="mt-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-brand-accent">
              Cocok untuk siapa
            </p>
            <ul className="mt-3 space-y-2.5">
              {service.idealFor.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 rounded-xl border border-border-subtle bg-surface-muted/60 px-4 py-3 text-sm leading-[1.5] text-text-primary"
                >
                  <Check
                    size={16}
                    strokeWidth={1.5}
                    className="mt-0.5 shrink-0 text-brand-primary"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </FadeIn>

      {/* 3. Pure Read-Only Comparison Table (Zero Redundant Actions) */}
      <FadeIn>
        <section
          aria-labelledby="compare-packages-heading"
          className="border-t border-border-subtle pt-10"
        >
          <h2
            id="compare-packages-heading"
            className="text-lg font-semibold tracking-[-0.015em] text-text-primary"
          >
            Perbandingan level paket
          </h2>
          <p className="mt-1 text-xs text-text-secondary">
            Ringkasan perbedaan harga, estimasi waktu, dan cakupan hasil antar paket.
          </p>

          <div className="mt-5 overflow-x-auto rounded-xl border border-border-subtle bg-surface-base">
            <table className="pointer-events-none w-full min-w-[540px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border-subtle bg-surface-muted/70 text-xs">
                  <th className="w-[22%] py-3.5 pr-3 pl-4 font-medium text-text-secondary">
                    Aspek
                  </th>
                  {service.tiers.map((tier) => {
                    const isActive = tier.id === activeTierId;
                    return (
                      <th
                        key={tier.id}
                        className={`w-[26%] px-3.5 py-3.5 font-semibold ${
                          isActive
                            ? 'bg-surface-muted text-text-primary'
                            : 'text-text-primary'
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span>{tier.name}</span>
                          {isActive && (
                            <span className="h-1.5 w-1.5 rounded-full bg-brand-primary" />
                          )}
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>

              <tbody className="divide-y divide-border-subtle text-xs">
                {/* Harga */}
                <tr>
                  <th
                    scope="row"
                    className="py-3.5 pr-3 pl-4 font-medium text-text-secondary"
                  >
                    Harga
                  </th>
                  {service.tiers.map((tier) => (
                    <td
                      key={tier.id}
                      className={`px-3.5 py-3.5 font-mono text-sm font-semibold tabular-nums text-text-primary ${
                        tier.id === activeTierId ? 'bg-surface-muted/40' : ''
                      }`}
                    >
                      {formatRupiah(tier.price)}
                    </td>
                  ))}
                </tr>

                {/* Estimasi */}
                <tr>
                  <th
                    scope="row"
                    className="py-3.5 pr-3 pl-4 font-medium text-text-secondary"
                  >
                    Estimasi
                  </th>
                  {service.tiers.map((tier) => (
                    <td
                      key={tier.id}
                      className={`px-3.5 py-3.5 font-mono tabular-nums text-text-secondary ${
                        tier.id === activeTierId ? 'bg-surface-muted/40 text-text-primary' : ''
                      }`}
                    >
                      {tier.duration}
                    </td>
                  ))}
                </tr>

                {/* Fokus */}
                <tr>
                  <th
                    scope="row"
                    className="align-top py-3.5 pr-3 pl-4 font-medium text-text-secondary"
                  >
                    Fokus
                  </th>
                  {service.tiers.map((tier) => (
                    <td
                      key={tier.id}
                      className={`align-top px-3.5 py-3.5 leading-[1.5] text-text-secondary ${
                        tier.id === activeTierId ? 'bg-surface-muted/40' : ''
                      }`}
                    >
                      {tier.summary}
                    </td>
                  ))}
                </tr>

                {/* Cakupan Utama */}
                <tr>
                  <th
                    scope="row"
                    className="align-top py-3.5 pr-3 pl-4 font-medium text-text-secondary"
                  >
                    Cakupan
                  </th>
                  {service.tiers.map((tier) => (
                    <td
                      key={tier.id}
                      className={`align-top px-3.5 py-3.5 ${
                        tier.id === activeTierId ? 'bg-surface-muted/40' : ''
                      }`}
                    >
                      <ul className="space-y-1.5">
                        {tier.deliverables.map((deliv) => (
                          <li
                            key={deliv}
                            className="flex items-start gap-1.5 text-[11px] leading-[1.45] text-text-secondary"
                          >
                            <Check
                              size={12}
                              strokeWidth={2}
                              className="mt-0.5 shrink-0 text-text-primary"
                            />
                            <span>{deliv}</span>
                          </li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </FadeIn>

      {/* 4. Standar Kualitas & Deliverables */}
      <FadeIn>
        <section aria-labelledby="quality-heading" className="border-t border-border-subtle pt-10">
          <h2
            id="quality-heading"
            className="text-lg font-semibold tracking-[-0.015em] text-text-primary"
          >
            Standar kualitas &amp; hasil akhir
          </h2>
          <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {service.qualityStandards.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 rounded-xl border border-border-subtle bg-surface-base p-4 text-sm leading-[1.5] text-text-secondary"
              >
                <Check
                  size={16}
                  strokeWidth={1.5}
                  className="mt-0.5 shrink-0 text-brand-primary"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </FadeIn>

      {/* 5. Alur Pengerjaan Singkat */}
      <FadeIn>
        <section
          aria-labelledby="mini-process-heading"
          className="border-t border-border-subtle pt-10"
        >
          <h2
            id="mini-process-heading"
            className="text-lg font-semibold tracking-[-0.015em] text-text-primary"
          >
            Alur pengerjaan singkat
          </h2>
          <ol className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {service.miniProcess.map((item, idx) => (
              <li
                key={item.step}
                className="rounded-xl border border-border-subtle bg-surface-muted/70 p-4"
              >
                <span className="font-mono text-xs tabular-nums text-brand-accent">
                  0{idx + 1}
                </span>
                <h3 className="mt-2 text-sm font-semibold text-text-primary">{item.step}</h3>
                <p className="mt-1.5 text-xs leading-[1.5] text-text-secondary">{item.detail}</p>
              </li>
            ))}
          </ol>
        </section>
      </FadeIn>
    </div>
  );
}

export function RelevantWorksSection({ service }: { service: ServiceItem }) {
  const { works } = useCms();
  const relevantWorks = works.filter((work) => work.relatedServices.includes(service.slug));

  if (relevantWorks.length === 0) return null;

  return (
    <FadeIn>
      <section
        aria-labelledby="relevant-works-heading"
        className="border-t border-border-subtle pt-10"
      >
        <h2
          id="relevant-works-heading"
          className="text-lg font-semibold tracking-[-0.015em] text-text-primary"
        >
          Studi kasus relevan
        </h2>
        <div className="mt-4 space-y-3">
          {relevantWorks.map((work) => (
            <article
              key={work.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-border-subtle bg-surface-base p-5 transition-colors hover:border-brand-accent sm:flex-row sm:items-center"
            >
              <div className="max-w-lg">
                <p className="font-mono text-[11px] text-brand-accent">
                  {work.index} · {work.category}
                </p>
                <h3 className="mt-1 text-base font-medium text-text-primary">{work.title}</h3>
                <p className="mt-1 text-xs leading-[1.55] text-text-secondary sm:text-sm">
                  {work.summary}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <Link
                  to={`/karya/${work.id}`}
                  className="group inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand-primary px-3.5 text-xs font-medium text-text-on-dark transition-colors hover:bg-brand-primary-hover"
                >
                  <span>Studi Kasus</span>
                  <ArrowRight
                    size={13}
                    strokeWidth={1.5}
                    className="transition-transform group-hover:translate-x-0.5"
                  />
                </Link>
                {work.liveUrl ? (
                  <a
                    href={work.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex h-9 items-center gap-1 rounded-lg border border-border-subtle px-3 text-xs font-medium text-text-primary transition-colors hover:border-brand-primary"
                  >
                    <span>Demo</span>
                    <ArrowUpRight size={13} strokeWidth={1.5} />
                  </a>
                ) : (
                  <span className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-subtle bg-surface-muted px-3 text-[11px] text-text-secondary">
                    <Lock size={12} strokeWidth={1.5} className="text-brand-accent" />
                    <span>By Request</span>
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </FadeIn>
  );
}
