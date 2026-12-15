import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { EDITORIAL_EASE } from './RevealText';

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
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, delay, ease: EDITORIAL_EASE }}
    >
      {children}
    </motion.div>
  );
}
