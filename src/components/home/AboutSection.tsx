import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ArrowUpRight, MessageCircle, X } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { buildGeneralWhatsAppUrl } from '../../utils/checkoutLinks';
import { gsap } from '../../lib/gsap';
import { EDITORIAL_EASE } from '../motion/RevealText';

const STATEMENT_TEXT =
  'Kami adalah Veyora Creative Studio — merancang website, antarmuka bisnis, dan produk digital dengan ketelitian sistem enterprise agar cepat, terstruktur, dan siap bertumbuh.';

const ENTERPRISE_TRACK_RECORD = [
  {
    id: 'regist-erp',
    short: 'Regist ERP',
    name: 'Regist ERP (130+ Menu)',
    domain: 'Enterprise ERP',
    detail:
      'ERP internal terpusat mencakup Sales, Inventory, Purchasing, Customer Service, Scheduling, Technician, Finance & Billing, hingga Contract History.',
  },
  {
    id: 'hcis-hris',
    short: 'HCIS / HRIS',
    name: 'HCIS / HRIS Platform',
    domain: 'Human Capital',
    detail:
      'Manajemen siklus hidup karyawan, Learning Management (LMS), Performance Management (PMS), Asset Management, dan Approval Center.',
  },
  {
    id: 'vss-ai',
    short: 'VSS AI Verifier',
    name: 'VSS AI Verifier & DMS',
    domain: 'Mining & AI Monitoring',
    detail:
      'Monitoring operasional tambang berbasis sensor & verifikasi AI untuk deteksi kantuk, merokok, operator, perawatan armada, dan API monitoring.',
  },
  {
    id: 'my-task',
    short: 'My Task',
    name: 'My Task Multi-Role',
    domain: 'Task Management',
    detail:
      'Aplikasi web manajemen aktivitas & tugas karyawan multi-role (Super Admin, Client Admin, Staff) dengan absensi dan laporan kustom.',
  },
  {
    id: 'maritime',
    short: 'Maritime System',
    name: 'Maritime Management System',
    domain: 'Maritime Operations',
    detail:
      'Sistem operasional enterprise untuk ship bunkering, transportasi minyak, pengelolaan stok, dan manajemen invoice.',
  },
  {
    id: 'fleet-iot',
    short: 'Fleet & IoT Monitoring',
    name: 'Fleet, Forestry & IoT Monitoring',
    domain: 'IoT & Telemetry',
    detail:
      'Dashboard operasional berbasis sensor untuk pemantauan armada, perangkat IoT, serta aplikasi operasional sektor kehutanan & pertambangan.',
  },
  {
    id: 'pure-perfume',
    short: 'Pure Perfume',
    name: 'Pure Perfume',
    domain: 'Brand & Motion',
    detail:
      'Pengembangan arah visual brand, katalog Shopee, kemasan, storyboard, hingga motion graphic ads dan video promosi produk parfum.',
  },
  {
    id: 'sniff-peak',
    short: 'Sniff Peak',
    name: 'Sniff Peak',
    domain: 'Brand Identity',
    detail:
      'Perancangan identitas brand parfum dari nol meliputi logo, arah visual, desain kemasan, dan presentasi produk.',
  },
] as const;

interface ScrollWordProps {
  word: string;
  range: [number, number];
  progress: MotionValue<number>;
  reducedMotion: boolean;
}

function ScrollWord({ word, range, progress, reducedMotion }: ScrollWordProps) {
  const opacity = useTransform(progress, range, [0.22, 1]);

  if (reducedMotion) {
    return <span className="inline-block text-white">{word}&nbsp;</span>;
  }

  return (
    <motion.span style={{ opacity }} className="inline-block text-white will-change-[opacity]">
      {word}&nbsp;
    </motion.span>
  );
}

interface AboutSectionProps {
  contentOpacity?: MotionValue<number>;
  contentScale?: MotionValue<number>;
  contentY?: MotionValue<number>;
}

