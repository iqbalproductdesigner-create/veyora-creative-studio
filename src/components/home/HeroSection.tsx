import { useRef } from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { FadeIn } from '../motion/FadeIn';
import { Magnetic } from '../motion/Magnetic';
import { EDITORIAL_EASE, MOTION_DURATION } from '../../lib/motion';
import { RevealText } from '../motion/RevealText';

const CREDIBILITY_STRIP = [
  { label: 'Pengalaman', value: '4+ Tahun Product & Enterprise UI/UX' },
  { label: 'Sistem Skala Besar', value: 'Regist ERP (130+ Menu)' },
  { label: 'Kompleksitas', value: 'HCIS & Dashboard Multi-Role' },
  { label: 'Basis Studio', value: 'Sukabumi · Remote Indonesia' },
];

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], [0, 84]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.07]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -32]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.2]);

  return (
    <section
      ref={heroRef}
      data-nav-theme="dark"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-surface-dark text-text-on-dark"
    >
      {/* Architectural Monochrome-Slate Atmospheric Backdrop with Scroll Parallax */}
      <motion.div
        className="pointer-events-none absolute inset-0 will-change-transform"
        style={prefersReducedMotion ? undefined : { y: bgY, scale: bgScale }}
        aria-hidden="true"
      >
        <motion.img
          src="/hero-atmosphere.jpg"
          alt=""
          initial={{ scale: 1.05, opacity: 0.72 }}
          animate={{ scale: 1, opacity: 0.92 }}
          transition={{ duration: MOTION_DURATION.slow, ease: EDITORIAL_EASE }}
          className="h-full w-full object-cover object-center"
        />
        {/* Tonal Vignette ensuring crisp >10:1 text contrast on lower & top edges */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(11,11,13,0.72) 0%, rgba(11,11,13,0.22) 38%, rgba(11,11,13,0.82) 74%, rgba(11,11,13,0.98) 100%)',
          }}
        />
      </motion.div>

      {/* Top Spacer for Fixed Transparent Navbar + Subtle Eyebrow */}
      <motion.div
        style={prefersReducedMotion ? undefined : { opacity: contentOpacity }}
        className="relative z-10 mx-auto w-full max-w-6xl px-4 pt-24 sm:px-6 lg:px-8 lg:pt-28"
      >
        <FadeIn immediate y={10}>
          <div className="inline-flex items-center gap-2.5 text-xs font-medium text-text-on-dark-secondary">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-accent" aria-hidden="true" />
            <span>Digital Product &amp; Web Studio · Sukabumi</span>
          </div>
        </FadeIn>
      </motion.div>

      {/* Bottom-Anchored Editorial Composition */}
      <motion.div
        style={prefersReducedMotion ? undefined : { y: contentY, opacity: contentOpacity }}
        className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-8 pt-24 sm:px-6 sm:pt-32 lg:px-8 lg:pb-10 will-change-transform"
      >
        <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Bottom-Left: Punchy 2-Line Headline + Short Subheadline */}
          <div className="lg:col-span-7">
            <h1 className="text-4xl font-medium leading-[1.08] tracking-[-0.03em] text-text-on-dark sm:text-5xl lg:text-[58px] lg:leading-[1.06]">
              <RevealText immediate delay={0.05}>Desain &amp; Web Bisnis</RevealText>
              <RevealText immediate delay={0.14}>dengan Presisi Sistem</RevealText>
            </h1>

            <FadeIn immediate delay={0.22}>
              <p className="mt-5 max-w-xl text-sm leading-relaxed text-text-on-dark-secondary sm:text-base">
                Veyora Creative Studio mengubah kebutuhan bisnis menjadi website, katalog
                interaktif, dan produk digital yang terstruktur, cepat diakses, dan mudah digunakan.
              </p>
            </FadeIn>
          </div>

          {/* Bottom-Right: Structured Dual CTA Pair */}
          <FadeIn immediate delay={0.28} className="lg:col-span-5 lg:flex lg:justify-end">
            <Magnetic strength={0.12} className="w-full sm:w-fit">
              <div className="inline-flex w-full flex-col overflow-hidden rounded-lg border border-white/15 sm:w-fit sm:flex-row">
                <a
                  href="#karya"
                  className="group inline-flex h-13 items-center justify-center gap-2 whitespace-nowrap bg-surface-dark-elevated/90 px-6 text-sm font-medium text-text-on-dark backdrop-blur-sm transition-colors duration-200 hover:bg-brand-primary-hover active:scale-[0.99]"
                >
                  <span>Lihat Karya</span>
                  <ArrowDownRight
                    size={16}
                    strokeWidth={1.5}
                    className="text-text-on-dark-secondary transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:text-text-on-dark"
                  />
                </a>
                <a
                  href="#layanan"
                  className="group inline-flex h-13 items-center justify-center gap-2 whitespace-nowrap bg-surface-base px-6 text-sm font-medium text-text-primary transition-colors duration-200 hover:bg-surface-muted active:scale-[0.99]"
                >
                  <span>Lihat Layanan &amp; Paket</span>
                  <ArrowUpRight
                    size={16}
                    strokeWidth={1.5}
                    className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </a>
              </div>
            </Magnetic>
          </FadeIn>
        </div>

        {/* Bottom Credibility Strip (Real Enterprise Credentials — Zero Fake Logos) */}
        <FadeIn immediate delay={0.35}>
          <div className="mt-10 border-t border-white/12 pt-6 lg:mt-12">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 lg:grid-cols-4">
              {CREDIBILITY_STRIP.map((item) => (
                <div key={item.label}>
                  <dt className="text-[11px] font-medium text-brand-accent">{item.label}</dt>
                  <dd className="mt-1 text-xs font-medium text-text-on-dark-secondary sm:text-sm">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </FadeIn>
      </motion.div>
    </section>
  );
}
