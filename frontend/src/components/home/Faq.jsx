import { useState } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { useContent } from '../../context/ContentContext';

export default function FAQ() {
  const { faqs = [], loading } = useContent();
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section id="faq" className="section-pad border-t border-[#1D292E] bg-[#0A1013] text-white">
      <div className="veyora-container grid gap-10 lg:grid-cols-[.72fr_1.28fr] lg:gap-20">
        <div className="self-start lg:sticky lg:top-32">
          <span className="eyebrow">FAQ</span>
          <h2 className="mt-4 text-4xl font-semibold leading-[1.05] tracking-[-.04em] md:text-6xl">Ada yang ingin <span className="font-editorial font-normal italic text-[#C8F53D]">ditanyakan?</span></h2>
          <p className="mt-5 max-w-sm text-sm leading-6 text-[#AAB5B8] md:text-base">Hal-hal yang sering ditanyakan sebelum memulai proyek bersama Veyora.</p>
          <a href="#contact" className="mt-7 inline-flex min-h-11 items-center gap-2 text-sm text-white transition-colors hover:text-[#C8F53D]">Masih ada pertanyaan? Hubungi kami <ArrowUpRight className="h-4 w-4" /></a>
        </div>
        <div className="divide-y divide-[#1D292E] border-y border-[#1D292E]">
          {loading ? <p className="py-8 text-sm text-[#8A979E]">Memuat pertanyaan…</p> : faqs.length === 0 ? <p className="py-8 text-sm text-[#8A979E]">Belum ada pertanyaan yang ditampilkan.</p> : faqs.map((item, index) => {
            const question = item.question || item.q;
            const answer = item.answer || item.a;
            const expanded = openIndex === index;
            const answerId = `faq-answer-${item.id || item._id || index}`;
            return <div key={item.id || item._id || index}>
              <button type="button" aria-expanded={expanded} aria-controls={answerId} onClick={() => setOpenIndex(expanded ? null : index)} className="flex min-h-[4.5rem] w-full items-center justify-between gap-5 py-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C8F53D]">
                <span className="font-head text-base leading-6 text-white sm:text-lg">{question}</span><ChevronDown aria-hidden className={`h-5 w-5 shrink-0 text-[#8A979E] transition-transform ${expanded ? 'rotate-180 text-[#C8F53D]' : ''}`} />
              </button>
              {expanded && <div id={answerId} className="max-w-2xl pb-6 pr-8 text-sm leading-7 text-[#AAB5B8]">{answer}</div>}
            </div>;
          })}
        </div>
      </div>
    </section>
  );
}
