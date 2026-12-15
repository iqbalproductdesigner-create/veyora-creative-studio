import { PROCESS_STEPS } from '../../data/studio';
import { FadeIn } from '../motion/FadeIn';
import { RevealText } from '../motion/RevealText';

export function ProcessSection() {
  return (
    <section id="proses" className="scroll-mt-20 border-b border-border-subtle bg-surface-base">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="flex flex-col justify-between gap-6 border-b border-border-subtle pb-10 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs text-brand-accent">04 · Alur Kerja</p>
            <h2 className="mt-3 text-3xl font-medium tracking-[-0.025em] text-text-primary sm:text-4xl">
              <RevealText>Lima tahap kerja yang terukur</RevealText>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-text-secondary">
            Setiap tahap memiliki keluaran yang jelas dan sesi review singkat agar Anda selalu tahu
            progres proyek tanpa proses yang berbelit.
          </p>
        </div>

        <ol className="divide-y divide-border-subtle">
          {PROCESS_STEPS.map((step, idx) => (
            <li key={step.number} className="py-8 sm:py-10">
              <FadeIn delay={idx * 0.05}>
                <div className="grid grid-cols-1 items-baseline gap-4 md:grid-cols-12 md:gap-8">
                  <div className="flex items-baseline justify-between md:col-span-2">
                    <span className="font-mono text-3xl font-medium tracking-[-0.03em] tabular-nums text-brand-accent sm:text-4xl">
                      {step.number}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-text-secondary md:hidden">
                      {step.duration}
                    </span>
                  </div>

                  <div className="md:col-span-4">
                    <h3 className="text-xl font-medium tracking-[-0.015em] text-text-primary">
                      {step.title}
                    </h3>
                  </div>

                  <div className="md:col-span-4">
                    <p className="text-sm leading-relaxed text-text-secondary">
                      {step.description}
                    </p>
                  </div>

                  <div className="hidden text-right md:col-span-2 md:block">
                    <span className="inline-block rounded-md border border-border-subtle bg-surface-muted px-2.5 py-1 font-mono text-xs tabular-nums text-text-secondary">
                      {step.duration}
                    </span>
                  </div>
                </div>
              </FadeIn>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
