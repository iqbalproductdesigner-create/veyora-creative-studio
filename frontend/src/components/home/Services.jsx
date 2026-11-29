import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useContent } from '../../context/ContentContext';

const lowestPrice = (service) => {
  if (service.starting_price) return service.starting_price;
  const prices = (service.pricing || []).map((p) => Number(String(p.price || '').replace(/\D/g, ''))).filter(Boolean);
  const price = Math.min(...prices);
  return Number.isFinite(price) ? `Rp ${price.toLocaleString('id-ID')}` : null;
};

export default function Services() {
  const { services = [], loading } = useContent();
  const [selected, setSelected] = useState(0);
  const active = services[selected] || services[0];
  const image = active?.hero_image || active?.thumbnail;

  return (
    <section id="services" className="section-pad border-y border-[#1D292E] bg-[#0A1013] text-white">
      <div className="veyora-container">
        <div className="mb-12 flex flex-col gap-5 md:mb-16 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <span className="eyebrow">Layanan Kami</span>
            <h2 className="mt-4 text-4xl font-semibold leading-[1.05] tracking-[-.04em] md:text-6xl">Satu partner kreatif,<br /><span className="font-editorial font-normal italic text-[#C8F53D]">banyak kemungkinan.</span></h2>
          </div>
          <p className="max-w-sm text-sm leading-6 text-[#AAB5B8] md:text-base md:leading-7">Dari kemasan hingga pengalaman digital, temukan layanan yang sesuai dengan kebutuhan brand Anda.</p>
        </div>

        {loading ? <p className="py-12 text-sm text-[#8A979E]">Memuat layanan…</p> : services.length === 0 ? (
          <p className="rounded-2xl border border-[#1D292E] px-6 py-10 text-sm text-[#8A979E]">Layanan akan ditampilkan di sini setelah ditambahkan dari panel admin.</p>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[.85fr_1.15fr] lg:gap-14">
            <div className="divide-y divide-[#1D292E] border-y border-[#1D292E]">
              {services.map((service, index) => (
                <button key={service.id || service._id || service.slug} type="button" onMouseEnter={() => setSelected(index)} onFocus={() => setSelected(index)} onClick={() => setSelected(index)} aria-pressed={selected === index} className={`group grid w-full grid-cols-[2.5rem_1fr_auto] items-center gap-3 py-5 text-left transition-colors sm:grid-cols-[3rem_1fr_auto] sm:gap-4 sm:py-6 ${selected === index ? 'text-white' : 'text-[#8A979E] hover:text-white'}`}>
                  <span className={`font-editorial text-2xl ${selected === index ? 'text-[#C8F53D]' : 'text-[#56646A]'}`}>0{index + 1}</span>
                  <span className="min-w-0"><span className="block truncate font-head text-lg sm:text-xl">{service.title || service.name}</span><span className="mt-1 block truncate text-xs text-[#8A979E]">{service.category || service.short_description}</span></span>
                  <ArrowUpRight aria-hidden className={`h-5 w-5 transition-transform ${selected === index ? 'text-[#C8F53D] -translate-y-0.5 translate-x-0.5' : ''}`} />
                </button>
              ))}
            </div>

            <div className="relative min-h-[22rem] overflow-hidden rounded-2xl border border-[#1D292E] bg-[#11191D] sm:min-h-[28rem]">
              {image && <img key={image} src={image} alt={active?.title || active?.name || 'Visual layanan'} className="absolute inset-0 h-full w-full object-cover transition-opacity duration-300" />}
              <div className="absolute inset-0 bg-gradient-to-t from-[#080D10] via-[#080D10]/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                <div className="flex flex-wrap items-end justify-between gap-5">
                  <div className="max-w-lg">
                    {active?.category && <p className="mb-2 text-xs uppercase tracking-[.18em] text-[#C8F53D]">{active.category}</p>}
                    <h3 className="font-head text-2xl font-semibold text-white sm:text-3xl">{active?.title || active?.name}</h3>
                    {active?.short_description && <p className="mt-2 max-w-md text-sm leading-6 text-[#C4CECF]">{active.short_description}</p>}
                  </div>
                  <Link to={`/services/${active?.slug}`} className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-[#C8F53D] px-5 text-sm font-semibold text-[#080D10] transition-transform hover:translate-x-1">
                    {lowestPrice(active) ? `Mulai ${lowestPrice(active)}` : 'Lihat Layanan'} <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
