import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import type { ServiceItem } from '../../data/services';

interface ServiceSwitcherProps {
  currentService: ServiceItem;
}

export function ServiceSwitcher({ currentService }: ServiceSwitcherProps) {
  const { services } = useCms();

  return (
    <div className="border-b border-border-subtle bg-surface-muted">
      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs text-text-secondary"
          >
            <Link to="/" className="transition-colors hover:text-text-primary">
              Beranda
            </Link>
            <ChevronRight size={14} strokeWidth={1.5} className="text-brand-accent" />
            <Link to="/#layanan" className="transition-colors hover:text-text-primary">
              Layanan
            </Link>
            <ChevronRight size={14} strokeWidth={1.5} className="text-brand-accent" />
            <span className="font-medium text-text-primary" aria-current="page">
              {currentService.name}
            </span>
          </nav>

          {/* Quick Switcher across 3 services */}
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="navigation"
            aria-label="Pindah layanan"
          >
            {services.map((service) => {
              const isActive = service.slug === currentService.slug;
              return (
                <Link
                  key={service.slug}
                  to={`/layanan/${service.slug}`}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors duration-200 ${
                    isActive
                      ? 'border-brand-primary bg-brand-primary text-text-on-dark'
                      : 'border-border-subtle bg-surface-base text-text-secondary hover:border-brand-accent hover:text-text-primary'
                  }`}
                >
                  <span className="font-mono text-[10px] opacity-75">{service.index}</span>
                  <span>{service.shortName}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
