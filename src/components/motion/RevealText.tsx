import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { EDITORIAL_EASE, MOTION_DURATION } from '../../lib/motion';

export { EDITORIAL_EASE };

interface RevealTextProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  immediate?: boolean;
}

export function RevealText({
  children,
  delay = 0,
  className = '',
  immediate = false,
}: RevealTextProps) {
  const containerRef = useRef<HTMLSpanElement>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const isInView = useInView(containerRef, { once: true, amount: 0.06 });
  const [fallbackVisible, setFallbackVisible] = useState(immediate);

  useEffect(() => {
    if (immediate || isInView || fallbackVisible) return;

    const checkPassedOrVisible = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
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

  const shouldReveal = prefersReducedMotion || immediate || isInView || fallbackVisible;

  return (
    <span ref={containerRef} className={`block overflow-hidden pb-1 ${className}`}>
      <motion.span
        className="block"
        initial={prefersReducedMotion ? { y: '0%', opacity: 1 } : { y: '100%', opacity: 0 }}
        animate={shouldReveal ? { y: '0%', opacity: 1 } : { y: '100%', opacity: 0 }}
        transition={{
          duration: prefersReducedMotion ? 0 : MOTION_DURATION.editorial,
          delay: prefersReducedMotion ? 0 : delay,
          ease: EDITORIAL_EASE,
        }}
      >
        {children}
      </motion.span>
    </span>
  );
}
