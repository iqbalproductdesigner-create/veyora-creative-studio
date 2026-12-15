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
import { STUDIO } from '../../data/studio';
import { buildGeneralWhatsAppUrl } from '../../utils/checkoutLinks';
import { EDITORIAL_EASE } from '../motion/RevealText';

const PARAGRAPH_ONE =
  'Kami adalah studio produk digital yang merancang website dan antarmuka bisnis dengan ketelitian sistem enterprise—terstruktur, cepat, dan mudah dipahami.';

const PARAGRAPH_TWO =
  'Lebih sedikit proyek, perhatian lebih dalam. Setiap tata letak dan interaksi dibuat untuk satu tujuan: mendukung pertumbuhan bisnis Anda.';

const ENTERPRISE_TRACK_RECORD = [
  {
    name: 'Regist ERP (130+ menu)',
    detail: 'ERP internal terpusat mencakup Sales, Inventory, Purchasing, Scheduling, Finance, dan Billing.',
  },
  {
    name: 'HCIS / HRIS Platform',
    detail: 'Manajemen siklus hidup karyawan, Learning, Performance, Asset Management, dan Approval Center.',
  },
  {
    name: 'VSS AI Verifier & DMS',
    detail: 'Monitoring operasional tambang berbasis sensor & verifikasi AI untuk keselamatan operator dan perawatan.',
  },
  {
    name: 'My Task Multi-Role',
    detail: 'Aplikasi manajemen tugas, absensi, dan laporan aktivitas untuk Super Admin, Client Admin, dan Staff.',
  },
  {
    name: 'Maritime Management System',
    detail: 'Sistem operasional ship bunkering, transportasi minyak, pengelolaan stok, dan manajemen invoice.',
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

export function AboutSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.75', 'end 0.55'],
  });

  const wordsOne = PARAGRAPH_ONE.split(' ');
  const wordsTwo = PARAGRAPH_TWO.split(' ');
  const totalWords = wordsOne.length + wordsTwo.length;

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const whatsappUrl = buildGeneralWhatsAppUrl('profil & rencana proyek bersama Veyora');

  return (
    <section
      id="tentang"
      className="scroll-mt-20 border-t border-white/10 bg-brand-primary py-24 text-text-on-dark lg:py-36"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Column (~30%): Visual Monogram Block + PROFIL LENGKAP Trigger */}
          <div className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
            <div className="flex aspect-square w-full max-w-[240px] flex-col justify-between overflow-hidden rounded-lg border border-white/10 bg-[#16181D] p-6">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-white/45">01</span>
                <span className="font-mono text-[11px] text-white/45">SUKABUMI</span>
              </div>

              <div className="flex flex-1 items-center justify-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-white p-3.5">
                  <img
                    src="/logo-veyora.png"
                    alt="Monogram Veyora Creative Studio"
                    width={52}
                    height={52}
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>

              <div className="border-t border-white/10 pt-3">
                <p className="text-[11px] font-medium tracking-[0.22em] text-white/80">
                  {STUDIO.wordmark}
                </p>
                <p className="mt-0.5 text-[11px] text-white/45">Creative Studio</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              data-testid="open-profile-drawer"
              className="mt-6 inline-flex items-center justify-center border border-white/30 px-5 py-3 text-xs font-medium tracking-widest text-white uppercase transition-colors duration-200 hover:bg-white hover:text-[#0B0B0D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              PROFIL LENGKAP
            </button>
          </div>

          {/* Right Column (~70%): Scroll-Progress Display Typography + Founder Credit */}
          <div ref={containerRef} className="lg:col-span-8">
            <h2 className="sr-only">Tentang Veyora Creative Studio</h2>

            <div className="space-y-8 text-2xl leading-[1.22] font-medium tracking-[-0.02em] sm:text-3xl lg:text-[40px]">
              <p data-testid="about-paragraph-1">
                {wordsOne.map((word, idx) => {
                  const start = idx / totalWords;
                  const end = (idx + 1) / totalWords;
                  return (
                    <ScrollWord
                      key={`p1-${idx}`}
                      word={word}
                      range={[start, end]}
                      progress={scrollYProgress}
                      reducedMotion={prefersReducedMotion}
                    />
                  );
                })}
              </p>

              <p data-testid="about-paragraph-2">
                {wordsTwo.map((word, idx) => {
                  const globalIdx = wordsOne.length + idx;
                  const start = globalIdx / totalWords;
                  const end = (globalIdx + 1) / totalWords;
                  return (
                    <ScrollWord
                      key={`p2-${idx}`}
                      word={word}
                      range={[start, end]}
                      progress={scrollYProgress}
                      reducedMotion={prefersReducedMotion}
                    />
                  );
                })}
              </p>
            </div>

            {/* Founder Credit (Single Clean Row — No Card/Border) */}
            <div className="mt-10 flex items-center gap-4">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#1F242D] font-mono text-xs font-medium text-white"
              >
                MI
              </div>
              <div>
                <p className="text-sm font-medium text-white">{STUDIO.founder.name}</p>
                <p className="mt-0.5 text-xs text-white/60">
                  Founder &amp; Lead Product Designer · 4+ Tahun di Produk Enterprise
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Slide-Over Drawer: Profil Lengkap */}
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
              className="relative z-10 flex h-full w-full max-w-lg flex-col bg-surface-base text-text-primary shadow-xl"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b border-border-subtle px-6 py-5">
                <div>
                  <p className="font-mono text-[11px] text-brand-accent">PROFIL STUDIO &amp; FOUNDER</p>
                  <h3 id="profile-drawer-title" className="mt-1 text-lg font-medium text-text-primary">
                    {STUDIO.founder.name}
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
              <div className="flex-1 overflow-y-auto px-6 py-6">
                <section>
                  <p className="text-xs font-medium text-brand-accent">Latar Belakang</p>
                  <p className="mt-2.5 text-sm leading-relaxed text-text-secondary">
                    <strong className="font-medium text-text-primary">{STUDIO.founder.name}</strong>{' '}
                    ({STUDIO.location}) adalah UI/UX &amp; Product Designer di{' '}
                    <strong className="font-medium text-text-primary">PT Transtrack Indonesia</strong>{' '}
                    (Agustus 2023–sekarang) serta praktisi independen sejak Maret 2022. Fokus
                    utamanya adalah merapikan alur bisnis dan antarmuka berbasis data menjadi produk
                    digital yang terukur dan mudah digunakan.
                  </p>
                </section>

                <section className="mt-8 border-t border-border-subtle pt-6">
                  <p className="text-xs font-medium text-brand-accent">
                    Rekam Jejak Sistem Enterprise
                  </p>
                  <ul className="mt-4 divide-y divide-border-subtle">
                    {ENTERPRISE_TRACK_RECORD.map((item, idx) => (
                      <li key={item.name} className="py-3.5 first:pt-0 last:pb-0">
                        <div className="flex items-baseline gap-3">
                          <span className="font-mono text-xs tabular-nums text-brand-accent">
                            0{idx + 1}
                          </span>
                          <div>
                            <p className="text-sm font-medium text-text-primary">{item.name}</p>
                            <p className="mt-0.5 text-xs leading-relaxed text-text-secondary">
                              {item.detail}
                            </p>
                          </div>
                        </div>
                      </li>
                    ))}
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
