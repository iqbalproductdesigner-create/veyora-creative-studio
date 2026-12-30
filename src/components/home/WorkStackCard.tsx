import { type CSSProperties, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ArrowRight, ArrowUpRight, Lock } from 'lucide-react';
import type { WorkItem } from '../../data/works';
import { buildGeneralWhatsAppUrl } from '../../utils/checkoutLinks';
import { CodedCmsPreview } from '../work/WorkPreviewVisual';

interface WorkStackCardProps {
  work: WorkItem;
  index: number;
  total: number;
  sectionProgress: MotionValue<number>;
  range: [number, number];
  targetScale: number;
}

export function WorkStackCard({
  work,
  index,
  total,
  sectionProgress,
  range,
  targetScale,
}: WorkStackCardProps) {
  const cardTrackRef = useRef<HTMLDivElement>(null);
  const [imgError, setImgError] = useState(false);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const isLast = index === total - 1;
  const hasPreviewImage = work.previewType === 'screenshot' && Boolean(work.previewImage) && !imgError;

  // 1. Recession as newer cards stack on top of this card (applied on outer wrapper)
  const stackScale = useTransform(sectionProgress, range, [1, isLast ? 1 : targetScale]);
  const scrimOpacity = useTransform(sectionProgress, range, [0, isLast ? 0 : 0.42]);

  // 2. Framer-style scroll entrance: noticeable rotation + lift + subtle scale straightening into sticky slot
  const { scrollYProgress: entryProgress } = useScroll({
    target: cardTrackRef,
    offset: ['start end', 'start 0.22'],
  });
  const enterRotate = useTransform(entryProgress, [0, 1], [index === 0 ? -2 : -4, 0]);
  const enterY = useTransform(entryProgress, [0, 1], [index === 0 ? 24 : 56, 0]);
  const enterScale = useTransform(entryProgress, [0, 1], [0.95, 1]);

  // 3. Inner visual parallax inside the preview frame (both desktop & mobile)
  const { scrollYProgress: parallaxProgress } = useScroll({
    target: cardTrackRef,
    offset: ['start end', 'end start'],
  });
  const imageY = useTransform(parallaxProgress, [0, 1], [-18, 18]);
  const mobileImageY = useTransform(parallaxProgress, [0, 1], [-12, 12]);

  const stickyTopDesktopPx = 96 + index * 24;
  const stickyTopMobilePx = 72 + index * 14;
  const trackStyle = {
    '--card-sticky-top': `${stickyTopDesktopPx}px`,
    '--card-sticky-top-mobile': `${stickyTopMobilePx}px`,
    zIndex: index + 1,
  } as CSSProperties;

  const formattedTotal = String(total).padStart(2, '0');

  const ctaElement = (
    <div className="space-y-2.5">
      <Link
        to={`/karya/${work.id}`}
        className="group/cta inline-flex h-11 w-full items-center justify-between rounded-lg bg-white px-4 text-sm font-medium text-text-primary transition-colors duration-200 hover:bg-surface-muted active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <span>Baca Studi Kasus</span>
        <ArrowRight
          size={16}
          strokeWidth={1.5}
          className="transition-transform duration-200 group-hover/cta:translate-x-1"
        />
      </Link>

      {work.liveUrl ? (
        <a
          href={work.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group/demo inline-flex h-9 w-full items-center justify-between rounded-lg border border-white/20 bg-black/25 px-3.5 text-xs font-medium text-white/85 backdrop-blur-xs transition-colors duration-200 hover:border-white/40 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <span>Lihat Live Demo</span>
          <ArrowUpRight
            size={14}
            strokeWidth={1.5}
            className="transition-transform duration-200 group-hover/demo:translate-x-0.5 group-hover/demo:-translate-y-0.5"
          />
        </a>
      ) : (
        <a
          href={buildGeneralWhatsAppUrl(`demo proyek ${work.title}`)}
          target="_blank"
          rel="noopener noreferrer"
          className="group/demo inline-flex h-9 w-full items-center justify-between rounded-lg border border-white/20 bg-black/25 px-3.5 text-xs font-medium text-white/85 backdrop-blur-xs transition-colors duration-200 hover:border-white/40 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <span className="inline-flex items-center gap-1.5">
            <Lock size={12} strokeWidth={1.5} />
            <span>Minta Akses Demo</span>
          </span>
          <ArrowUpRight
            size={14}
            strokeWidth={1.5}
            className="transition-transform duration-200 group-hover/demo:translate-x-0.5 group-hover/demo:-translate-y-0.5"
          />
        </a>
      )}
    </div>
  );

  return (
    <div
      ref={cardTrackRef}
      style={trackStyle}
      className="sticky top-[var(--card-sticky-top-mobile)] mb-12 last:mb-0 lg:top-[var(--card-sticky-top)] lg:mb-24 lg:last:mb-0"
    >
      {/* Outer motion layer handles stacking recession cleanly */}
      <motion.div
        style={
          prefersReducedMotion
            ? undefined
            : {
                scale: stackScale,
                transformOrigin: 'top center',
              }
        }
        className="will-change-transform"
      >
        {/* Inner motion layer handles entrance rotation, lift, and settle */}
        <motion.article
          style={
            prefersReducedMotion
              ? undefined
              : {
                  rotate: enterRotate,
                  y: enterY,
                  scale: enterScale,
                  transformOrigin: 'center bottom',
                }
          }
          className="group relative overflow-hidden rounded-2xl border border-black/15 bg-[#121418] ring-1 ring-inset ring-white/15 transition-colors duration-300 hover:ring-white/30 will-change-transform"
        >
          {/* Blurred Thumbnail Background (softer blur on mobile to avoid vertical split seams) */}
          {hasPreviewImage ? (
            <img
              src={work.previewImage}
              alt=""
              aria-hidden="true"
              loading="lazy"
              className="pointer-events-none absolute inset-0 h-full w-full scale-115 object-cover object-center blur-2xl lg:scale-110 lg:blur-[14px]"
            />
          ) : (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 scale-110 blur-2xl lg:blur-[14px]"
            >
              <CodedCmsPreview compact />
            </div>
          )}

          {/* Controlled Black Scrim Layer: vertical bottom-heavy on mobile, balanced horizontal on desktop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0B0D]/92 via-[#0B0B0D]/76 to-[#0B0B0D]/45 lg:bg-none lg:bg-black/58"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-black/35 via-transparent to-black/35 lg:block"
          />

          {/* Recession Scrim Overlay when buried behind newer stacked cards (desktop & mobile) */}
          {!prefersReducedMotion && !isLast && (
            <motion.div
              aria-hidden="true"
              style={{ opacity: scrimOpacity }}
              className="pointer-events-none absolute inset-0 z-20 bg-black"
            />
          )}

          {/* ===================== MOBILE & TABLET LAYOUT (< lg) ===================== */}
          <div className="relative z-10 flex flex-col gap-4 p-4 sm:gap-5 sm:p-6 lg:hidden">
            {/* 1. Preview Frame with Inner Scroll Parallax */}
            <Link
              to={`/karya/${work.id}`}
              aria-label={`Baca studi kasus ${work.title}`}
              className="block aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/20 bg-surface-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {hasPreviewImage ? (
                <motion.img
                  src={work.previewImage}
                  alt={`Tampilan proyek ${work.title}`}
                  loading="lazy"
                  onError={() => setImgError(true)}
                  style={prefersReducedMotion ? undefined : { y: mobileImageY }}
                  className="h-full w-full scale-[1.07] object-cover object-top will-change-transform"
                />
              ) : (
                <CodedCmsPreview compact />
              )}
            </Link>

            {/* 2. Clear Reading Hierarchy: Index + Year -> Title -> Category -> Summary */}
            <div>
              <div className="flex items-center justify-between font-mono text-[11px] text-white/70">
                <span className="tabular-nums">
                  {work.index} / {formattedTotal}
                </span>
                <span className="tabular-nums">{work.year}</span>
              </div>

              <h3 className="mt-2 text-xl font-medium tracking-[-0.02em] text-white sm:text-2xl">
                {work.title}
              </h3>

              <p className="mt-1 text-xs text-white/70">{work.category}</p>

              <p className="mt-3 text-[13px] leading-[1.55] text-white/85 sm:text-sm">
                {work.summary}
              </p>
            </div>

            {/* 3. Compact Metadata Strip: Role inline + Wrapped Feature Tags */}
            <div className="space-y-3 border-t border-white/12 pt-4">
              <div className="flex items-center justify-between gap-4 text-xs">
                <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-white/60">
                  Peran
                </span>
                <span className="text-right font-medium text-white/90">{work.role}</span>
              </div>

              <ul className="flex flex-wrap gap-1.5">
                {work.highlights.map((item) => (
                  <li
                    key={item}
                    className="rounded-md border border-white/15 bg-white/8 px-2.5 py-1 text-[11px] text-white/85"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* 4. Action CTA */}
            <div className="pt-1">{ctaElement}</div>
          </div>

          {/* ===================== DESKTOP 3-COLUMN LAYOUT (lg+) ===================== */}
          <div className="relative z-10 hidden min-h-[464px] grid-cols-12 items-stretch gap-8 p-10 lg:grid">
            {/* Left Column: Summary & Project Name */}
            <div className="col-span-4 flex flex-col justify-between gap-8">
              <div>
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-white/75">
                  Ringkasan
                </p>
                <p className="mt-2.5 text-sm leading-[1.5] text-white/90">
                  {work.summary}
                </p>
              </div>

              <div>
                <div className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-white/75">
                  <span className="tabular-nums">
                    {work.index} / {formattedTotal}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Nama Proyek</span>
                </div>
                <h3 className="mt-2 text-[28px] leading-[1.18] font-medium tracking-[-0.025em] text-white">
                  {work.title}
                </h3>
              </div>
            </div>

            {/* Center Column: Framed Preview with Inner Scroll Parallax */}
            <div className="col-span-5 flex items-center">
              <Link
                to={`/karya/${work.id}`}
                data-cursor="Lihat Studi Kasus"
                aria-label={`Baca studi kasus ${work.title}`}
                className="group/media block aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/20 bg-surface-dark transition-[border-color] duration-300 hover:border-white/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {hasPreviewImage ? (
                  <motion.img
                    src={work.previewImage}
                    alt={`Tampilan proyek ${work.title}`}
                    loading="lazy"
                    onError={() => setImgError(true)}
                    style={prefersReducedMotion ? undefined : { y: imageY }}
                    className="h-full w-full scale-[1.06] object-cover object-top transition-transform duration-500 ease-out group-hover/media:scale-[1.095] will-change-transform"
                  />
                ) : (
                  <div className="h-full w-full transition-transform duration-500 ease-out group-hover/media:scale-[1.02]">
                    <CodedCmsPreview compact />
                  </div>
                )}
              </Link>
            </div>

            {/* Right Column: Structured Metadata & Action CTA */}
            <div className="col-span-3 flex flex-col justify-between gap-6 pl-4">
              <dl className="space-y-5">
                <div>
                  <dt className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-white/75">
                    Tahun
                  </dt>
                  <dd className="mt-1 font-mono text-sm font-medium tabular-nums text-white">
                    {work.year}
                  </dd>
                </div>

                <div>
                  <dt className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-white/75">
                    Peran
                  </dt>
                  <dd className="mt-1 text-sm text-white">{work.role}</dd>
                </div>

                <div>
                  <dt className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-white/75">
                    Kategori &amp; Fitur
                  </dt>
                  <dd className="mt-1 text-xs text-white/80">{work.category}</dd>
                  <ul className="mt-2.5 space-y-1 text-xs text-white/90">
                    {work.highlights.map((item) => (
                      <li key={item} className="leading-[1.5]">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </dl>

              <div className="pt-2">{ctaElement}</div>
            </div>
          </div>
        </motion.article>
      </motion.div>
    </div>
  );
}
