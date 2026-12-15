import { useRef, type ReactNode } from 'react';
import { motion, useInView } from 'framer-motion';

export const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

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
        transition={{ duration: 0.72, delay, ease: EDITORIAL_EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}
