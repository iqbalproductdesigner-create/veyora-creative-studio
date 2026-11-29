import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, ChevronLeft, ChevronRight, Share2, X } from 'lucide-react';
import { toast } from 'sonner';
import { useContent } from '../../context/ContentContext';

export default function PortfolioDrawer({ item, open, onOpenChange }) {
  const [activeImage, setActiveImage] = useState(0);
  const drawerRef = useRef(null);
  const closeRef = useRef(null);
  const { services = [] } = useContent();
  const images = useMemo(() => {
    if (!item) return [];
    return [...new Set([item.thumbnail, item.cover_image, item.image, ...(item.gallery || []), ...(item.images || [])].filter((image) => typeof image === 'string' && image.trim()))];
  }, [item]);
  const title = item?.project_name || item?.title || '';
  const relatedSlugs = [...(item?.related_services || []), item?.related_service].filter(Boolean);
  const relatedService = services.find((service) => relatedSlugs.includes(service.slug)) || services.find((service) => service.category && service.category === item?.category);
  const serviceUrl = relatedService ? `/services/${relatedService.slug}` : '/#services';

  useEffect(() => {
    setActiveImage(0);
  }, [item]);

  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onOpenChange(false);
      if (event.key !== 'Tab' || !drawerRef.current) return;
      const focusable = [...drawerRef.current.querySelectorAll('a[href], button:not([disabled])')];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
      previousFocus?.focus?.();
    };
  }, [open, onOpenChange]);

  if (!open || !item) return null;

  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title, text: item.overview || item.description || title, url: window.location.href });
      else { await navigator.clipboard.writeText(window.location.href); toast.success('Tautan berhasil disalin'); }
    } catch (error) {
      if (error.name !== 'AbortError') toast.error('Tautan belum bisa dibagikan');
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex justify-end" data-testid="portfolio-drawer">
      <button type="button" aria-label="Tutup detail portofolio" className="absolute inset-0 cursor-default bg-black/75 backdrop-blur-sm" onClick={() => onOpenChange(false)} />
      <aside ref={drawerRef} role="dialog" aria-modal="true" aria-labelledby="portfolio-drawer-title" tabIndex={-1} className="relative z-10 flex h-[100dvh] w-full flex-col overflow-hidden border-l border-[#1D292E] bg-[#0E1418] text-white shadow-2xl outline-none md:w-[min(42rem,64vw)]">
        <button ref={closeRef} type="button" onClick={() => onOpenChange(false)} aria-label="Tutup" className="absolute right-4 top-4 z-20 grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-[#080D10]/80 text-white backdrop-blur transition-colors hover:border-[#C8F53D] hover:text-[#C8F53D]"><X className="h-5 w-5" /></button>

        <div tabIndex={0} aria-label="Konten proyek" className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-8 focus-visible:outline-none">
          <div className="relative aspect-[1.15] w-full bg-[#11191D] sm:aspect-[1.5]">
            {images[activeImage] && <img src={images[activeImage]} alt={`${title} — gambar ${activeImage + 1}`} className="h-full w-full object-cover" />}
            {images.length > 1 && <>
              <button type="button" aria-label="Gambar sebelumnya" onClick={() => setActiveImage((activeImage + images.length - 1) % images.length)} className="absolute left-4 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-black/60 text-white backdrop-blur hover:bg-black"><ChevronLeft /></button>
              <button type="button" aria-label="Gambar berikutnya" onClick={() => setActiveImage((activeImage + 1) % images.length)} className="absolute right-4 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-black/60 text-white backdrop-blur hover:bg-black"><ChevronRight /></button>
            </>}
          </div>
          {images.length > 1 && <div className="flex gap-2 overflow-x-auto px-5 pt-4 sm:px-8">{images.map((image, index) => <button type="button" key={image} onClick={() => setActiveImage(index)} aria-label={`Pilih gambar ${index + 1}`} aria-pressed={index === activeImage} className={`h-16 w-20 shrink-0 overflow-hidden rounded-lg border transition-colors ${index === activeImage ? 'border-[#C8F53D]' : 'border-[#29383E]'}`}><img src={image} alt="" className="h-full w-full object-cover" /></button>)}</div>}
          <div className="space-y-7 px-5 py-7 sm:px-8 sm:py-9">
            <div>
              {item.category && <p className="text-xs uppercase tracking-[.18em] text-[#C8F53D]">{item.category}</p>}
              <h2 id="portfolio-drawer-title" className="mt-3 font-head text-3xl font-semibold tracking-[-.03em] sm:text-4xl">{title}</h2>
              {(item.overview || item.description) && <p className="mt-4 max-w-2xl text-sm leading-7 text-[#AAB5B8] sm:text-base">{item.overview || item.description}</p>}
            </div>
            {(item.challenge || item.solution) && <div className="grid gap-6 border-y border-[#1D292E] py-6 sm:grid-cols-2">
              {item.challenge && <div><p className="eyebrow">Tantangan</p><p className="mt-2 text-sm leading-6 text-[#DCE5E7]">{item.challenge}</p></div>}
              {item.solution && <div><p className="eyebrow">Solusi</p><p className="mt-2 text-sm leading-6 text-[#DCE5E7]">{item.solution}</p></div>}
            </div>}
            {Array.isArray(item.deliverables) && item.deliverables.length > 0 && <div><p className="eyebrow mb-3">Yang dikerjakan</p><ul className="space-y-3">{item.deliverables.map((detail, index) => <li key={`${detail}-${index}`} className="flex items-start gap-3 text-sm leading-6 text-[#DCE5E7]"><Check className="mt-1 h-4 w-4 shrink-0 text-[#C8F53D]" />{detail}</li>)}</ul></div>}
          </div>
        </div>

        <div className="shrink-0 border-t border-[#1D292E] bg-[#0E1418]/95 px-4 py-3 pb-[max(.75rem,env(safe-area-inset-bottom))] backdrop-blur sm:px-8 sm:py-4">
          <div className="mx-auto flex max-w-2xl gap-3">
            <Link to={serviceUrl} onClick={() => onOpenChange(false)} className="btn-primary flex-1">Pesan layanan serupa <ArrowUpRight className="h-4 w-4" /></Link>
            <button type="button" onClick={share} className="btn-secondary min-h-11 px-4" aria-label="Bagikan proyek"><Share2 className="h-4 w-4" /><span className="hidden sm:inline">Bagikan</span></button>
          </div>
        </div>
      </aside>
    </div>
  );
}