export function AboutSection({
  contentOpacity,
  contentScale,
  contentY,
}: AboutSectionProps = {}) {
  const { studio } = useCms();
  const containerRef = useRef<HTMLDivElement>(null);
  const marqueeTrackRef = useRef<HTMLDivElement>(null);
  const marqueeTweenRef = useRef<gsap.core.Tween | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [highlightedProjectId, setHighlightedProjectId] = useState<string | null>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.8', 'end 0.55'],
  });

  const words = STATEMENT_TEXT.split(' ');
  const totalWords = words.length;

  // Seamless GSAP horizontal marquee with smooth hover deceleration
  useEffect(() => {
    const trackEl = marqueeTrackRef.current;
    if (!trackEl || prefersReducedMotion) return;

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      marqueeTweenRef.current = gsap.to(trackEl, {
        xPercent: -50,
        duration: 30,
        ease: 'none',
        repeat: -1,
      });
    });

    return () => {
      marqueeTweenRef.current?.kill();
      marqueeTweenRef.current = null;
      mm.revert();
    };
  }, [prefersReducedMotion]);

  const handleMarqueeSlow = () => {
    if (!marqueeTweenRef.current) return;
    gsap.to(marqueeTweenRef.current, {
      timeScale: 0.2,
      duration: 0.6,
      ease: 'power2.out',
      overwrite: true,
    });
  };

  const handleMarqueeResume = () => {
    if (!marqueeTweenRef.current) return;
    gsap.to(marqueeTweenRef.current, {
      timeScale: 1,
      duration: 0.75,
      ease: 'power2.out',
      overwrite: true,
    });
  };

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  useEffect(() => {
    if (!drawerOpen || !highlightedProjectId) return;
    const timer = window.setTimeout(() => {
      const target = document.getElementById(`track-record-${highlightedProjectId}`);
      target?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 180);
    return () => window.clearTimeout(timer);
  }, [drawerOpen, highlightedProjectId]);

  const openProjectDetail = (projectId: string) => {
    setHighlightedProjectId(projectId);
    setDrawerOpen(true);
  };

  const whatsappUrl = buildGeneralWhatsAppUrl('profil & rencana proyek bersama Veyora');

  return (
    <section
      id="tentang"
      data-nav-theme="dark"
      className="relative z-0 scroll-mt-20 border-t border-white/10 bg-[#09090D] py-24 text-text-on-dark sm:py-32 lg:py-40"
    >
      {/* Signature Atmospheric Purple-Indigo Glow extending cleanly behind the next section's diagonal mask */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -bottom-56 z-0"
        style={{
          background: [
            'radial-gradient(62% 48% at 50% 68%, rgba(120, 72, 184, 0.36) 0%, rgba(52, 40, 114, 0.22) 44%, transparent 76%)',
            'radial-gradient(48% 36% at 54% 80%, rgba(168, 76, 142, 0.24) 0%, transparent 72%)',
          ].join(', '),
        }}
      />

      <motion.div
        style={
          prefersReducedMotion || (!contentOpacity && !contentScale && !contentY)
            ? undefined
            : {
                opacity: contentOpacity,
                scale: contentScale,
                y: contentY,
                transformOrigin: 'center bottom',
              }
        }
        className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8 will-change-transform"
      >
        {/* Clean Eyebrow Pill (no generic number prefix) */}
        <p className="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-xs font-medium text-white/75">
          Tentang Veyora
        </p>

        {/* Centered Editorial Scroll-Reveal Statement */}
        <div ref={containerRef} className="mt-8">
          <h2 className="sr-only">Tentang Veyora Creative Studio</h2>
          <p
            data-testid="about-paragraph-1"
            className="mx-auto max-w-3xl text-2xl leading-[1.24] font-medium tracking-[-0.025em] sm:text-3xl lg:text-[42px] lg:leading-[1.18]"
          >
            {words.map((word, idx) => {
              const start = idx / totalWords;
              const end = (idx + 1) / totalWords;
              return (
                <ScrollWord
                  key={`w-${idx}`}
                  word={word}
                  range={[start, end]}
                  progress={scrollYProgress}
                  reducedMotion={prefersReducedMotion}
                />
              );
            })}
          </p>
        </div>

        {/* Interactive Running Badge Marquee: Real Experience & Projects */}
        <div
          onMouseEnter={handleMarqueeSlow}
          onMouseLeave={handleMarqueeResume}
          onFocus={handleMarqueeSlow}
          onBlur={handleMarqueeResume}
          className="mx-auto mt-12 max-w-3xl overflow-hidden py-2"
          style={{
            WebkitMaskImage:
              'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
            maskImage:
              'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
          }}
        >
          {prefersReducedMotion ? (
            <ul className="flex flex-wrap items-center justify-center gap-2.5">
              {ENTERPRISE_TRACK_RECORD.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => openProjectDetail(item.id)}
                    className="inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-full border border-white/15 bg-white/[0.06] px-4 text-xs font-medium text-white/85 transition-[background-color,border-color,color,transform] duration-200 hover:-translate-y-0.5 hover:border-white/35 hover:bg-white/[0.14] hover:text-white active:scale-[0.98]"
                  >
                    <span>{item.short}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div ref={marqueeTrackRef} className="flex w-max will-change-transform">
              {[0, 1].map((dupIndex) => (
                <ul
                  key={dupIndex}
                  aria-hidden={dupIndex === 1 ? 'true' : undefined}
                  className="flex shrink-0 items-center gap-3 pr-3"
                >
                  {ENTERPRISE_TRACK_RECORD.map((item) => (
                    <li key={`${dupIndex}-${item.id}`}>
                      <button
                        type="button"
                        tabIndex={dupIndex === 1 ? -1 : 0}
                        onClick={() => openProjectDetail(item.id)}
                        className="group/pill inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 bg-white/[0.06] px-4 text-xs font-medium text-white/85 backdrop-blur-xs transition-[background-color,border-color,color,transform] duration-200 hover:-translate-y-0.5 hover:border-white/40 hover:bg-white/[0.14] hover:text-white active:scale-[0.97]"
                      >
                        <span>{item.short}</span>
                        <ArrowUpRight
                          size={12}
                          strokeWidth={1.5}
                          className="text-white/45 transition-transform duration-200 group-hover/pill:translate-x-0.5 group-hover/pill:-translate-y-0.5 group-hover/pill:text-white"
                        />
                      </button>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          )}
        </div>

        {/* Minimal Founder Credit + Profil Lengkap Trigger */}
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6">
          <div className="flex items-center gap-3 text-left">
            <div
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#1F242D] font-mono text-xs font-medium text-white"
            >
              MI
            </div>
            <div>
              <p className="text-sm font-medium text-white">{studio.founder.name}</p>
              <p className="text-xs text-white/55">{studio.founder.role}</p>
            </div>
          </div>

          <span aria-hidden="true" className="hidden h-6 w-px bg-white/15 sm:block" />

          <button
            type="button"
            onClick={() => {
              setHighlightedProjectId(null);
              setDrawerOpen(true);
            }}
            data-testid="open-profile-drawer"
            className="group inline-flex h-10 items-center gap-2 rounded-full border border-white/25 bg-white/[0.04] px-5 text-xs font-medium text-white transition-[background-color,border-color,color,transform] duration-200 hover:-translate-y-0.5 hover:bg-white hover:text-[#0B0B0D] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <span>Profil &amp; Pengalaman</span>
            <ArrowUpRight
              size={14}
              strokeWidth={1.5}
              className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </button>
        </div>
      </motion.div>

      {/* Slide-Over Drawer: Profil Lengkap & Rekam Jejak Proyek */}
      <AnimatePresence>
        {drawerOpen && (
          <div
            className="fixed inset-0 z-50 flex justify-end"
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-drawer-title"
          >
            {/* Backdrop */}
            <motion.button
              type="button"
              aria-label="Tutup profil lengkap"
              onClick={() => setDrawerOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
            />

            {/* Drawer Panel */}
            <motion.aside
              data-testid="profile-drawer-panel"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
              className="relative z-10 flex h-full w-full max-w-lg flex-col bg-surface-base text-left text-text-primary shadow-xl"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b border-border-subtle px-6 py-5">
                <div>
                  <p className="text-xs font-medium text-brand-accent">Profil Studio &amp; Founder</p>
                  <h3 id="profile-drawer-title" className="mt-1 text-lg font-medium text-text-primary">
                    {studio.founder.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  data-testid="close-profile-drawer"
                  aria-label="Tutup panel profil"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle text-text-primary transition-colors hover:bg-surface-muted"
                >
                  <X size={18} strokeWidth={1.5} />
                </button>
              </div>

              {/* Drawer Body */}
              <div data-lenis-prevent className="flex-1 overflow-y-auto px-6 py-6">
                <section>
                  <p className="text-xs font-medium text-brand-accent">Latar Belakang</p>
                  <p className="mt-2.5 text-sm leading-relaxed text-text-secondary">
                    <strong className="font-medium text-text-primary">{studio.founder.name}</strong>{' '}
                    ({studio.location}) — {studio.founder.bio}
                  </p>
                </section>

                <section className="mt-8 border-t border-border-subtle pt-6">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-brand-accent">
                      Rekam Jejak Proyek Enterprise &amp; Brand
                    </p>
                    <span className="font-mono text-[11px] tabular-nums text-text-secondary">
                      {ENTERPRISE_TRACK_RECORD.length} Proyek
                    </span>
                  </div>
                  <ul className="mt-4 space-y-2.5">
                    {ENTERPRISE_TRACK_RECORD.map((item) => {
                      const isHighlighted = highlightedProjectId === item.id;
                      return (
                        <li
                          key={item.id}
                          id={`track-record-${item.id}`}
                          className={`rounded-xl border p-3.5 transition-colors duration-200 ${
                            isHighlighted
                              ? 'border-brand-primary bg-surface-muted'
                              : 'border-border-subtle bg-surface-base'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-medium text-text-primary">{item.name}</p>
                            <span className="shrink-0 rounded-full border border-border-subtle bg-surface-muted px-2 py-0.5 text-[10px] font-medium text-brand-accent">
                              {item.domain}
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs leading-[1.55] text-text-secondary">
                            {item.detail}
                          </p>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              </div>

              {/* Drawer Footer CTA */}
              <div className="border-t border-border-subtle bg-surface-muted px-6 py-4">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand-primary px-4 text-sm font-medium text-text-on-dark transition-colors duration-200 hover:bg-brand-primary-hover"
                >
                  <MessageCircle size={16} strokeWidth={1.5} />
                  <span>Diskusi Proyek via WhatsApp</span>
                  <ArrowUpRight
                    size={16}
                    strokeWidth={1.5}
                    className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </a>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
