import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, type MotionValue } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import {
  EDITORIAL_EASE,
  MOTION_DURATION,
  MOTION_STAGGER,
  MOTION_VIEWPORT,
} from '../../lib/motion';
import { FadeIn } from '../motion/FadeIn';
import { RevealText } from '../motion/RevealText';

interface FaqSectionProps {
  contentOpacity?: MotionValue<number>;
  contentScale?: MotionValue<number>;
  contentY?: MotionValue<number>;
}

export function FaqSection({
  contentOpacity,
  contentScale,
  contentY,
}: FaqSectionProps = {}) {
  const { faqItems } = useCms();
  const [openId, setOpenId] = useState<string | null>(faqItems[0]?.id ?? null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section id="faq" data-nav-theme="light" className="scroll-mt-20 bg-surface-muted">
      <motion.div
        style={
          prefersReducedMotion || (!contentOpacity && !contentScale && !contentY)
            ? undefined
            : {
                opacity: contentOpacity,
                scale: contentScale,
                y: contentY,
                transformOrigin: 'center bottom',
              }
        }
        className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28 will-change-transform"
      >
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Header */}
          <div className="lg:col-span-4">
            <FadeIn>
              <p className="inline-flex items-center rounded-full border border-border-subtle bg-surface-base px-3 py-1 font-mono text-xs text-brand-accent">
                05 · Pertanyaan Umum
              </p>
              <h2 className="mt-4 text-3xl font-medium tracking-[-0.025em] text-text-primary sm:text-4xl">
                <RevealText>Hal yang sering ditanyakan</RevealText>
              </h2>
              <p className="mt-4 text-sm leading-[1.5] text-text-secondary">
                Jawaban singkat mengenai durasi pengerjaan, sistem pembayaran, kepemilikan aset,
                dan mekanisme kolaborasi bersama Veyora.
              </p>
            </FadeIn>
          </div>

          {/* Right Accordion with Staggered Row Entrance */}
          <div className="lg:col-span-8">
            <div className="divide-y divide-border-subtle overflow-hidden rounded-2xl border border-border-subtle bg-surface-base">
              {faqItems.map((item, idx) => {
                const isOpen = openId === item.id;
                return (
                  <motion.div
                    key={item.id}
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={MOTION_VIEWPORT}
                    transition={{
                      duration: MOTION_DURATION.base,
                      delay: prefersReducedMotion ? 0 : idx * MOTION_STAGGER.tight,
                      ease: EDITORIAL_EASE,
                    }}
                    className="px-5 transition-colors duration-200 hover:bg-surface-muted/45 sm:px-6"
                  >
                    <button
                      type="button"
                      onClick={() => toggleItem(item.id)}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${item.id}`}
                      className="flex w-full items-center justify-between gap-4 py-5 text-left transition-colors duration-200 hover:text-brand-primary"
                    >
                      <span className="text-base font-medium text-text-primary">
                        {item.question}
                      </span>
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border-subtle text-brand-accent transition-[transform,background-color,border-color,color] duration-300 ${
                          isOpen
                            ? 'rotate-45 border-brand-primary bg-brand-primary text-text-on-dark'
                            : 'rotate-0 bg-surface-base'
                        }`}
                      >
                        <Plus size={16} strokeWidth={1.5} />
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={`faq-panel-${item.id}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                          className="overflow-hidden"
                        >
                          <p className="pb-6 pr-8 text-sm leading-[1.55] text-text-secondary">
                            {item.answer}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
