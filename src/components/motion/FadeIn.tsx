import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { EDITORIAL_EASE, MOTION_DURATION, MOTION_VIEWPORT } from '../../lib/motion';

interface FadeInProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}

export function FadeIn({ children, delay = 0, y = 18, className = '' }: FadeInProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={MOTION_VIEWPORT}
      transition={{ duration: MOTION_DURATION.editorial, delay, ease: EDITORIAL_EASE }}
    >
      {children}
    </motion.div>
  );
}
