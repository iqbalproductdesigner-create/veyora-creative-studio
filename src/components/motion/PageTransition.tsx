import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { EDITORIAL_EASE } from '../../lib/motion';

interface PageTransitionProps {
  children: ReactNode;
}

export function PageTransition({ children }: PageTransitionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  if (prefersReducedMotion) {
    return <>{children}</>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{
        opacity: 1,
        y: 0,
        transition: { duration: 0.36, ease: EDITORIAL_EASE },
      }}
      exit={{
        opacity: 0,
        y: -6,
        transition: { duration: 0.2, ease: [0.4, 0, 1, 1] },
      }}
    >
      {children}
    </motion.div>
  );
}
