import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { NAV_LINKS, STUDIO } from '../../data/studio';
import { EDITORIAL_EASE } from '../../lib/motion';
import { Magnetic } from '../motion/Magnetic';

interface NavbarProps {
  transparentOverDark?: boolean;
}

export function Navbar({ transparentOverDark = false }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [sectionTheme, setSectionTheme] = useState<'dark' | 'light'>(
    transparentOverDark ? 'dark' : 'light'
  );
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const [activeHref, setActiveHref] = useState<string | null>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.hash]);

  // Detect scroll state AND the theme of whichever [data-nav-theme] section sits behind the navbar
  useEffect(() => {
    let rafId = 0;

    const evaluateNavbarState = () => {
      const y = window.scrollY;
      setScrolled(y > 40);

      const probeY = 44; // vertical center of the navbar
      const themedNodes = document.querySelectorAll<HTMLElement>('[data-nav-theme]');
      let detected: 'dark' | 'light' = transparentOverDark && y <= 40 ? 'dark' : 'light';

      for (const el of themedNodes) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom > probeY) {
          const val = el.dataset.navTheme;
          if (val === 'dark' || val === 'light') {
            detected = val;
            break;
          }
        }
      }

      setSectionTheme(detected);

      // Active section scroll-spy on homepage
      if (location.pathname === '/') {
        const spyOffset = 140;
        let currentActive: string | null = null;
        for (const item of NAV_LINKS) {
          if (!item.href.startsWith('/#')) continue;
          const secId = item.href.replace('/#', '');
          const secEl = document.getElementById(secId);
          if (!secEl) continue;
          const rect = secEl.getBoundingClientRect();
          if (rect.top <= spyOffset && rect.bottom > spyOffset) {
            currentActive = item.href;
            break;
          }
        }
        setActiveHref(currentActive);
      } else {
        setActiveHref(null);
      }
    };

    const onScrollOrResize = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(evaluateNavbarState);
    };

    evaluateNavbarState();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [transparentOverDark, location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!href.startsWith('/#')) return;
    e.preventDefault();
    const targetId = href.replace('/#', '');
    setMenuOpen(false);

    if (location.pathname === '/') {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        window.history.replaceState(null, '', `/#${targetId}`);
      }
    } else {
      navigate(`/#${targetId}`);
    }
  };

  const isDark = sectionTheme === 'dark' && !menuOpen;
  const isFloating = scrolled && !menuOpen;

  return (
    <header
      className={`${
        transparentOverDark ? 'fixed inset-x-0 top-0' : 'sticky top-0'
      } z-50 transition-[padding] duration-300 ${isFloating ? 'px-3 pt-3 sm:px-6' : 'px-0 pt-0'}`}
    >
      <div
        className={`relative mx-auto overflow-hidden transition-[max-width,border-radius,background-color,border-color,color,box-shadow] duration-300 ${
          isFloating
            ? 'max-w-5xl rounded-2xl border shadow-[0_12px_36px_rgba(11,11,13,0.12)] backdrop-blur-md'
            : 'max-w-full rounded-none border-b'
        } ${
          isDark
            ? isFloating
              ? 'border-white/15 bg-[#0B0B0D]/82 text-text-on-dark'
              : 'border-white/10 bg-transparent text-text-on-dark'
            : isFloating
              ? 'border-border-subtle bg-surface-base/88 text-text-primary'
              : 'border-border-subtle bg-surface-base/95 text-text-primary backdrop-blur-sm'
        }`}
      >
        <div
          className={`mx-auto flex items-center justify-between transition-[height,padding] duration-300 ${
            isFloating
              ? 'h-14 px-4 sm:px-5'
              : 'h-16 max-w-6xl px-4 sm:px-6 lg:h-20 lg:px-8'
          }`}
        >
          {/* Brand */}
          <Link
            to="/"
            className="group flex items-center gap-2.5 rounded-lg py-1 focus-visible:outline-2 focus-visible:outline-offset-4"
            aria-label="Beranda Veyora Creative Studio"
          >
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors duration-300 ${
                isDark ? 'bg-surface-base p-1' : 'bg-transparent'
              }`}
            >
              <img
                src="/logo-veyora.png"
                alt="Logo Veyora Creative Studio"
                width={28}
                height={28}
                className="h-full w-full object-contain"
              />
            </span>
            <span
              className={`text-[14px] font-semibold tracking-[0.14em] transition-colors duration-300 sm:text-[15px] ${
                isDark ? 'text-text-on-dark' : 'text-text-primary'
              }`}
            >
              {STUDIO.wordmark}
            </span>
          </Link>

          {/* Desktop Nav — Sliding Pill + Rolling Text Hover */}
          <nav
            aria-label="Navigasi utama"
            onMouseLeave={() => setHoveredHref(null)}
            className="hidden items-center gap-1 md:flex"
          >
            {NAV_LINKS.map((item) => {
              const isHovered = hoveredHref === item.href;
              const isActive = activeHref === item.href;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'location' : undefined}
                  onMouseEnter={() => setHoveredHref(item.href)}
                  onFocus={() => setHoveredHref(item.href)}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className={`relative rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-200 ${
                    isDark
                      ? isHovered || isActive
                        ? 'text-text-on-dark'
                        : 'text-text-on-dark-secondary'
                      : isHovered || isActive
                        ? 'text-text-primary'
                        : 'text-text-secondary'
                  }`}
                >
                  {isHovered && (
                    <motion.span
                      layoutId="veyora-nav-hover-pill"
                      transition={{ duration: 0.26, ease: EDITORIAL_EASE }}
                      className={`absolute inset-0 -z-10 rounded-full ${
                        isDark ? 'bg-white/12' : 'bg-surface-muted'
                      }`}
                    />
                  )}
                  <span className="relative block h-5 overflow-hidden leading-5">
                    <span
                      className={`block transition-transform duration-300 ease-out ${
                        !prefersReducedMotion && isHovered ? '-translate-y-full' : 'translate-y-0'
                      }`}
                    >
                      {item.label}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`block transition-transform duration-300 ease-out ${
                        !prefersReducedMotion && isHovered ? '-translate-y-full' : 'translate-y-0'
                      }`}
                    >
                      {item.label}
                    </span>
                  </span>
                  {isActive && (
                    <motion.span
                      layoutId="veyora-nav-active-dot"
                      transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                      aria-hidden="true"
                      className={`absolute bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full ${
                        isDark ? 'bg-white' : 'bg-brand-primary'
                      }`}
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden items-center md:flex">
            <Magnetic strength={0.16}>
              <a
                href="/#layanan"
                onClick={(e) => handleNavClick(e, '/#layanan')}
                className={`group inline-flex h-9 items-center gap-2 rounded-full px-4 text-xs font-medium transition-colors duration-200 active:scale-[0.99] sm:text-sm ${
                  isDark
                    ? 'bg-surface-base text-text-primary hover:bg-surface-muted'
                    : 'bg-brand-primary text-text-on-dark hover:bg-brand-primary-hover'
                }`}
              >
                <span>Mulai Proyek</span>
                <ArrowUpRight
                  size={15}
                  strokeWidth={1.5}
                  className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </a>
            </Magnetic>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors duration-200 md:hidden ${
              isDark
                ? 'border-white/20 text-text-on-dark hover:bg-white/10'
                : 'border-border-subtle text-text-primary hover:bg-surface-muted'
            }`}
          >
            {menuOpen ? <X size={18} strokeWidth={1.5} /> : <Menu size={18} strokeWidth={1.5} />}
          </button>
        </div>

        {/* Subtle 2px Global Scroll Progress Hairline */}
        <motion.div
          aria-hidden="true"
          style={{
            scaleX: prefersReducedMotion ? scrollYProgress : smoothProgress,
            transformOrigin: 'left center',
          }}
          className={`pointer-events-none absolute inset-x-0 bottom-0 h-[2px] transition-opacity duration-300 ${
            !scrolled
              ? 'opacity-0'
              : isDark
                ? 'bg-white/65 opacity-100'
                : 'bg-brand-primary opacity-100'
          }`}
        />
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-nav-drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
            className="overflow-hidden border-b border-border-subtle bg-surface-base md:hidden"
          >
            <nav
              aria-label="Navigasi mobile"
              className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4 sm:px-6"
            >
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className="flex h-11 items-center justify-between rounded-lg px-3 text-sm font-medium text-text-primary transition-colors hover:bg-surface-muted"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight size={16} strokeWidth={1.5} className="text-brand-accent" />
                </a>
              ))}
              <div className="mt-3 border-t border-border-subtle pt-4">
                <a
                  href="/#layanan"
                  onClick={(e) => handleNavClick(e, '/#layanan')}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-primary px-4 text-sm font-medium text-text-on-dark transition-colors hover:bg-brand-primary-hover"
                >
                  <span>Mulai Proyek</span>
                  <ArrowUpRight size={16} strokeWidth={1.5} />
                </a>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
