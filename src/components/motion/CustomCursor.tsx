import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { EDITORIAL_EASE } from '../../lib/motion';

/**
 * Desktop-only subtle editorial cursor pill.
 * Automatically disabled on touch devices and prefers-reduced-motion.
 * Appears only when hovering elements with [data-cursor="<label>"].
 */
export function CustomCursor() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [enabled, setEnabled] = useState(false);
  const [cursorLabel, setCursorLabel] = useState<string | null>(null);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const springX = useSpring(mouseX, { stiffness: 420, damping: 34, mass: 0.22 });
  const springY = useSpring(mouseY, { stiffness: 420, damping: 34, mass: 0.22 });

  useEffect(() => {
    if (prefersReducedMotion) {
      setEnabled(false);
      return;
    }

    const media = window.matchMedia('(hover: hover) and (pointer: fine)');
    const syncMedia = () => setEnabled(media.matches);
    syncMedia();
    media.addEventListener('change', syncMedia);

    return () => media.removeEventListener('change', syncMedia);
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (!enabled) return;

    const handlePointerMove = (e: PointerEvent) => {
      mouseX.set(e.clientX + 16);
      mouseY.set(e.clientY + 16);

      const target = e.target as HTMLElement | null;
      const cursorEl = target?.closest<HTMLElement>('[data-cursor]');
      const label = cursorEl?.dataset.cursor ?? null;
      setCursorLabel((prev) => (prev === label ? prev : label));
    };

    const handleWindowLeave = () => {
      setCursorLabel(null);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('blur', handleWindowLeave);
    document.addEventListener('mouseleave', handleWindowLeave);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('blur', handleWindowLeave);
      document.removeEventListener('mouseleave', handleWindowLeave);
    };
  }, [enabled, mouseX, mouseY]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ x: springX, y: springY }}
      className="pointer-events-none fixed top-0 left-0 z-[60] hidden md:block will-change-transform"
    >
      <AnimatePresence>
        {cursorLabel && (
          <motion.div
            key={cursorLabel}
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.88 }}
            transition={{ duration: 0.18, ease: EDITORIAL_EASE }}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0B0B0D]/92 px-3 py-1.5 text-xs font-medium text-white shadow-[0_8px_24px_rgba(11,11,13,0.22)] backdrop-blur-md"
          >
            <span>{cursorLabel}</span>
            <ArrowUpRight size={13} strokeWidth={1.5} className="text-white/75" />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
