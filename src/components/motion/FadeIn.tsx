import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { EDITORIAL_EASE, MOTION_DURATION } from '../../lib/motion';

interface FadeInProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  immediate?: boolean;
}

export function FadeIn({
  children,
  delay = 0,
  y = 18,
  className = '',
  immediate = false,
}: FadeInProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const isInView = useInView(ref, { once: true, amount: 0.08 });
  const [fallbackVisible, setFallbackVisible] = useState(immediate);

  useEffect(() => {
    if (immediate || isInView || fallbackVisible) return;

    const checkPassedOrVisible = () => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      // If element is already above viewport or inside viewport, guarantee visibility
      if (rect.top < window.innerHeight * 0.98) {
        setFallbackVisible(true);
      }
    };

    checkPassedOrVisible();
    window.addEventListener('scroll', checkPassedOrVisible, { passive: true });
    const safetyTimer = window.setTimeout(checkPassedOrVisible, 600);

    return () => {
      window.removeEventListener('scroll', checkPassedOrVisible);
      window.clearTimeout(safetyTimer);
    };
  }, [immediate, isInView, fallbackVisible]);

  const isVisible = prefersReducedMotion || immediate || isInView || fallbackVisible;

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      animate={isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={{
        duration: prefersReducedMotion ? 0 : MOTION_DURATION.editorial,
        delay: prefersReducedMotion ? 0 : delay,
        ease: EDITORIAL_EASE,
      }}
    >
      {children}
    </motion.div>
  );
}
