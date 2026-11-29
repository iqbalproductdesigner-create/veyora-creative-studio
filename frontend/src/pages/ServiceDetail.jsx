import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Check, Clock, Eye } from 'lucide-react';
import api from '../lib/api';
import Navbar from '../components/site/Navbar';
import Footer from '../components/site/Footer';
import ServiceCard from '../components/site/ServiceCard';
import ServiceOrderSummary from '../components/site/ServiceOrderSummary';
import PortfolioDrawer from '../components/site/PortfolioDrawer';
import Seo from '../components/site/Seo';
import DraftBanner from '../components/site/DraftBanner';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../components/ui/accordion';
import { useContent } from '../context/ContentContext';
import { fadeUp, stagger, viewport } from '../lib/motionVariants';

const PROCESS = [
  { no: '01', title: 'Konsultasi', desc: 'Kita diskusikan kebutuhan & tujuan produkmu.' },
  { no: '02', title: 'Riset', desc: 'Kami pelajari brand dan kompetitormu.' },
  { no: '03', title: 'Desain', desc: 'Tim mengerjakan konsep terbaik untukmu.' },
  { no: '04', title: 'Revisi & Kirim', desc: 'Kami sempurnakan lalu kirim file final.' },
];

export default function ServiceDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { settings, services, portfolio } = useContent();
  const [service, setService] = useState(null);
  const [selectedPortfolio, setSelectedPortfolio] = useState(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    setService(null);
    setNotFound(false);
    api.get(`/services/${slug}`).then(({ data }) => {
      setService(data);
      document.title = data.seo_title || data.title;
    }).catch(() => setNotFound(true));
  }, [slug]);

  if (notFound) return <div className="min-h-screen bg-[#080D10]"><Navbar /><div className="grid min-h-screen place-items-center px-6 text-center"><div><h1 className="mb-4 font-head text-3xl text-white">Layanan tidak ditemukan</h1><button onClick={() => navigate('/')} className="btn-primary">Kembali ke Beranda</button></div></div></div>;
  if (!service) return <div className="grid min-h-screen place-items-center bg-[#080D10]"><span className="font-head text-2xl font-bold tracking-[.18em] text-white animate-pulse">VEYORA</span></div>;

  const relatedServices = (services || []).filter((item) => item.slug !== slug).slice(0, 3);
  const relatedPortfolio = (portfolio || []).filter((item) => (item.related_services || []).includes(slug) || item.related_service === slug || item.category === service.category).slice(0, 3);
  const heroImage = service.hero_image || service.thumbnail;

  return (
    <div className="bg-[#080D10]">
      <Seo title={service.seo_title || `${service.title} — Veyora Creative Studio`} description={service.seo_description || service.short_description} image={service.og_image || heroImage} url={typeof window !== 'undefined' ? window.location.href : ''} jsonLd={{ '@context': 'https://schema.org', '@type': 'Service', name: service.title, description: service.short_description, serviceType: service.category, provider: { '@type': 'Organization', name: settings?.business_name || 'Veyora Creative Studio' }, areaServed: 'ID', image: service.og_image || heroImage }} />
      <DraftBanner show={service.status === 'draft'} />
      <Navbar />
      <main className="pb-24 pt-20 lg:pb-0">
        <section className="relative overflow-hidden border-b border-[#1D292E]">
          <div className="veyora-container grid items-center gap-10 py-12 md:py-16 lg:grid-cols-[1.05fr_.95fr] lg:gap-14">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .6 }}>
              <Link to="/#services" className="mb-8 inline-flex min-h-11 items-center gap-2 text-sm text-[#8A979E] transition-colors hover:text-[#C8F53D]"><ArrowLeft className="h-4 w-4" /> Semua layanan</Link>
              {service.category && <span className="eyebrow block">{service.category}</span>}
              <h1 className="mt-4 max-w-[14ch] text-4xl font-semibold leading-[1.02] tracking-[-.045em] text-white md:text-6xl">{service.title}</h1>
              {service.short_description && <p className="mt-5 max-w-xl text-base leading-7 text-[#AAB5B8] md:text-lg">{service.short_description}</p>}
              <div className="mt-7 flex flex-wrap items-center gap-6">
                {service.starting_price && <div><p className="text-[11px] uppercase tracking-wider text-[#8A979E]">Mulai dari</p><p className="mt-1 font-head text-2xl text-white">{service.starting_price}</p></div>}
                {service.estimated_time && <div className="flex min-h-10 items-center gap-2 border-l border-[#1D292E] pl-6 text-sm text-[#DCE5E7]"><Clock className="h-4 w-4 text-[#C8F53D]" />{service.estimated_time}</div>}
              </div>
            </motion.div>
            <motion.div initial={{ opacity: 0, scale: .97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .7 }} className="relative aspect-[1.15] overflow-hidden rounded-2xl border border-[#1D292E] bg-[#11191D] sm:aspect-[1.4]">
              {heroImage && <img src={heroImage} alt={service.title} className="h-full w-full object-cover" />}
              <div className="absolute inset-0 bg-gradient-to-t from-[#080D10]/60 to-transparent" />
            </motion.div>
          </div>
        </section>

        <section className="veyora-container py-12 md:py-16 lg:py-20">
          <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-16">
            <div className="min-w-0 space-y-14 md:space-y-16">
              {service.full_description && <div><h2 className="mb-4 font-head text-2xl font-semibold tracking-tight text-white md:text-3xl">Tentang layanan</h2><p className="max-w-3xl whitespace-pre-line text-base leading-7 text-[#AAB5B8]">{service.full_description}</p></div>}
              {service.benefits?.length > 0 && <div><h2 className="mb-6 font-head text-2xl font-semibold tracking-tight text-white md:text-3xl">Manfaat untuk brand Anda</h2><motion.div variants={stagger} initial="hidden" whileInView="show" viewport={viewport} className="grid grid-cols-1 gap-3 sm:grid-cols-2">{service.benefits.map((benefit, index) => <motion.div key={`${benefit}-${index}`} variants={fadeUp} custom={index} className="surface-card flex items-start gap-3 p-5"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-[#1D292E] bg-[#080D10]"><Check className="h-4 w-4 text-[#C8F53D]" /></span><p className="text-sm leading-6 text-[#DCE5E7]">{benefit}</p></motion.div>)}</motion.div></div>}

              <div><h2 className="mb-6 font-head text-2xl font-semibold tracking-tight text-white md:text-3xl">Cara kerjanya</h2><div className="grid grid-cols-2 gap-x-5 gap-y-7 md:grid-cols-4 md:gap-6">{PROCESS.map((step) => <div key={step.no}><p className="font-editorial text-4xl leading-none text-[#56646A]">{step.no}</p><div className="mt-4 border-t border-[#1D292E] pt-4"><h3 className="font-head text-base text-white">{step.title}</h3><p className="mt-2 text-xs leading-5 text-[#8A979E]">{step.desc}</p></div></div>)}</div></div>

              {relatedPortfolio.length > 0 && <div><h2 className="mb-6 font-head text-2xl font-semibold tracking-tight text-white md:text-3xl">Karya terkait</h2><div className="grid grid-cols-1 gap-4 sm:grid-cols-3">{relatedPortfolio.map((item) => { const image = item.thumbnail || item.cover_image; const title = item.project_name || item.title; return <button type="button" key={item.id || item._id || item.slug} onClick={() => setSelectedPortfolio(item)} aria-label={`Lihat ${title}`} className="group text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F53D]"><div className="relative aspect-[4/5] overflow-hidden rounded-xl border border-[#1D292E] bg-[#11191D]">{image && <img src={image} alt={title || ''} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />}<span className="absolute inset-0 bg-gradient-to-t from-[#080D10]/80 via-transparent to-transparent" /><span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-[#C8F53D] text-[#080D10]"><Eye className="h-4 w-4" /></span>{title && <span className="absolute bottom-4 left-4 font-head text-sm text-white">{title}</span>}</div></button>; })}</div></div>}

              {service.faqs?.length > 0 && <div><h2 className="mb-6 font-head text-2xl font-semibold tracking-tight text-white md:text-3xl">Pertanyaan seputar {service.title}</h2><Accordion type="single" collapsible>{service.faqs.map((faq, index) => <AccordionItem key={index} value={`faq-${index}`} className="border-b border-[#1D292E]"><AccordionTrigger className="py-5 text-left font-head text-base text-white hover:no-underline">{faq.question}</AccordionTrigger><AccordionContent className="pb-5 text-sm leading-6 text-[#AAB5B8]">{faq.answer}</AccordionContent></AccordionItem>)}</Accordion></div>}
            </div>

            <div className="self-start lg:sticky lg:top-28"><ServiceOrderSummary service={service} whatsappNumber={settings?.whatsapp_number} /></div>
          </div>
        </section>

        {relatedServices.length > 0 && <section className="section-pad border-t border-[#1D292E]"><div className="veyora-container"><h2 className="mb-10 font-head text-3xl font-semibold tracking-tight text-white md:text-4xl">Layanan lainnya</h2><motion.div variants={stagger} initial="hidden" whileInView="show" viewport={viewport} className="grid grid-cols-1 gap-5 md:grid-cols-3">{relatedServices.map((item, index) => <ServiceCard key={item.id || item.slug} service={item} index={index} />)}</motion.div></div></section>}
      </main>
      <Footer />
      <PortfolioDrawer item={selectedPortfolio} open={Boolean(selectedPortfolio)} onOpenChange={(open) => { if (!open) setSelectedPortfolio(null); }} />
    </div>
  );
}
