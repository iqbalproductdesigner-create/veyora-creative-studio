import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

interface MagneticProps {
  children: ReactNode;
  strength?: number;
  className?: string;
}

/**
 * Desktop-only subtle magnetic pull wrapper for primary CTAs.
 * Automatically becomes a passive pass-through on touch devices and reduced motion.
 */
export function Magnetic({ children, strength = 0.16, className = '' }: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [finePointer, setFinePointer] = useState(false);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 280, damping: 22, mass: 0.25 });
  const y = useSpring(rawY, { stiffness: 280, damping: 22, mass: 0.25 });

  useEffect(() => {
    if (prefersReducedMotion) return;
    const media = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setFinePointer(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, [prefersReducedMotion]);

  if (prefersReducedMotion || !finePointer) {
    return <div className={className}>{children}</div>;
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const offsetX = e.clientX - (rect.left + rect.width / 2);
    const offsetY = e.clientY - (rect.top + rect.height / 2);
    const maxShift = 7;
    rawX.set(Math.max(-maxShift, Math.min(maxShift, offsetX * strength)));
    rawY.set(Math.max(-maxShift, Math.min(maxShift, offsetY * strength)));
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`inline-flex will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}
