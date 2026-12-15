import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { NAV_LINKS, STUDIO } from '../../data/studio';
import { EDITORIAL_EASE } from '../motion/RevealText';

interface NavbarProps {
  transparentOverDark?: boolean;
}

export function Navbar({ transparentOverDark = false }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isDarkMode = transparentOverDark && !scrolled && !menuOpen;

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!transparentOverDark) {
      setScrolled(false);
      return;
    }

    const onScroll = () => {
      setScrolled(window.scrollY > 48);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [transparentOverDark]);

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

  return (
    <header
      className={`${
        transparentOverDark ? 'fixed inset-x-0 top-0' : 'sticky top-0'
      } z-50 transition-colors duration-300 ${
        isDarkMode
          ? 'border-b border-white/10 bg-transparent'
          : 'border-b border-border-subtle bg-surface-base/95 backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:h-20 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          className="group flex items-center gap-3 rounded-lg py-1 focus-visible:outline-2 focus-visible:outline-offset-4"
          aria-label="Beranda Veyora Creative Studio"
        >
          <span
            className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors duration-300 ${
              isDarkMode ? 'bg-surface-base p-1' : 'bg-transparent'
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
            className={`text-[15px] font-semibold tracking-[0.14em] transition-colors duration-300 ${
              isDarkMode ? 'text-text-on-dark' : 'text-text-primary'
            }`}
          >
            {STUDIO.wordmark}
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Navigasi utama" className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleNavClick(e, item.href)}
              className={`editorial-link text-sm font-medium transition-colors duration-200 ${
                isDarkMode
                  ? 'text-text-on-dark-secondary hover:text-text-on-dark'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden items-center md:flex">
          <a
            href="/#layanan"
            onClick={(e) => handleNavClick(e, '/#layanan')}
            className={`group inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-medium transition-colors duration-200 active:scale-[0.99] ${
              isDarkMode
                ? 'bg-surface-base text-text-primary hover:bg-surface-muted'
                : 'bg-brand-primary text-text-on-dark hover:bg-brand-primary-hover'
            }`}
          >
            <span>Mulai Proyek</span>
            <ArrowUpRight
              size={16}
              strokeWidth={1.5}
              className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </a>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors duration-200 md:hidden ${
            isDarkMode
              ? 'border-white/20 text-text-on-dark hover:bg-white/10'
              : 'border-border-subtle text-text-primary hover:bg-surface-muted'
          }`}
        >
          {menuOpen ? <X size={18} strokeWidth={1.5} /> : <Menu size={18} strokeWidth={1.5} />}
        </button>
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
            className="overflow-hidden border-t border-border-subtle bg-surface-base md:hidden"
          >
            <nav aria-label="Navigasi mobile" className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4 sm:px-6">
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
