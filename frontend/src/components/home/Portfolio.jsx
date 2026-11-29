import { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useContent } from '../../context/ContentContext';
import PortfolioDrawer from '../site/PortfolioDrawer';

export default function Portfolio() {
  const { portfolio = [], loading } = useContent();
  const [category, setCategory] = useState('Semua');
  const [selected, setSelected] = useState(null);
  const categories = useMemo(() => ['Semua', ...new Set(portfolio.map((item) => item.category).filter(Boolean))], [portfolio]);
  const visible = category === 'Semua' ? portfolio : portfolio.filter((item) => item.category === category);

  return (
    <section id="portfolio" className="section-pad bg-[#080D10] text-white">
      <div className="veyora-container">
        <div className="mb-10 flex flex-col gap-5 md:mb-14 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <span className="eyebrow">Portofolio & hasil karya</span>
            <h2 className="mt-4 text-4xl font-semibold leading-[1.05] tracking-[-.04em] md:text-6xl">Karya yang bicara<br /><span className="font-editorial font-normal italic text-[#C8F53D]">untuk brand.</span></h2>
            <p className="mt-5 max-w-xl text-sm leading-6 text-[#AAB5B8] md:text-base">Lihat bagaimana ide visual diterapkan untuk kebutuhan bisnis yang berbeda.</p>
          </div>
          {portfolio.length > 0 && <span className="font-editorial text-5xl text-[#56646A]">{String(portfolio.length).padStart(2, '0')} <span className="font-body text-xs uppercase tracking-[.18em] text-[#8A979E]">proyek</span></span>}
        </div>

        {portfolio.length > 0 && <div className="mb-8 flex gap-2 overflow-x-auto pb-2" aria-label="Filter kategori portofolio">
          {categories.map((item) => <button key={item} type="button" onClick={() => setCategory(item)} aria-pressed={category === item} className={`min-h-10 shrink-0 rounded-full border px-4 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F53D] ${category === item ? 'border-[#C8F53D] bg-[#C8F53D] text-[#080D10]' : 'border-[#29383E] text-[#AAB5B8] hover:border-[#8A979E] hover:text-white'}`}>{item}</button>)}
        </div>}

        {loading ? <p className="py-12 text-sm text-[#8A979E]">Memuat karya…</p> : visible.length === 0 ? (
          <p className="rounded-2xl border border-[#1D292E] px-6 py-10 text-sm text-[#8A979E]">Belum ada karya untuk ditampilkan.</p>
        ) : (
          <div className="grid grid-cols-1 gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visible.map((item, index) => {
              const image = item.thumbnail || item.cover_image || item.image;
              const title = item.project_name || item.title;
              return <button key={item.id || item._id || item.slug || title} type="button" onClick={() => setSelected(item)} aria-label={`Lihat detail proyek ${title}`} className="group min-w-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F53D] focus-visible:ring-offset-4 focus-visible:ring-offset-[#080D10]">
                <div className="relative aspect-[.88] overflow-hidden rounded-xl border border-[#1D292E] bg-[#11191D]">
                  {image && <img src={image} alt={title || ''} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.035]" />}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#080D10]/85 via-transparent to-transparent opacity-90" />
                  {item.category && <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-[#080D10]/75 px-3 py-1.5 text-[10px] uppercase tracking-[.15em] text-[#DCE5E7] backdrop-blur">{item.category}</span>}
                  <span className="absolute bottom-4 right-4 grid h-10 w-10 place-items-center rounded-full bg-[#C8F53D] text-[#080D10] transition-transform group-hover:rotate-45"><ArrowUpRight className="h-5 w-5" /></span>
                  <span className="absolute bottom-5 left-4 font-editorial text-3xl text-white/40">0{index + 1}</span>
                </div>
                <div className="mt-4 flex items-start justify-between gap-3"><div className="min-w-0"><h3 className="truncate font-head text-lg text-white">{title}</h3>{item.client_name && <p className="mt-1 text-xs text-[#8A979E]">{item.client_name}</p>}</div></div>
              </button>;
            })}
          </div>
        )}
      </div>
      <PortfolioDrawer item={selected} open={Boolean(selected)} onOpenChange={(open) => { if (!open) setSelected(null); }} />
    </section>
  );
}
