import { Link } from 'react-router-dom';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ArrowUpRight, CalendarClock, Copy, Mail, MapPin, MessageCircle } from 'lucide-react';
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

      {/* Subtle Atmospheric Bottom Radial Gradient Glow (Datawizz-inspired deep indigo & warm ember) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background: [
            'radial-gradient(52% 48% at 54% 92%, rgba(99, 68, 132, 0.34) 0%, rgba(30, 41, 82, 0.22) 42%, transparent 74%)',
            'radial-gradient(38% 36% at 46% 100%, rgba(168, 74, 88, 0.28) 0%, transparent 68%)',
          ].join(', '),
        }}
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Top Editorial CTA Block */}
        {!compactCta && (
          <div className="pt-20 pb-14 lg:pt-28 lg:pb-16">
            <FadeIn>
              <p className="inline-flex items-center gap-2 font-mono text-xs text-white/60">
                <span className="h-1.5 w-1.5 rounded-full bg-white/50" aria-hidden="true" />
                <span>Mulai Diskusi · {studio.location}</span>
              </p>

              <h2 className="mt-5 max-w-3xl text-3xl leading-[1.16] font-medium tracking-[-0.03em] text-white sm:text-4xl lg:text-[46px]">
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
                    className="group inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-white px-5 text-sm font-medium text-[#09090D] transition-colors duration-200 hover:bg-white/90 active:scale-[0.99]"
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
                  className="group inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-white/20 bg-white/5 px-5 text-sm font-medium text-white backdrop-blur-xs transition-colors duration-200 hover:border-white/40 hover:bg-white/10 active:scale-[0.99]"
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
                  className="group inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-white/15 px-5 text-sm font-medium text-white/80 transition-colors duration-200 hover:border-white/35 hover:text-white active:scale-[0.99]"
                >
                  <CalendarClock size={15} strokeWidth={1.5} />
                  <span>Jadwal Offline</span>
                </Link>
              </div>
            </FadeIn>
          </div>
        )}

        {/* Middle Contact & Horizontal Navigation Row (Clean Datawizz Rhythm) */}
        <div
          className={`flex flex-col justify-between gap-8 border-t border-white/10 py-10 md:flex-row md:items-end ${
            compactCta ? 'pt-14' : ''
          }`}
        >
          <div className="space-y-2.5">
            <p className="text-xs text-white/45">Hubungi langsung:</p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <div className="inline-flex items-center gap-2">
                <a
                  href={emailHref}
                  className="group inline-flex items-center gap-1.5 text-sm font-medium text-white transition-colors hover:text-white/80 sm:text-base"
                >
                  <span>{studio.contact.email}</span>
                  <ArrowUpRight
                    size={15}
                    strokeWidth={1.5}
                    className="text-white/60 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Salin alamat email studio"
                  className="inline-flex h-7 items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 text-[11px] font-medium text-white/75 transition-colors duration-200 hover:border-white/35 hover:bg-white/10 hover:text-white active:scale-[0.98]"
                >
                  <Copy size={11} strokeWidth={1.5} />
                  <span>Salin</span>
                </button>
              </div>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-mono text-sm tabular-nums text-white/75 transition-colors hover:text-white"
              >
                <span>{studio.contact.whatsappDisplay}</span>
              </a>
            </div>
            <p className="inline-flex items-center gap-1.5 text-xs text-white/50">
              <MapPin size={13} strokeWidth={1.5} className="shrink-0" />
              <span>{studio.serviceArea}</span>
            </p>
          </div>

          <nav aria-label="Navigasi footer" className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className="text-sm font-medium text-white/75 transition-colors duration-200 hover:text-white"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/konsultasi"
              className="text-sm font-medium text-white/75 transition-colors duration-200 hover:text-white"
            >
              Konsultasi
            </Link>
          </nav>
        </div>

        {/* Giant Editorial Wordmark Anchor */}
        <div className="flex items-center justify-center gap-4 pt-6 pb-8 select-none sm:gap-6 sm:pt-8 sm:pb-10">
          <img
            src="/logo-veyora-white.svg"
            alt="Logo Veyora Creative Studio"
            width={112}
            height={112}
            className="h-[clamp(2.5rem,9.8vw,6.5rem)] w-[clamp(2.5rem,9.8vw,6.5rem)] shrink-0 object-contain"
          />
          <span className="text-[clamp(3.2rem,13vw,8.75rem)] leading-[0.88] font-semibold tracking-[-0.04em] text-white">
            {studio.wordmark.toLowerCase()}
          </span>
        </div>

        {/* Bottom Copyright Strip */}
        <div className="flex flex-col gap-2 border-t border-white/10 py-6 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {studio.name}. Seluruh hak cipta dilindungi.
          </p>
          <p>Dirancang &amp; dikembangkan di {studio.location}</p>
        </div>
      </div>
    </footer>
  );
}
