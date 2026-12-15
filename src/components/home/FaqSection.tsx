import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { FAQ_ITEMS } from '../../data/studio';
import { FadeIn } from '../motion/FadeIn';
import { EDITORIAL_EASE, RevealText } from '../motion/RevealText';

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section id="faq" className="scroll-mt-20 border-b border-border-subtle bg-surface-muted">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Header */}
          <div className="lg:col-span-4">
            <FadeIn>
              <p className="font-mono text-xs text-brand-accent">05 · Pertanyaan Umum</p>
              <h2 className="mt-3 text-3xl font-medium tracking-[-0.025em] text-text-primary sm:text-4xl">
                <RevealText>Hal yang sering ditanyakan</RevealText>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-text-secondary">
                Jawaban singkat mengenai durasi pengerjaan, sistem pembayaran, kepemilikan aset,
                dan mekanisme kolaborasi bersama Veyora.
              </p>
            </FadeIn>
          </div>

          {/* Right Accordion */}
          <div className="lg:col-span-8">
            <div className="divide-y divide-border-subtle rounded-xl border border-border-subtle bg-surface-base">
              {FAQ_ITEMS.map((item) => {
                const isOpen = openId === item.id;
                return (
                  <div key={item.id} className="px-5 sm:px-6">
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
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border-subtle text-brand-accent transition-transform duration-300 ${
                          isOpen ? 'rotate-45 bg-surface-muted text-text-primary' : 'rotate-0'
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
                          <p className="pb-6 pr-8 text-sm leading-relaxed text-text-secondary">
                            {item.answer}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
