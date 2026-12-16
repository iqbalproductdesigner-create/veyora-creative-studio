import { motion, useScroll, useTransform } from 'framer-motion';

/**
 * Progressive bottom-of-viewport blur (inspired by editorial Framer sites).
 * Uses 3 stepped backdrop-blur layers with CSS masks for a seamless feather,
 * and fades out automatically at the very bottom of the page so Footer text stays crisp.
 */
export function BottomEdgeBlur() {
  const { scrollYProgress } = useScroll();
  const opacity = useTransform(scrollYProgress, [0.95, 0.995], [1, 0]);

  return (
    <motion.div
      aria-hidden="true"
      style={{ opacity }}
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 h-20 select-none sm:h-24"
    >
      {/* Layer 1: Gentle feather */}
      <div
        className="absolute inset-0 backdrop-blur-[2px]"
        style={{
          WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 45%, black 100%)',
          maskImage: 'linear-gradient(to bottom, transparent 0%, black 45%, black 100%)',
        }}
      />
      {/* Layer 2: Mid blur */}
      <div
        className="absolute inset-0 backdrop-blur-[6px]"
        style={{
          WebkitMaskImage: 'linear-gradient(to bottom, transparent 35%, black 75%, black 100%)',
          maskImage: 'linear-gradient(to bottom, transparent 35%, black 75%, black 100%)',
        }}
      />
      {/* Layer 3: Deep bottom edge blur */}
      <div
        className="absolute inset-0 backdrop-blur-[12px]"
        style={{
          WebkitMaskImage: 'linear-gradient(to bottom, transparent 65%, black 100%)',
          maskImage: 'linear-gradient(to bottom, transparent 65%, black 100%)',
        }}
      />
    </motion.div>
  );
}
