import { Link } from 'react-router-dom';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ArrowUpRight, CalendarClock, Copy, Mail, MessageCircle } from 'lucide-react';
import { NAV_LINKS } from '../../data/studio';
import { useCms } from '../../context/CmsContext';
import { useToast } from '../../context/ToastContext';
import { buildGeneralWhatsAppUrl } from '../../utils/checkoutLinks';
import { FadeIn } from '../motion/FadeIn';
import { Magnetic } from '../motion/Magnetic';

interface FooterProps {
  compactCta?: boolean;
  stageProgress?: MotionValue<number>;
}

export function Footer({ compactCta = false, stageProgress }: FooterProps) {
  const { studio } = useCms();
  const { showToast } = useToast();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const shouldAnimateStage = Boolean(stageProgress) && !prefersReducedMotion;
  const fallbackMotion = useMotionValue(1);
  const activeStage = stageProgress ?? fallbackMotion;

  const stageClipPath = useTransform(
    activeStage,
    [0, 1],
    [
      'polygon(0px 24px, 100% 160px, 100% 100%, 0px 100%)',
      'polygon(0px 0px, 100% 0px, 100% 100%, 0px 100%)',
    ]
  );

  const whatsappHref = buildGeneralWhatsAppUrl();
  const emailHref = `mailto:${studio.contact.email}?subject=${encodeURIComponent(
    `Diskusi Proyek — ${studio.name}`
  )}`;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(studio.contact.email);
      showToast('Email studio berhasil disalin', 'success');
    } catch {
      showToast(`Email studio: ${studio.contact.email}`, 'info');
    }
  };

  return (
    <footer
      data-nav-theme="dark"
      className={`relative overflow-hidden text-text-on-dark ${
        shouldAnimateStage ? 'bg-surface-muted' : 'bg-[#09090D]'
      }`}
    >
      {/* Diagonal Clip-Path Dark Stage Backdrop (HomePage scroll transition) */}
      {shouldAnimateStage && (
        <motion.div
          aria-hidden="true"
          style={{ clipPath: stageClipPath }}
          className="pointer-events-none absolute inset-0 z-0 bg-[#09090D] will-change-[clip-path]"
        />
      )}

      {/* Atmospheric Purple Horizon Glow (Schmidt-inspired horizon sweep in Veyora violet-indigo) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background: [
            'radial-gradient(92% 62% at 50% 106%, rgba(128, 78, 198, 0.54) 0%, rgba(70, 42, 134, 0.34) 42%, rgba(20, 16, 40, 0.14) 68%, transparent 86%)',
            'radial-gradient(48% 42% at 86% 96%, rgba(176, 86, 152, 0.34) 0%, transparent 72%)',
            'radial-gradient(44% 38% at 14% 100%, rgba(84, 72, 178, 0.28) 0%, transparent 70%)',
          ].join(', '),
        }}
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Top Editorial CTA Block */}
        {!compactCta && (
          <div className="pt-20 pb-12 lg:pt-28 lg:pb-16">
            <FadeIn>
              <h2 className="max-w-3xl text-3xl leading-[1.15] font-medium tracking-[-0.03em] text-white sm:text-4xl lg:text-[46px]">
                Punya proyek atau ingin{' '}
                <span className="text-white/50">
                  diskusi kebutuhan bisnis Anda terlebih dahulu?
                </span>
              </h2>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Magnetic strength={0.16}>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-white px-5 text-sm font-medium text-[#09090D] transition-[background-color,transform] duration-200 hover:-translate-y-0.5 hover:bg-white/90 active:scale-[0.98]"
                  >
                    <MessageCircle size={15} strokeWidth={1.75} />
                    <span>Chat WhatsApp</span>
                    <ArrowUpRight
                      size={15}
                      strokeWidth={1.75}
                      className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </a>
                </Magnetic>

                <a
                  href={emailHref}
                  className="group inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-white/20 bg-white/5 px-5 text-sm font-medium text-white backdrop-blur-xs transition-[background-color,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-white/40 hover:bg-white/10 active:scale-[0.98]"
                >
                  <Mail size={15} strokeWidth={1.5} />
                  <span>Kirim Email</span>
                  <ArrowUpRight
                    size={15}
                    strokeWidth={1.5}
                    className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </a>

                <Link
                  to="/konsultasi"
                  className="group inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-white/15 px-5 text-sm font-medium text-white/80 transition-[border-color,color,transform] duration-200 hover:-translate-y-0.5 hover:border-white/35 hover:text-white active:scale-[0.98]"
                >
                  <CalendarClock size={15} strokeWidth={1.5} />
                  <span>Jadwal Offline</span>
                </Link>
              </div>
            </FadeIn>
          </div>
        )}

        {/* Schmidt-Inspired 2-Column Footer Row: Stacked Nav (Left) | Icons & Contact Stack (Right) */}
        <div
          className={`flex flex-col justify-between gap-10 border-t border-white/10 py-10 md:flex-row md:items-start md:py-12 ${
            compactCta ? 'pt-14' : ''
          }`}
        >
          {/* Left: Vertical Editorial Navigation */}
          <nav aria-label="Navigasi footer" className="flex flex-col items-start gap-2.5">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className="text-base font-medium text-white/85 transition-[color,transform] duration-200 hover:translate-x-1 hover:text-white sm:text-[17px]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/konsultasi"
              className="text-base font-medium text-white/85 transition-[color,transform] duration-200 hover:translate-x-1 hover:text-white sm:text-[17px]"
            >
              Konsultasi Offline
            </Link>
          </nav>

          {/* Right: Crisp Contact Icon Row + Right-Aligned Direct Contact Stack */}
          <div className="flex flex-col items-start gap-4 md:items-end md:text-right">
            {/* Compact Icon Cluster (WhatsApp, Email, Copy Email, Offline Schedule) */}
            <div className="flex items-center gap-2.5">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Hubungi Veyora via WhatsApp"
                title="WhatsApp"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-white transition-[background-color,border-color,color,transform] duration-200 hover:-translate-y-0.5 hover:border-white hover:bg-white hover:text-[#09090D] active:scale-95"
              >
                <MessageCircle size={18} strokeWidth={1.6} />
              </a>

              <a
                href={emailHref}
                aria-label="Kirim Email ke Veyora"
                title="Kirim Email"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-white transition-[background-color,border-color,color,transform] duration-200 hover:-translate-y-0.5 hover:border-white hover:bg-white hover:text-[#09090D] active:scale-95"
              >
                <Mail size={18} strokeWidth={1.6} />
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label="Salin alamat email studio"
                title="Salin Email"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-white transition-[background-color,border-color,color,transform] duration-200 hover:-translate-y-0.5 hover:border-white hover:bg-white hover:text-[#09090D] active:scale-95"
              >
                <Copy size={17} strokeWidth={1.6} />
              </button>

              <Link
                to="/konsultasi"
                aria-label="Ajukan Jadwal Konsultasi Offline"
                title="Jadwal Konsultasi Offline"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-white transition-[background-color,border-color,color,transform] duration-200 hover:-translate-y-0.5 hover:border-white hover:bg-white hover:text-[#09090D] active:scale-95"
              >
                <CalendarClock size={18} strokeWidth={1.6} />
              </Link>
            </div>

            {/* Clean Contact Info Stack */}
            <div className="space-y-1.5 text-sm">
              <p className="text-white/85">
                <span className="text-white/50">E-mail: </span>
                <a
                  href={emailHref}
                  className="font-medium text-white transition-colors hover:text-white/80"
                >
                  {studio.contact.email}
                </a>
              </p>
              <p>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-sm tabular-nums text-white/80 transition-colors hover:text-white"
                >
                  {studio.contact.whatsappDisplay}
                </a>
              </p>
              <p className="max-w-xs text-xs leading-[1.55] text-white/50 md:ml-auto">
                {studio.location} · {studio.serviceArea}
              </p>
            </div>
          </div>
        </div>

        {/* Giant Editorial Wordmark Anchor Riding the Purple Horizon Glow */}
        <div className="flex items-center justify-center gap-4 pt-4 pb-8 select-none sm:gap-6 sm:pt-6 sm:pb-10">
          <img
            src="/logo-veyora-white.svg"
            alt="Logo Veyora Creative Studio"
            width={116}
            height={116}
            className="h-[clamp(2.6rem,10.2vw,6.8rem)] w-[clamp(2.6rem,10.2vw,6.8rem)] shrink-0 object-contain opacity-95"
          />
          <span className="text-[clamp(3.4rem,13.5vw,9.2rem)] leading-[0.86] font-semibold tracking-[-0.04em] text-white/95">
            {studio.wordmark.toLowerCase()}
          </span>
        </div>

        {/* Bottom Copyright Strip */}
        <div className="flex flex-col gap-2 border-t border-white/10 py-6 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {studio.name}. Seluruh hak cipta dilindungi.
          </p>
          <p>Dirancang &amp; dikembangkan di {studio.location}</p>
        </div>
      </div>
    </footer>
  );
}
