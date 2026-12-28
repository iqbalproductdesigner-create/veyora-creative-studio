import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, CalendarClock, Check, MapPin } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { EDITORIAL_EASE, RevealText } from '../motion/RevealText';

function formatCompactRupiah(amount: number): string {
  if (amount >= 1_000_000) {
    const millions = amount / 1_000_000;
    const formatted = Number.isInteger(millions)
      ? String(millions)
      : String(millions).replace('.', ',');
    return `Rp${formatted} jt`;
  }
  return `Rp${Math.round(amount / 1_000)} rb`;
}

export function ServicesSection() {
  const { services, studio } = useCms();
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <section
      id="layanan"
      data-nav-theme="light"
      className="scroll-mt-20 border-b border-border-subtle bg-surface-muted"
    >
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="inline-flex items-center rounded-full border border-border-subtle bg-surface-base px-3 py-1 font-mono text-xs text-brand-accent">
              03 · Layanan Kami
            </p>
            <h2 className="mt-4 text-3xl font-medium tracking-[-0.025em] text-text-primary sm:text-4xl">
              <RevealText>Tiga pilar layanan dengan paket transparan</RevealText>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-[1.5] text-text-secondary md:text-right">
            Pilih bidang yang Anda butuhkan untuk melihat rincian level paket, estimasi waktu,
            serta simulasi biaya dengan add-on pendukung.
          </p>
        </div>

        {/* 3 Pillars Grid — top padding reserves space for hover dark top bar without layout shift */}
        <div className="mt-8 grid grid-cols-1 gap-8 pt-8 lg:grid-cols-3 lg:gap-6">
          {services.map((service, idx) => {
            const isActive = activeSlug === service.slug;
            const startingPrice = service.startingPriceLabel.replace(/^Mulai dari\s+/i, '');
            const minDuration = service.tiers[0]?.duration ?? 'Fleksibel';
            const cardDelay = idx * 0.12;
            const initialRotate = idx === 0 ? -1.8 : idx === 2 ? 1.8 : 0;
            const initialY = idx === 1 ? 52 : 44;

            return (
              <motion.div
                key={service.slug}
                initial={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : {
                        opacity: 0,
                        y: initialY,
                        scale: 0.95,
                        rotate: initialRotate,
                      }
                }
                whileInView={{
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  rotate: 0,
                }}
                viewport={{ once: true, amount: 0.18 }}
                transition={{
                  duration: 0.72,
                  delay: prefersReducedMotion ? 0 : cardDelay,
                  ease: EDITORIAL_EASE,
                }}
                onMouseEnter={() => setActiveSlug(service.slug)}
                onMouseLeave={() => setActiveSlug((prev) => (prev === service.slug ? null : prev))}
                onFocus={() => setActiveSlug(service.slug)}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    setActiveSlug((prev) => (prev === service.slug ? null : prev));
                  }
                }}
                className="relative h-full will-change-transform"
              >
                {/* Hover-Triggered Dark Outer Frame + Top Header Bar (Ref 1 Interaction) */}
                <motion.div
                  aria-hidden="true"
                  initial={false}
                  animate={{
                    opacity: isActive ? 1 : 0,
                    y: prefersReducedMotion ? 0 : isActive ? 0 : 12,
                    scale: prefersReducedMotion ? 1 : isActive ? 1 : 0.985,
                  }}
                  transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                  className="pointer-events-none absolute -inset-[2px] -top-9 z-0 flex flex-col rounded-[22px] bg-brand-primary shadow-[0_20px_48px_rgba(11,11,13,0.14)]"
                >
                  <div className="flex h-9 items-center justify-center gap-2 px-4 text-[11px] font-medium tracking-[0.04em] text-text-on-dark">
                    <span className="font-mono tabular-nums text-text-on-dark-secondary">
                      {service.index}
                    </span>
                    <span aria-hidden="true" className="text-white/35">
                      ·
                    </span>
                    <span>{service.shortName}</span>
                  </div>
                </motion.div>

                {/* Main Card Surface — 2-Zone Layout (Ref 2 Structure in Veyora Monochrome Theme) */}
                <motion.article
                  initial={false}
                  animate={{
                    y: prefersReducedMotion ? 0 : isActive ? -2 : 0,
                  }}
                  transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                  className={`relative z-10 flex h-full flex-col rounded-[20px] border bg-surface-base p-2 transition-colors duration-200 ${
                    isActive ? 'border-transparent' : 'border-border-subtle'
                  }`}
                >
                  {/* Top Inset Zone: Identity, Summary, Hero Price & Pill CTA */}
                  <div className="rounded-[14px] border border-border-subtle bg-surface-muted p-5 sm:p-6">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs tabular-nums text-brand-accent">
                        Pilar {service.index}
                      </span>
                      <span className="font-mono text-[11px] tabular-nums text-brand-accent">
                        {service.tiers.length} Level Paket
                      </span>
                    </div>

                    <h3 className="mt-3 text-xl font-medium tracking-[-0.02em] text-text-primary">
                      {service.name}
                    </h3>

                    <p className="mt-2 text-sm leading-[1.5] text-text-secondary">
                      {service.homeSummary}
                    </p>

                    {/* Starting Price with Masked Editorial Reveal */}
                    <div className="mt-6">
                      <div className="overflow-hidden">
                        <motion.div
                          initial={prefersReducedMotion ? { y: 0, opacity: 1 } : { y: '100%', opacity: 0 }}
                          whileInView={{ y: '0%', opacity: 1 }}
                          viewport={{ once: true, amount: 0.2 }}
                          transition={{
                            duration: 0.6,
                            delay: prefersReducedMotion ? 0 : cardDelay + 0.16,
                            ease: EDITORIAL_EASE,
                          }}
                          className="flex items-baseline gap-1.5"
                        >
                          <span className="text-3xl font-semibold tracking-[-0.03em] tabular-nums text-text-primary">
                            {startingPrice}
                          </span>
                          <span className="text-xs text-text-secondary">/ mulai dari</span>
                        </motion.div>
                      </div>
                      <p className="mt-1 font-mono text-[11px] tabular-nums text-brand-accent">
                        Estimasi mulai {minDuration}
                      </p>
                    </div>

                    {/* Full-Width Pill CTA with Circular Arrow Badge */}
                    <div className="mt-5">
                      <Link
                        to={`/layanan/${service.slug}`}
                        className="group/btn flex h-12 w-full items-center justify-between rounded-full bg-brand-primary pl-5 pr-1.5 text-sm font-medium text-text-on-dark transition-colors duration-200 hover:bg-brand-primary-hover active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
                      >
                        <span>Lihat Detail &amp; Paket</span>
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-base text-text-primary transition-transform duration-200 group-hover/btn:scale-105">
                          <ArrowUpRight
                            size={16}
                            strokeWidth={1.5}
                            className="transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
                          />
                        </span>
                      </Link>
                      <p className="mt-2.5 text-center text-[11px] text-brand-accent">
                        Termasuk simulasi paket &amp; add-on
                      </p>
                    </div>
                  </div>

                  {/* Bottom Zone: Structured Tiers & Standards Checklist */}
                  <div className="flex flex-1 flex-col justify-between px-4 pt-5 pb-4 sm:px-5 sm:pb-5">
                    <div>
                      <p className="text-xs font-medium text-text-primary">Pilihan Level Paket</p>
                      <ul className="mt-3.5 space-y-2.5">
                        {service.tiers.map((tier, tierIdx) => (
                          <motion.li
                            key={tier.id}
                            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.2 }}
                            transition={{
                              duration: 0.45,
                              delay: prefersReducedMotion ? 0 : cardDelay + 0.22 + tierIdx * 0.05,
                              ease: EDITORIAL_EASE,
                            }}
                            className="flex items-center justify-between gap-3 text-sm"
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-brand-primary text-text-on-dark">
                                <Check size={10} strokeWidth={2.25} />
                              </span>
                              <span className="text-text-primary">{tier.name}</span>
                              <span className="font-mono text-[11px] tabular-nums text-brand-accent">
                                · {tier.duration}
                              </span>
                            </div>
                            <span className="font-mono text-xs font-medium tabular-nums text-text-primary">
                              {formatCompactRupiah(tier.price)}
                            </span>
                          </motion.li>
                        ))}
                      </ul>

                      {/* Key Quality Highlights */}
                      <ul className="mt-4 space-y-2 border-t border-border-subtle pt-4">
                        {service.qualityStandards.slice(0, 2).map((standard) => (
                          <li
                            key={standard}
                            className="flex items-start gap-2.5 text-xs leading-[1.5] text-text-secondary"
                          >
                            <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-border-subtle bg-surface-muted text-text-primary">
                              <Check size={10} strokeWidth={2} />
                            </span>
                            <span>{standard}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </motion.article>
              </motion.div>
            );
          })}
        </div>

        {/* Offline Consultation Coverage Strip */}
        <div className="mt-10 rounded-2xl border border-border-subtle bg-surface-base p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-surface-muted text-text-primary">
                <MapPin size={18} strokeWidth={1.5} />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-text-primary">
                    Tersedia Konsultasi Offline (Tatap Muka)
                  </h3>
                  <span className="rounded-md border border-border-subtle bg-surface-muted px-2 py-0.5 font-mono text-[11px] text-brand-accent">
                    By Appointment
                  </span>
                </div>
                <p className="mt-1 text-xs leading-[1.55] text-text-secondary sm:text-sm">
                  Selain layanan remote seluruh Indonesia, diskusi tatap muka tersedia khusus di{' '}
                  {studio.offlineConsultation.cities.length} kota berikut dengan pengajuan jadwal
                  &amp; konfirmasi langsung oleh PIC area:
                </p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {studio.offlineConsultation.cities.map((city) => (
                    <li
                      key={city}
                      className="rounded-md border border-border-subtle bg-surface-muted px-2.5 py-1 text-xs font-medium text-text-primary"
                    >
                      {city}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="shrink-0">
              <Link
                to="/konsultasi"
                className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-primary px-5 text-sm font-medium text-text-on-dark transition-colors duration-200 hover:bg-brand-primary-hover active:scale-[0.99] lg:w-auto"
              >
                <CalendarClock size={16} strokeWidth={1.5} />
                <span>Cek Jadwal &amp; Ajukan</span>
                <ArrowRight
                  size={15}
                  strokeWidth={1.5}
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </Link>
            </div>
          </div>
        </div>

        <p className="mt-5 text-xs text-text-secondary">
          Harga final menyesuaikan ruang lingkup dan kebutuhan proyek.
        </p>
      </div>
    </section>
  );
}
