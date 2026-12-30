import { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { useCms } from '../../context/CmsContext';
import { RevealText } from '../motion/RevealText';
import { WorkStackCard } from './WorkStackCard';

interface SelectedWorksSectionProps {
  stageProgress?: MotionValue<number>;
}

export function SelectedWorksSection({ stageProgress }: SelectedWorksSectionProps = {}) {
  const { works } = useCms();
  const stackRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { scrollYProgress } = useScroll({
    target: stackRef,
    offset: ['start start', 'end end'],
  });

  const activeStage = stageProgress ?? scrollYProgress;
  const shouldAnimateStage = Boolean(stageProgress) && !prefersReducedMotion;

  // Option 2: Bottom-Up Diagonal Sweep via clip-path polygon (flattens as section enters)
  const stageClipPath = useTransform(
    activeStage,
    [0, 1],
    [
      'polygon(0px 180px, 100% 24px, 100% 100%, 0px 100%)',
      'polygon(0px 0px, 100% 0px, 100% 100%, 0px 100%)',
    ]
  );
  const headerY = useTransform(activeStage, [0, 1], [40, 0]);
  const headerOpacity = useTransform(activeStage, [0, 0.75], [0.25, 1]);

  const totalWorks = works.length;

  return (
    <section
      id="karya"
      data-nav-theme="light"
      className={`relative z-10 scroll-mt-20 border-b border-border-subtle text-text-primary ${
        shouldAnimateStage ? 'bg-transparent' : 'bg-surface-base'
      }`}
    >
      {/* Diagonal Clip-Path White Curtain Backdrop (keeps sibling sticky cards working cleanly) */}
      <motion.div
        aria-hidden="true"
        style={shouldAnimateStage ? { clipPath: stageClipPath } : undefined}
        className="pointer-events-none absolute inset-0 z-0 bg-surface-base will-change-[clip-path]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        {/* Section Header riding the diagonal sweep */}
        <motion.div
          style={
            shouldAnimateStage
              ? {
                  y: headerY,
                  opacity: headerOpacity,
                }
              : undefined
          }
          className="flex flex-col justify-between gap-6 border-b border-border-subtle pb-10 md:flex-row md:items-end will-change-transform"
        >
          <div>
            <p className="inline-flex items-center rounded-full border border-border-subtle bg-surface-muted px-3.5 py-1 text-xs font-medium text-brand-accent">
              Karya Pilihan
            </p>
            <h2 className="mt-4 text-3xl font-medium tracking-[-0.025em] text-text-primary sm:text-4xl">
              <RevealText>
                <span className="text-brand-accent">Studi kasus &amp;</span> implementasi nyata
              </RevealText>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-[1.5] text-text-secondary md:text-right">
            Setiap proyek berangkat dari hambatan bisnis yang konkret, lalu diterjemahkan menjadi
            antarmuka yang jelas dan siap dipakai pengguna.
          </p>
        </motion.div>

        {/* Sticky Stacking Parallax Works List */}
        <div ref={stackRef} className="relative mt-12 lg:mt-16 lg:pb-12">
          {works.map((work, index) => {
            const targetScale = 1 - (totalWorks - 1 - index) * 0.035;
            return (
              <WorkStackCard
                key={work.id}
                work={work}
                index={index}
                total={totalWorks}
                sectionProgress={scrollYProgress}
                range={[index / totalWorks, 1]}
                targetScale={targetScale}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
