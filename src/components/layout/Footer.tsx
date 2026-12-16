import { Link } from 'react-router-dom';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ArrowUpRight, Mail, MapPin, MessageCircle } from 'lucide-react';
import { NAV_LINKS } from '../../data/studio';
import { useCms } from '../../context/CmsContext';
import { buildGeneralWhatsAppUrl } from '../../utils/checkoutLinks';
import { FadeIn } from '../motion/FadeIn';

interface FooterProps {
  compactCta?: boolean;
  stageProgress?: MotionValue<number>;
}

export function Footer({ compactCta = false, stageProgress }: FooterProps) {
  const { studio, services } = useCms();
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

  return (
    <footer
      data-nav-theme="dark"
      className={`relative text-text-on-dark ${
        shouldAnimateStage ? 'bg-surface-muted' : 'bg-surface-dark'
      }`}
    >
      {shouldAnimateStage && (
        <motion.div
          aria-hidden="true"
          style={{ clipPath: stageClipPath }}
          className="pointer-events-none absolute inset-0 z-0 bg-surface-dark will-change-[clip-path]"
        />
      )}
      <div className="relative z-10">
      {/* Closing CTA Block */}
      {!compactCta && (
        <div className="border-b border-border-dark">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
            <FadeIn>
              <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <p className="mb-4 text-sm font-medium text-text-on-dark-secondary">
                    Mulai Diskusi · {studio.location}
                  </p>
                  <h2 className="text-3xl font-medium tracking-[-0.025em] text-text-on-dark sm:text-4xl lg:text-5xl lg:leading-[1.12]">
                    Punya Proyek atau Ingin Diskusi Dulu?
                  </h2>
                  <p className="mt-5 max-w-xl text-base leading-relaxed text-text-on-dark-secondary">
                    Ceritakan kebutuhan bisnis atau produk digital Anda. Kami bantu petakan struktur,
                    estimasi waktu, dan opsi paket yang paling masuk akal sebelum mulai bekerja.
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex h-12 items-center justify-center gap-2.5 rounded-lg bg-surface-base px-5 text-sm font-medium text-text-primary transition-colors duration-200 hover:bg-surface-muted"
                  >
                    <MessageCircle size={16} strokeWidth={1.5} />
                    <span>WhatsApp</span>
                    <span className="rounded border border-border-subtle bg-surface-muted px-2 py-0.5 text-[11px] font-medium text-brand-accent">
                      Prioritas · Respon Cepat
                    </span>
                  </a>
                  <a
                    href={emailHref}
                    className="group inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-border-dark px-5 text-sm font-medium text-text-on-dark transition-colors duration-200 hover:border-brand-accent hover:bg-surface-dark-elevated"
                  >
                    <Mail size={16} strokeWidth={1.5} />
                    <span>Kirim Email</span>
                    <ArrowUpRight
                      size={16}
                      strokeWidth={1.5}
                      className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </a>
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      )}

      {/* Footer Directory */}
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-4">
            <Link to="/" className="inline-flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-surface-base p-1">
                <img
                  src="/logo-veyora.png"
                  alt="Logo Veyora Creative Studio"
                  width={24}
                  height={24}
                  className="h-6 w-6 object-contain"
                />
              </span>
              <span className="text-[15px] font-semibold tracking-[0.14em] text-text-on-dark">
                {studio.wordmark}
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-text-on-dark-secondary">
              {studio.name} — studio desain &amp; pengembangan produk digital berbasis di{' '}
              {studio.location}. Membawa standar ketelitian desain sistem enterprise ke website
              bisnis dan UMKM.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 text-sm text-text-on-dark-secondary">
              <MapPin size={16} strokeWidth={1.5} className="shrink-0" />
              <span>{studio.serviceArea}</span>
            </div>
          </div>

          {/* Navigation */}
          <div className="md:col-span-2">
            <h3 className="text-sm font-medium text-text-on-dark">Navigasi</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-text-on-dark-secondary">
              {NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    to={item.href}
                    className="transition-colors duration-200 hover:text-text-on-dark"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div className="md:col-span-2">
            <h3 className="text-sm font-medium text-text-on-dark">Layanan</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-text-on-dark-secondary">
              {services.map((service) => (
                <li key={service.slug}>
                  <Link
                    to={`/layanan/${service.slug}`}
                    className="transition-colors duration-200 hover:text-text-on-dark"
                  >
                    {service.shortName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="md:col-span-4">
            <h3 className="text-sm font-medium text-text-on-dark">Kontak Resmi</h3>
            <ul className="mt-4 space-y-3 text-sm text-text-on-dark-secondary">
              <li>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 transition-colors duration-200 hover:text-text-on-dark"
                >
                  <MessageCircle size={16} strokeWidth={1.5} className="shrink-0" />
                  <span className="tabular-nums">{studio.contact.whatsappDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${studio.contact.email}`}
                  className="inline-flex items-center gap-2 transition-colors duration-200 hover:text-text-on-dark"
                >
                  <Mail size={16} strokeWidth={1.5} className="shrink-0" />
                  <span>{studio.contact.email}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-border-dark pt-6 text-xs text-text-on-dark-secondary sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {studio.name}. Seluruh hak cipta dilindungi.</p>
          <p>Dirancang &amp; dikembangkan di {studio.location}</p>
        </div>
      </div>
      </div>
    </footer>
  );
}
