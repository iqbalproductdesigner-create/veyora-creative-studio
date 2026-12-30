import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Globe,
  Layers,
  Lock,
  MessageCircle,
  PenTool,
} from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { CodedCmsPreview } from '../components/work/WorkPreviewVisual';
import { FadeIn } from '../components/motion/FadeIn';
import { Magnetic } from '../components/motion/Magnetic';
import { RevealText } from '../components/motion/RevealText';
import {
  EDITORIAL_EASE,
  MOTION_DURATION,
  MOTION_STAGGER,
  MOTION_VIEWPORT,
} from '../lib/motion';
import { useCms } from '../context/CmsContext';
import { buildGeneralWhatsAppUrl } from '../utils/checkoutLinks';
import { usePageMeta } from '../hooks/usePageMeta';

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

function getServiceIcon(slug: string) {
  if (slug.includes('ui-ux') || slug.includes('sistem')) return Layers;
  if (slug.includes('brand') || slug.includes('visual')) return PenTool;
  return Globe;
}

export function WorkDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { works, services } = useCms();
  const work = works.find((item) => item.id === id);
  const [imgError, setImgError] = useState(false);
  const prefersReducedMotion = Boolean(useReducedMotion());

  // Deterministic window scrollY (0px -> 420px) so initial load ALWAYS starts wide & shrinks cleanly on scroll
  const { scrollY } = useScroll();
  const smoothScrollY = useSpring(scrollY, {
    stiffness: 85,
    damping: 24,
    mass: 0.35,
    restDelta: 0.001,
  });

  const previewScale = useTransform(smoothScrollY, [0, 420], [1.12, 1], {
    ease: easeOutCubic,
  });
  const previewRadius = useTransform(smoothScrollY, [0, 420], [4, 20], {
    ease: easeOutCubic,
  });

  useEffect(() => {
    setImgError(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [id]);

  usePageMeta({
    title: work
      ? `${work.title} — Studi Kasus | Veyora Creative Studio`
      : 'Studi Kasus — Veyora Creative Studio',
    description:
      work?.caseStudy.overview ??
      'Dokumentasi studi kasus, pendekatan desain, dan keputusan antarmuka oleh Veyora Creative Studio.',
  });

  if (!work) {
    return <Navigate to="/#karya" replace />;
  }

  const { caseStudy } = work;
  const hasPreviewImage =
    work.previewType === 'screenshot' && Boolean(work.previewImage) && !imgError;
  const otherWorks = works.filter((item) => item.id !== work.id);
  const relatedServices = work.relatedServices
    .map((slug) => services.find((svc) => svc.slug === slug))
    .filter((svc): svc is NonNullable<typeof svc> => Boolean(svc));

  return (
    <div className="min-h-screen bg-surface-base text-text-primary">
      <Navbar />

      <main>
        {/* ===================== 1. HERO HEADER & SPLIT INTRO ===================== */}
        <section className="mx-auto max-w-6xl px-4 pt-10 pb-12 sm:px-6 lg:px-8 lg:pt-14 lg:pb-16">
          {/* Breadcrumb Back Link */}
          <Link
            to="/#karya"
            className="group inline-flex items-center gap-2 text-xs font-medium text-text-secondary transition-colors duration-200 hover:text-text-primary"
          >
            <ArrowLeft
              size={14}
              strokeWidth={1.5}
              className="transition-transform duration-200 group-hover:-translate-x-0.5"
            />
            <span>Kembali ke Karya Pilihan</span>
          </Link>

          {/* Headline (clean, zero generic number prefix) */}
          <div className="mt-6">
            <h1 className="max-w-4xl text-3xl leading-[1.12] font-medium tracking-[-0.03em] text-text-primary sm:text-5xl lg:text-[52px]">
              <RevealText immediate>{work.title}</RevealText>
            </h1>
          </div>

          {/* 2-Column Split Row: CTA + Deliverables (Left) | Overview (Right) */}
          <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
            <FadeIn delay={0.08} className="space-y-4 lg:col-span-5">
              <div className="flex flex-wrap items-center gap-3">
                {work.liveUrl ? (
                  <a
                    href={work.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex h-11 items-center gap-2.5 rounded-full bg-brand-primary px-6 text-sm font-medium text-text-on-dark transition-colors duration-200 hover:bg-brand-primary-hover active:scale-[0.99]"
                  >
                    <span>Lihat Live Demo</span>
                    <ArrowUpRight
                      size={16}
                      strokeWidth={1.5}
                      className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </a>
                ) : (
                  <a
                    href={buildGeneralWhatsAppUrl(`demo & dokumentasi proyek ${work.title}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex h-11 items-center gap-2.5 rounded-full bg-brand-primary px-6 text-sm font-medium text-text-on-dark transition-colors duration-200 hover:bg-brand-primary-hover active:scale-[0.99]"
                  >
                    <Lock size={14} strokeWidth={1.5} />
                    <span>Minta Akses Demo</span>
                    <ArrowUpRight
                      size={16}
                      strokeWidth={1.5}
                      className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </a>
                )}
              </div>

              <ul className="flex flex-wrap gap-2 pt-1">
                {caseStudy.deliverables.map((item) => (
                  <li
                    key={item}
                    className="rounded-md border border-border-subtle bg-surface-muted px-2.5 py-1 text-xs text-text-secondary"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </FadeIn>

            <FadeIn delay={0.14} className="lg:col-span-7">
              <p className="text-base leading-[1.6] text-text-secondary sm:text-lg">
                {caseStudy.overview}
              </p>
            </FadeIn>
          </div>

          {/* ===================== 2. FULL IMAGE HERO PREVIEW (UNMASKED + SCROLL SHRINK) ===================== */}
          <div className="mt-10 lg:mt-14">
            <motion.div
              style={
                prefersReducedMotion
                  ? undefined
                  : {
                      scale: previewScale,
                      borderRadius: previewRadius,
                      transformOrigin: 'top center',
                    }
              }
              className="w-full overflow-hidden rounded-2xl will-change-transform"
            >
              {hasPreviewImage ? (
                <img
                  src={work.previewImage}
                  alt={`Tampilan utama proyek ${work.title}`}
                  onError={() => setImgError(true)}
                  className="block h-auto w-full"
                />
              ) : (
                <div className="aspect-[16/10] w-full bg-surface-base">
                  <CodedCmsPreview />
                </div>
              )}
            </motion.div>
          </div>

          {/* ===================== 3. 4-COLUMN METADATA BAR ===================== */}
          <dl className="mt-10 grid grid-cols-2 gap-6 border-y border-border-subtle py-6 sm:grid-cols-4 lg:mt-12">
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-brand-accent">
                Nama Proyek
              </dt>
              <dd className="mt-1.5 text-sm font-medium text-text-primary">{work.title}</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-brand-accent">
                Peran
              </dt>
              <dd className="mt-1.5 text-sm font-medium text-text-primary">{work.role}</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-brand-accent">
                Tahun
              </dt>
              <dd className="mt-1.5 font-mono text-sm font-medium tabular-nums text-text-primary">
                {work.year}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-brand-accent">
                Industri
              </dt>
              <dd className="mt-1.5 text-sm font-medium text-text-primary">{caseStudy.industry}</dd>
            </div>
          </dl>
        </section>

        {/* ===================== 4. PROBLEM & APPROACH (2-COL) ===================== */}
        <section className="border-b border-border-subtle bg-surface-base">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
              {/* Left Sticky Narrative */}
              <div className="lg:sticky lg:top-28 lg:col-span-5">
                <p className="inline-flex items-center rounded-full border border-border-subtle bg-surface-muted px-3 py-1 font-mono text-xs text-brand-accent">
                  Masalah &amp; Pendekatan
                </p>
                <h2 className="mt-4 text-2xl font-medium tracking-[-0.025em] text-text-primary sm:text-3xl">
                  <RevealText>Memetakan hambatan nyata sebelum menyentuh visual</RevealText>
                </h2>

                <div className="mt-6 space-y-5">
                  <div className="rounded-xl border border-border-subtle bg-surface-muted p-5">
                    <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-brand-accent">
                      Permasalahan Utama
                    </p>
                    <p className="mt-2 text-sm leading-[1.6] text-text-primary">{work.problem}</p>
                  </div>

                  <p className="text-sm leading-[1.6] text-text-secondary">
                    {caseStudy.approachIntro}
                  </p>
                </div>
              </div>

              {/* Right Structured Approach Steps */}
              <ol className="divide-y divide-border-subtle rounded-2xl border border-border-subtle bg-surface-base lg:col-span-7">
                {caseStudy.approachSteps.map((step, idx) => (
                  <motion.li
                    key={step.title}
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={MOTION_VIEWPORT}
                    transition={{
                      duration: MOTION_DURATION.base,
                      delay: prefersReducedMotion ? 0 : idx * MOTION_STAGGER.base,
                      ease: EDITORIAL_EASE,
                    }}
                    className="flex gap-4 p-6 sm:gap-5 sm:p-7"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-surface-muted font-mono text-xs font-medium tabular-nums text-text-primary">
                      0{idx + 1}
                    </span>
                    <div>
                      <h3 className="text-base font-semibold tracking-[-0.015em] text-text-primary">
                        {step.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-[1.55] text-text-secondary">
                        {step.detail}
                      </p>
                    </div>
                  </motion.li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* ===================== 5. SOLUSI · DAMPAK · PELAJARAN (2-ROW BENTO) ===================== */}
        <section className="border-b border-border-subtle bg-surface-muted">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className="inline-flex items-center rounded-full border border-border-subtle bg-surface-base px-3 py-1 font-mono text-xs text-brand-accent">
                  Ringkasan Hasil
                </p>
                <h2 className="mt-4 text-2xl font-medium tracking-[-0.025em] text-text-primary sm:text-4xl">
                  <RevealText>
                    <span className="text-brand-accent">Dari Solusi ke</span> Dampak Nyata
                  </RevealText>
                </h2>
              </div>
              <p className="max-w-md text-sm leading-[1.5] text-text-secondary md:text-right">
                Ringkasan solusi yang dibangun, pengaruhnya terhadap alur bisnis, serta pembelajaran
                utama dari pengerjaan proyek ini.
              </p>
            </div>

            {/* Row 1: Solution + Impact */}
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
              <FadeIn>
                <article className="flex h-full flex-col justify-between rounded-2xl border border-border-subtle bg-surface-base p-6 sm:p-8">
                  <div>
                    <span className="inline-flex rounded-full border border-border-subtle bg-surface-muted px-3 py-1 font-mono text-[11px] text-brand-accent">
                      Solusi
                    </span>
                    <h3 className="mt-4 text-xl font-medium tracking-[-0.02em] text-text-primary">
                      Menyederhanakan Alur &amp; Informasi
                    </h3>
                    <p className="mt-3 text-sm leading-[1.6] text-text-secondary">
                      {work.solution}
                    </p>
                  </div>

                  <ul className="mt-6 space-y-2 border-t border-border-subtle pt-5">
                    {work.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2.5 text-xs font-medium text-text-primary"
                      >
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-brand-primary text-text-on-dark">
                          <Check size={10} strokeWidth={2.25} />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              </FadeIn>

              <FadeIn delay={0.08}>
                <article className="flex h-full flex-col justify-between rounded-2xl border border-border-subtle bg-surface-base p-6 sm:p-8">
                  <div>
                    <span className="inline-flex rounded-full border border-border-subtle bg-surface-muted px-3 py-1 font-mono text-[11px] text-brand-accent">
                      Dampak
                    </span>
                    <h3 className="mt-4 text-xl font-medium tracking-[-0.02em] text-text-primary">
                      Nilai Praktis untuk Bisnis &amp; Pengguna
                    </h3>
                    <p className="mt-3 text-sm leading-[1.6] text-text-secondary">
                      {caseStudy.impact}
                    </p>
                  </div>

                  <div className="mt-6 border-t border-border-subtle pt-5">
                    <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-brand-accent">
                      Fokus Utama
                    </p>
                    <p className="mt-1 text-sm font-medium text-text-primary">{work.category}</p>
                  </div>
                </article>
              </FadeIn>
            </div>

            {/* Row 2: Full-Width Key Learning */}
            <FadeIn delay={0.14} className="mt-6">
              <article className="rounded-2xl border border-border-subtle bg-surface-base p-6 sm:p-8">
                <span className="inline-flex rounded-full border border-border-subtle bg-surface-muted px-3 py-1 font-mono text-[11px] text-brand-accent">
                  Pelajaran Utama
                </span>
                <h3 className="mt-4 text-xl font-medium tracking-[-0.02em] text-text-primary">
                  Insight Desain yang Dibawa ke Proyek Berikutnya
                </h3>
                <p className="mt-3 max-w-4xl text-sm leading-[1.65] text-text-secondary sm:text-base">
                  {caseStudy.keyLearning}
                </p>
              </article>
            </FadeIn>
          </div>
        </section>

        {/* ===================== 6. DESIGN DECISIONS BENTO GRID ===================== */}
        <section className="border-b border-border-subtle bg-surface-base">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="mx-auto max-w-2xl text-center">
              <p className="inline-flex items-center rounded-full border border-border-subtle bg-surface-muted px-3.5 py-1 font-mono text-xs text-brand-accent">
                Keputusan Desain
              </p>
              <h2 className="mt-4 text-2xl font-medium tracking-[-0.025em] text-text-primary sm:text-4xl">
                <RevealText>
                  <span className="text-brand-accent">Alasan di Balik</span> Setiap Detail
                </RevealText>
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-[1.55] text-text-secondary">
                Setiap komponen, struktur navigasi, dan interaksi pada proyek ini dibuat berdasarkan
                pertimbangan UX yang terukur—bukan sekadar dekorasi.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
              {caseStudy.designDecisions.map((decision, idx) => (
                <motion.article
                  key={decision.id}
                  initial={
                    prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 24, scale: 0.98 }
                  }
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={MOTION_VIEWPORT}
                  transition={{
                    duration: MOTION_DURATION.base,
                    delay: prefersReducedMotion ? 0 : idx * MOTION_STAGGER.base,
                    ease: EDITORIAL_EASE,
                  }}
                  className="flex h-full flex-col justify-between rounded-2xl border border-border-subtle bg-surface-muted/70 p-6 transition-colors duration-200 hover:border-brand-primary/35 sm:p-8"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-xs tabular-nums text-brand-accent">
                        0{idx + 1}
                      </span>
                      <span className="rounded-md border border-border-subtle bg-surface-base px-2.5 py-1 text-[11px] font-medium text-text-secondary">
                        {decision.tag}
                      </span>
                    </div>

                    <h3 className="mt-4 text-lg font-semibold tracking-[-0.015em] text-text-primary sm:text-xl">
                      {decision.title}
                    </h3>

                    {decision.image && (
                      <div className="mt-5 overflow-hidden rounded-xl border border-border-subtle bg-surface-base">
                        <img
                          src={decision.image}
                          alt={decision.title}
                          loading="lazy"
                          className="aspect-[16/10] w-full object-cover object-top"
                        />
                      </div>
                    )}

                    <div className="my-5 border-t border-border-subtle" />

                    <div className="space-y-4">
                      <div>
                        <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-brand-accent">
                          Alasan &amp; Konteks
                        </p>
                        <p className="mt-1.5 text-sm leading-[1.55] text-text-secondary">
                          {decision.rationale}
                        </p>
                      </div>

                      <div>
                        <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-brand-accent">
                          Hasil yang Dicapai
                        </p>
                        <p className="mt-1.5 text-sm leading-[1.55] text-text-primary">
                          {decision.outcome}
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>

            {/* ===================== 7. RELATED SERVICES CONVERSION STRIP ===================== */}
            <FadeIn delay={0.1} className="mt-14">
              <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#09090D] p-7 text-text-on-dark sm:p-10">
                {/* Signature Veyora Atmospheric Purple-Indigo Glow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-0"
                  style={{
                    background: [
                      'radial-gradient(64% 80% at 82% 108%, rgba(128, 78, 198, 0.5) 0%, rgba(70, 42, 134, 0.28) 45%, transparent 78%)',
                      'radial-gradient(45% 60% at 18% 0%, rgba(164, 72, 140, 0.22) 0%, transparent 72%)',
                    ].join(', '),
                  }}
                />

                <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                  <div className="lg:col-span-7">
                    <p className="text-xs font-medium text-white/65">Butuh Proyek Serupa?</p>
                    <h3 className="mt-2 text-2xl font-medium tracking-[-0.02em] text-text-on-dark sm:text-3xl">
                      Bangun produk digital bisnis Anda dengan struktur yang sama
                    </h3>
                    <p className="mt-3 max-w-xl text-sm leading-[1.55] text-text-on-dark-secondary">
                      Lihat paket layanan terkait untuk melihat estimasi biaya, durasi, serta opsi
                      add-on yang sesuai kebutuhan bisnis Anda.
                    </p>
                  </div>

                  <div className="flex flex-col gap-3.5 lg:col-span-5 lg:items-end">
                    <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:flex-wrap lg:justify-end">
                      {relatedServices.map((svc) => {
                        const ServiceIcon = getServiceIcon(svc.slug);
                        return (
                          <Magnetic key={svc.slug} strength={0.14} className="w-full sm:w-auto">
                            <Link
                              to={`/layanan/${svc.slug}`}
                              className="group inline-flex h-11 w-full items-center justify-between gap-2.5 rounded-full bg-white px-5 text-sm font-medium text-[#09090D] transition-[background-color,transform] duration-200 hover:-translate-y-0.5 hover:bg-surface-muted active:scale-[0.98] sm:w-auto"
                            >
                              <span className="inline-flex items-center gap-2">
                                <ServiceIcon size={15} strokeWidth={1.6} className="text-[#09090D]/75" />
                                <span>{svc.shortName}</span>
                              </span>
                              <ArrowRight
                                size={15}
                                strokeWidth={1.6}
                                className="transition-transform duration-200 group-hover:translate-x-0.5"
                              />
                            </Link>
                          </Magnetic>
                        );
                      })}
                    </div>
                    <a
                      href={buildGeneralWhatsAppUrl(`proyek serupa ${work.title}`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center gap-2 text-xs font-medium text-white/75 transition-colors hover:text-white"
                    >
                      <MessageCircle size={14} strokeWidth={1.5} />
                      <span>Atau konsultasi langsung via WhatsApp</span>
                      <ArrowUpRight
                        size={14}
                        strokeWidth={1.5}
                        className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </a>
                  </div>
                </div>
              </div>
            </FadeIn>
          </div>
        </section>

        {/* ===================== 8. KARYA LAINNYA (EXCLUDE CURRENT) ===================== */}
        <section className="bg-surface-muted">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="font-mono text-xs text-brand-accent">Eksplorasi Berikutnya</p>
                <h2 className="mt-2 text-2xl font-medium tracking-[-0.025em] text-text-primary sm:text-3xl">
                  Karya Pilihan Lainnya
                </h2>
              </div>
              <Link
                to="/#karya"
                className="editorial-link text-sm font-medium text-text-primary"
              >
                <span>Lihat Semua Karya</span>
                <ArrowUpRight size={15} strokeWidth={1.5} />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {otherWorks.map((item) => (
                <Link
                  key={item.id}
                  to={`/karya/${item.id}`}
                  data-cursor="Lihat Studi Kasus"
                  className="group flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface-base transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-brand-primary/35"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden border-b border-border-subtle bg-surface-muted">
                    {item.previewType === 'screenshot' && item.previewImage ? (
                      <img
                        src={item.previewImage}
                        alt={`Pratinjau ${item.title}`}
                        loading="lazy"
                        className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                    ) : (
                      <CodedCmsPreview compact />
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center justify-between font-mono text-[11px] text-brand-accent">
                        <span className="tabular-nums">{item.index}</span>
                        <span className="tabular-nums">{item.year}</span>
                      </div>
                      <h3 className="mt-2 text-lg font-medium tracking-[-0.015em] text-text-primary">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs text-text-secondary">{item.category}</p>
                    </div>

                    <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-text-primary">
                      <span>Baca Studi Kasus</span>
                      <ArrowRight
                        size={14}
                        strokeWidth={1.5}
                        className="transition-transform duration-200 group-hover:translate-x-1"
                      />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer compactCta />
    </div>
  );
}
