import { useRef, type ReactNode } from 'react';
import { motion, useInView } from 'framer-motion';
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
  const isInView = useInView(containerRef, { once: true, amount: 0.1 });
  const shouldReveal = immediate || isInView;

  return (
    <span ref={containerRef} className={`block overflow-hidden pb-1 ${className}`}>
      <motion.span
        className="block"
        initial={{ y: '100%', opacity: 0 }}
        animate={shouldReveal ? { y: '0%', opacity: 1 } : { y: '100%', opacity: 0 }}
        transition={{ duration: MOTION_DURATION.editorial, delay, ease: EDITORIAL_EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}
