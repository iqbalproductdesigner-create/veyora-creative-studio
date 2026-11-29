import { ArrowDown, ArrowUpRight, MessageCircle, Sparkles } from 'lucide-react';
import { useContent } from '../../context/ContentContext';
import { waLink } from '../../lib/whatsapp';

export default function Hero() {
  const { homepage, services, settings } = useContent();
  const title = homepage?.headline || 'Bantu brand Anda tampil lebih profesional';
  const words = title.trim().split(/\s+/);
  const accent = words.pop();
  const primaryCta = homepage?.primary_cta || 'Konsultasi Gratis';
  const secondaryCta = homepage?.secondary_cta || 'Lihat Karya Kami';
  const heroImage = homepage?.hero_image;

  return (
    <section id="home" className="relative min-h-[calc(100svh-5rem)] overflow-hidden bg-[#080D10] pt-28 pb-16 text-white md:pt-32">
      <div aria-hidden className="pointer-events-none absolute right-[-12rem] top-10 h-[28rem] w-[28rem] rounded-full bg-[#C8F53D]/[0.07] blur-[120px]" />
      <div className="veyora-container relative grid min-h-[min(44rem,calc(100svh-8rem))] items-center gap-12 lg:grid-cols-[1.05fr_.95fr] lg:gap-8">
        <div className="relative z-10 max-w-3xl">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#29383E] bg-[#0E1418] px-4 py-2 text-[11px] font-medium uppercase tracking-[.18em] text-[#DCE5E7]">
            <Sparkles className="h-3.5 w-3.5 text-[#C8F53D]" /> Partner kreatif untuk brand bertumbuh
          </div>
          <h1 className="max-w-[12ch] text-[clamp(2.85rem,7vw,6.4rem)] font-semibold leading-[.98] tracking-[-.055em]">
            {words.join(' ')}{' '}
            <span className="font-editorial font-normal italic tracking-[-.025em] text-[#C8F53D]">{accent}</span>
          </h1>
          <p className="mt-7 max-w-xl text-base leading-7 text-[#AAB5B8] md:text-lg md:leading-8">
            {homepage?.description || 'Kami membantu UMKM dan brand lokal tampil lebih meyakinkan lewat identitas, kemasan, dan visual digital yang terarah.'}
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a href={waLink(settings?.whatsapp_number)} target="_blank" rel="noreferrer" className="btn-primary w-full sm:w-auto">
              <MessageCircle className="h-4 w-4" /> {primaryCta}
            </a>
            <a href="#portfolio" className="btn-secondary w-full sm:w-auto">
              {secondaryCta} <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
          <a href="#services" className="mt-12 hidden w-fit items-center gap-3 text-xs uppercase tracking-[.18em] text-[#8A979E] transition-colors hover:text-[#C8F53D] sm:inline-flex">
            Jelajahi Veyora <ArrowDown className="h-4 w-4" />
          </a>
        </div>

        <div className="relative mx-auto flex w-full max-w-[34rem] items-center justify-center py-4 lg:min-h-[34rem] lg:py-12">
          <div aria-hidden className="absolute h-[70%] w-[70%] rounded-full border border-[#1D292E]" />
          <div aria-hidden className="absolute h-[52%] w-[52%] rounded-full border border-dashed border-[#29383E]" />
          <div className="relative aspect-[.82] w-[78%] max-w-[19rem] rotate-[-5deg] overflow-hidden rounded-[1.5rem] border border-white/15 bg-[#141C21] p-3 shadow-[0_32px_90px_rgba(0,0,0,.55)] transition-transform duration-500 hover:rotate-0 lg:w-[66%]">
            {heroImage ? (
              <img src={heroImage} alt="Karya pilihan Veyora Creative Studio" className="h-full w-full rounded-[1rem] object-cover" />
            ) : (
              <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-[1rem] bg-[#11191D] p-5 sm:p-7">
                <div aria-hidden className="absolute -right-10 top-12 h-40 w-40 rounded-full border-[28px] border-[#C8F53D]/10" />
                <div className="relative flex items-center justify-between text-[10px] uppercase tracking-[.2em] text-[#8A979E]">
                  <span>Creative Studio</span><span>01 / 04</span>
                </div>
                <div className="relative">
                  <span className="font-head text-[clamp(2.5rem,7vw,4.5rem)] font-semibold leading-none tracking-[-.08em]">V<span className="text-[#C8F53D]">.</span></span>
                  <p className="mt-4 max-w-[13ch] font-editorial text-2xl leading-[.95] text-[#F3F6F4] sm:text-3xl">Ruang untuk brand bertumbuh.</p>
                </div>
                <div className="relative flex items-center justify-between border-t border-white/10 pt-4 text-[10px] uppercase tracking-[.16em] text-[#AAB5B8]">
                  <span>Ide · Identitas · Impact</span><ArrowUpRight className="h-4 w-4 text-[#C8F53D]" />
                </div>
              </div>
            )}
          </div>
          {services?.[0] && <div className="absolute bottom-7 left-0 rounded-full border border-[#29383E] bg-[#0E1418]/95 px-4 py-2.5 text-xs text-[#DCE5E7] shadow-xl sm:bottom-12 sm:left-2">{services[0].title}</div>}
          {services?.[1] && <div className="absolute right-0 top-8 rounded-full border border-[#29383E] bg-[#0E1418]/95 px-4 py-2.5 text-xs text-[#DCE5E7] shadow-xl sm:right-1 sm:top-14">{services[1].title}</div>}
        </div>
      </div>
    </section>
  );
}
