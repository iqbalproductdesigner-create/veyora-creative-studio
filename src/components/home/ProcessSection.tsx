import { motion, useReducedMotion } from 'framer-motion';
import { Compass, Handshake, PenTool, Rocket, Target } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import {
  EDITORIAL_EASE,
  MOTION_DURATION,
  MOTION_STAGGER,
  MOTION_VIEWPORT,
} from '../../lib/motion';
import { RevealText } from '../motion/RevealText';

const STEP_ICONS = [Compass, Target, PenTool, Rocket, Handshake] as const;

export function ProcessSection() {
  const { processSteps } = useCms();
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <section
      id="proses"
      data-nav-theme="light"
      className="scroll-mt-20 border-b border-border-subtle bg-surface-base"
    >
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        {/* Centered Editorial Header */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center rounded-full border border-border-subtle bg-surface-muted px-3.5 py-1 font-mono text-xs text-brand-accent">
            04 · Alur Kerja
          </p>
          <h2 className="mt-4 text-3xl font-medium tracking-[-0.025em] text-text-primary sm:text-4xl">
            <RevealText>
              <span className="text-brand-accent">Proses Kerja,</span> Lebih Terukur
            </RevealText>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-[1.5] text-text-secondary">
            Setiap tahap memiliki keluaran yang jelas dan sesi review singkat agar Anda selalu tahu
            progres proyek tanpa proses yang berbelit.
          </p>
        </div>

        {/* 3 + 2 Bento Grid */}
        <ol className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:mt-16 lg:grid-cols-6">
          {processSteps.map((step, idx) => {
            const Icon = STEP_ICONS[idx] ?? Compass;
            const spanClass =
              idx < 3
                ? 'lg:col-span-2'
                : idx === 4
                  ? 'md:col-span-2 lg:col-span-3'
                  : 'lg:col-span-3';

            return (
              <motion.li
                key={step.number}
                initial={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : { opacity: 0, y: 28, scale: 0.98 }
                }
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={MOTION_VIEWPORT}
                transition={{
                  duration: MOTION_DURATION.base,
                  delay: prefersReducedMotion ? 0 : idx * MOTION_STAGGER.base,
                  ease: EDITORIAL_EASE,
                }}
                className={`${spanClass} will-change-transform`}
              >
                <article className="group flex h-full flex-col justify-between rounded-2xl border border-border-subtle bg-surface-base p-6 transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-brand-primary/35 sm:p-7">
                  <div>
                    {/* Top Row: Icon Box + Step Number & Duration */}
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border-subtle bg-surface-muted text-text-primary transition-colors duration-200 group-hover:border-brand-primary group-hover:bg-brand-primary group-hover:text-text-on-dark">
                        <Icon size={18} strokeWidth={1.5} />
                      </div>
                      <span className="font-mono text-xs tabular-nums text-brand-accent">
                        {step.number} · {step.duration}
                      </span>
                    </div>

                    {/* Step Title */}
                    <h3 className="mt-5 text-lg font-semibold tracking-[-0.015em] text-text-primary">
                      {step.title}
                    </h3>

                    {/* Hairline Divider */}
                    <div className="my-5 border-t border-border-subtle" />

                    {/* Description */}
                    <p className="text-sm leading-[1.55] text-text-secondary">
                      {step.description}
                    </p>
                  </div>

                  {/* Deliverable Tags */}
                  <ul className="mt-6 flex flex-wrap gap-2">
                    {step.tags.map((tag) => (
                      <li
                        key={tag}
                        className="rounded-md border border-border-subtle bg-surface-muted/70 px-2.5 py-1 text-xs text-text-secondary"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>
                </article>
              </motion.li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
