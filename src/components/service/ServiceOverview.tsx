import { ArrowUpRight, Check, Lock } from 'lucide-react';
import type { ServiceItem } from '../../data/services';
import { SELECTED_WORKS } from '../../data/works';
import { FadeIn } from '../motion/FadeIn';
import { RevealText } from '../motion/RevealText';

interface ServiceOverviewProps {
  service: ServiceItem;
}

export function ServiceOverview({ service }: ServiceOverviewProps) {
  const relevantWorks = SELECTED_WORKS.filter((work) =>
    work.relatedServices.includes(service.slug)
  );

  return (
    <div className="space-y-12">
      {/* Header */}
      <header className="border-b border-border-subtle pb-10">
        <p className="font-mono text-xs text-brand-accent">
          Layanan {service.index} · {service.startingPriceLabel}
        </p>
        <h1 className="mt-3 text-3xl font-medium leading-[1.15] tracking-[-0.025em] text-text-primary sm:text-4xl">
          <RevealText immediate>{service.name}</RevealText>
        </h1>
        <p className="mt-3 text-lg font-medium text-brand-accent">{service.headline}</p>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-text-secondary">
          {service.outcomeDescription}
        </p>
      </header>

      {/* Cocok untuk siapa */}
      <FadeIn>
        <section aria-labelledby="ideal-for-heading">
          <h2 id="ideal-for-heading" className="text-lg font-medium tracking-[-0.015em] text-text-primary">
            Cocok untuk siapa
          </h2>
          <ul className="mt-4 space-y-3">
            {service.idealFor.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 rounded-lg border border-border-subtle bg-surface-muted px-4 py-3.5 text-sm leading-relaxed text-text-primary"
              >
                <Check size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-brand-accent" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </FadeIn>

      {/* Standar Kualitas & Deliverables */}
      <FadeIn>
        <section aria-labelledby="quality-heading" className="border-t border-border-subtle pt-10">
          <h2 id="quality-heading" className="text-lg font-medium tracking-[-0.015em] text-text-primary">
            Standar kualitas &amp; hasil akhir
          </h2>
          <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {service.qualityStandards.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 rounded-lg border border-border-subtle bg-surface-base p-4 text-sm leading-relaxed text-text-secondary"
              >
                <Check size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-brand-primary" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </FadeIn>

      {/* Alur Pengerjaan Singkat */}
      <FadeIn>
        <section aria-labelledby="mini-process-heading" className="border-t border-border-subtle pt-10">
          <h2 id="mini-process-heading" className="text-lg font-medium tracking-[-0.015em] text-text-primary">
            Alur pengerjaan singkat
          </h2>
          <ol className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {service.miniProcess.map((item, idx) => (
              <li
                key={item.step}
                className="rounded-xl border border-border-subtle bg-surface-muted p-4"
              >
                <span className="font-mono text-xs tabular-nums text-brand-accent">
                  0{idx + 1}
                </span>
                <h3 className="mt-2 text-sm font-medium text-text-primary">{item.step}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">{item.detail}</p>
              </li>
            ))}
          </ol>
        </section>
      </FadeIn>

      {/* Contoh Karya Relevan */}
      {relevantWorks.length > 0 && (
        <FadeIn>
          <section aria-labelledby="relevant-works-heading" className="border-t border-border-subtle pt-10">
            <h2 id="relevant-works-heading" className="text-lg font-medium tracking-[-0.015em] text-text-primary">
              Contoh karya relevan
            </h2>
            <div className="mt-4 space-y-4">
              {relevantWorks.map((work) => (
                <article
                  key={work.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-border-subtle bg-surface-base p-5 sm:flex-row sm:items-center"
                >
                  <div className="max-w-lg">
                    <p className="text-xs text-brand-accent">{work.category}</p>
                    <h3 className="mt-1 text-base font-medium text-text-primary">{work.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">
                      {work.solution}
                    </p>
                  </div>
                  <div className="shrink-0">
                    {work.liveUrl ? (
                      <a
                        href={work.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex h-10 items-center gap-1.5 rounded-lg border border-border-subtle px-3.5 text-xs font-medium text-text-primary transition-colors hover:border-brand-primary hover:bg-brand-primary hover:text-text-on-dark"
                      >
                        <span>Live Demo</span>
                        <ArrowUpRight
                          size={14}
                          strokeWidth={1.5}
                          className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                      </a>
                    ) : (
                      <span className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-subtle bg-surface-muted px-3 text-xs text-text-secondary">
                        <Lock size={13} strokeWidth={1.5} className="text-brand-accent" />
                        <span>{work.availabilityLabel}</span>
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        </FadeIn>
      )}
    </div>
  );
}
