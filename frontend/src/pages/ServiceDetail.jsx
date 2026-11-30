import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUpRight,
  Check,
} from "lucide-react";
import api from "../lib/api";
import { waLink } from "../lib/whatsapp";
import Navbar from "../components/site/Navbar";
import Footer from "../components/site/Footer";
import ServiceOrderSummary from "../components/site/ServiceOrderSummary";
import PortfolioDrawer from "../components/site/PortfolioDrawer";
import Seo from "../components/site/Seo";
import DraftBanner from "../components/site/DraftBanner";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../components/ui/accordion";
import { useContent } from "../context/ContentContext";
import { fadeUp, stagger, viewport } from "../lib/motionVariants";

const PROCESS_STEPS = [
  {
    no: "01",
    title: "Konsultasi",
    desc: "Ngobrol santai untuk memahami kebutuhan Anda.",
  },
  {
    no: "02",
    title: "Riset",
    desc: "Kami pelajari brand dan kompetitor Anda.",
  },
  {
    no: "03",
    title: "Desain",
    desc: "Konsep terbaik dikerjakan dengan detail.",
  },
  {
    no: "04",
    title: "Revisi & final",
    desc: "Disempurnakan, lalu siap Anda pakai.",
  },
];

export default function ServiceDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { settings, portfolio } = useContent();
  const [service, setService] = useState(null);
  const [selectedPortfolio, setSelectedPortfolio] = useState(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    setService(null);
    setNotFound(false);
    api
      .get(`/services/${slug}`)
      .then(({ data }) => {
        setService(data);
        document.title = data.seo_title || data.title;
      })
      .catch(() => setNotFound(true));
  }, [slug]);

  if (notFound) {
    return (
      <div className="min-h-screen bg-[#080D10]">
        <Navbar />
        <div className="grid min-h-screen place-items-center px-6 text-center">
          <div>
            <h1 className="mb-4 font-head text-3xl text-white">
              Layanan tidak ditemukan
            </h1>
            <button onClick={() => navigate("/")} className="btn-primary">
              Kembali ke Beranda
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#080D10]">
        <span className="animate-pulse font-head text-2xl font-bold tracking-[0.18em] text-white">
          VEYORA
        </span>
      </div>
    );
  }

  const relatedPortfolio = (portfolio || [])
    .filter(
      (item) =>
        (item.related_services || []).includes(slug) ||
        item.related_service === slug ||
        item.category === service.category
    )
    .slice(0, 3);

  const heroImage = service.hero_image || service.thumbnail;
  const startingPrice =
    service.starting_price || service.pricing?.[0]?.price || "";
  const customConsultHref = waLink(
    settings?.whatsapp_number,
    `Halo Veyora Creative Studio, saya tertarik konsultasi mengenai layanan *${service.title}*.`
  );

  return (
    <div className="min-h-screen overflow-x-clip bg-[#080D10] text-white">
      <Seo
        title={service.seo_title || `${service.title} — Veyora Creative Studio`}
        description={service.seo_description || service.short_description}
        image={service.og_image || heroImage}
        url={typeof window !== "undefined" ? window.location.href : ""}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: service.title,
          description: service.short_description,
          serviceType: service.category,
          provider: {
            "@type": "Organization",
            name: settings?.business_name || "Veyora Creative Studio",
          },
          areaServed: "ID",
          image: service.og_image || heroImage,
        }}
      />
      <DraftBanner show={service.status === "draft"} />
      <Navbar />

      <main className="pb-28 pt-24 md:pt-28 lg:pb-16">
        {/* ================= HERO HEADER ================= */}
        <section className="veyora-container">
          {/* Top Breadcrumb Bar */}
          <div className="flex items-center justify-between gap-4">
            <Link
              to="/#services"
              className="inline-flex min-h-10 items-center gap-2 text-xs text-[#8A979E] transition-colors hover:text-white sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" />
              Semua layanan
            </Link>

            {service.category && (
              <span className="hidden text-[11px] font-medium uppercase tracking-[0.18em] text-[#56646A] sm:inline">
                Layanan &nbsp;/&nbsp; {service.category}
              </span>
            )}
          </div>

          {/* Detail Layanan Pill */}
          <div className="mt-7 inline-flex items-center gap-2.5 rounded-full border border-[#1D292E] bg-[#0D1317] px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#8A979E]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C8F53D]" />
            Detail Layanan
          </div>

          {/* Title & Starting Price Row */}
          <div className="mt-5 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] font-bold leading-[1.03] tracking-[-0.04em] text-white">
                <span>{service.title}</span>{" "}
                {service.category && (
                  <span className="block font-editorial font-normal italic text-[#C8F53D] lg:inline">
                    {service.category}
                  </span>
                )}
              </h1>

              {service.short_description && (
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#8A979E] sm:text-base">
                  {service.short_description}
                </p>
              )}
            </div>

            {startingPrice && (
              <div className="lg:text-right">
                <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#6E7C82]">
                  Mulai dari
                </p>
                <p className="mt-1 text-3xl font-bold tracking-tight text-white sm:text-[2.25rem]">
                  {startingPrice}
                </p>
                <a
                  href="#order-summary"
                  className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#8A979E] transition-colors hover:text-[#C8F53D]"
                >
                  Sesuaikan paket di bawah
                  <ArrowDown className="h-3.5 w-3.5" />
                </a>
              </div>
            )}
          </div>
        </section>

        {/* ================= 2-COLUMN CONTENT & STICKY ORDER SUMMARY ================= */}
        <section className="veyora-container mt-10 lg:mt-12">
          <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_23.5rem] lg:gap-12">
            {/* LEFT COLUMN */}
            <div className="min-w-0 space-y-12 lg:space-y-16">
              {/* 01 / GAMBAR LAYANAN */}
              <div>
                <div className="relative overflow-hidden rounded-3xl border border-[#1B252A] bg-[#0D1317]">
                  {heroImage ? (
                    <img
                      src={heroImage}
                      alt={service.title}
                      className="max-h-[34rem] w-full object-contain sm:object-cover"
                    />
                  ) : (
                    <div className="grid aspect-[4/3] place-items-center p-10 text-center">
                      <span className="font-head text-2xl font-semibold text-[#56646A]">
                        {service.title}
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-3 flex items-center justify-between text-[10px] font-medium uppercase tracking-[0.18em] text-[#56646A]">
                  <span>01 &nbsp;/&nbsp; Gambar Layanan</span>
                  <span className="hidden sm:inline">Veyora Studio</span>
                </div>
              </div>

              {/* ORDER SUMMARY ON MOBILE (Placed right below hero image as in mobile design) */}
              <div className="lg:hidden">
                <ServiceOrderSummary
                  service={service}
                  whatsappNumber={settings?.whatsapp_number}
                />
              </div>

              {/* 01 TENTANG LAYANAN & 02 MANFAAT CARDS */}
              {(service.full_description || service.benefits?.length > 0) && (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {service.full_description && (
                    <div className="rounded-3xl border border-[#1B252A] bg-[#0D1317] p-6 sm:p-7">
                      <p className="hidden text-[10px] font-medium uppercase tracking-[0.18em] text-[#56646A] lg:block">
                        01 &nbsp;/&nbsp; Tentang Layanan
                      </p>
                      <h2 className="text-lg font-semibold tracking-[-0.02em] text-white sm:text-xl lg:mt-2.5">
                        Tentang {service.title}
                      </h2>
                      <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#8A979E]">
                        {service.full_description}
                      </p>
                    </div>
                  )}

                  {service.benefits?.length > 0 && (
                    <div className="rounded-3xl border border-[#1B252A] bg-[#0D1317] p-6 sm:p-7">
                      <p className="hidden text-[10px] font-medium uppercase tracking-[0.18em] text-[#56646A] lg:block">
                        02 &nbsp;/&nbsp; Manfaat
                      </p>
                      <h2 className="text-lg font-semibold tracking-[-0.02em] text-white sm:text-xl lg:mt-2.5">
                        Kenapa ini penting?
                      </h2>
                      <ul className="mt-4 space-y-3">
                        {service.benefits.map((benefit, idx) => (
                          <li
                            key={`${benefit}-${idx}`}
                            className="flex items-start gap-2.5 text-sm leading-relaxed text-[#DCE5E7]"
                          >
                            <Check
                              className="mt-0.5 h-4 w-4 shrink-0 text-[#C8F53D]"
                              strokeWidth={2.5}
                            />
                            <span>{benefit}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* ALUR KERJA */}
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#C8F53D]">
                  Alur Kerja
                </p>
                <h2 className="mt-3 text-[clamp(1.85rem,3.6vw,2.65rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-white">
                  Cukup ngobrol.{" "}
                  <span className="block font-editorial font-normal italic text-[#C8F53D] lg:inline">
                    Sisanya kami urus.
                  </span>
                </h2>

                {/* Mobile Stacked Cards */}
                <div className="mt-6 space-y-3.5 lg:hidden">
                  {PROCESS_STEPS.map((step) => (
                    <div
                      key={step.no}
                      className="rounded-2xl border border-[#1B252A] bg-[#0D1317] p-5"
                    >
                      <p className="text-xs font-medium text-[#C8F53D]">
                        {step.no}
                      </p>
                      <h3 className="mt-1.5 text-lg font-semibold text-white">
                        {step.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#8A979E]">
                        {step.desc}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Desktop 4-Column Row */}
                <div className="mt-8 hidden grid-cols-4 gap-6 lg:grid">
                  {PROCESS_STEPS.map((step) => (
                    <div
                      key={step.no}
                      className="border-t border-[#1D292E] pt-4"
                    >
                      <p className="text-xs font-medium text-[#C8F53D]">
                        {step.no}
                      </p>
                      <h3 className="mt-2.5 text-base font-semibold text-white">
                        {step.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[#8A979E]">
                        {step.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* KARYA TERKAIT */}
              {relatedPortfolio.length > 0 && (
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#C8F53D]">
                    Karya Terkait
                  </p>
                  <h2 className="mt-3 text-[clamp(1.85rem,3.6vw,2.65rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-white">
                    Lihat hasilnya lebih dekat.
                  </h2>

                  <div className="-mx-4 mt-7 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0">
                    {relatedPortfolio.map((item, idx) => {
                      const image =
                        item.thumbnail || item.cover_image || item.image;
                      const title = item.project_name || item.title;
                      const subMeta = [item.client_name, item.location]
                        .filter(Boolean)
                        .join(" · ");
                      const typeMeta = [item.category, item.year]
                        .filter(Boolean)
                        .join(" · ");

                      return (
                        <button
                          key={item.id || item._id || item.slug || idx}
                          type="button"
                          onClick={() => setSelectedPortfolio(item)}
                          aria-label={`Lihat ${title}`}
                          className="group w-[74vw] max-w-[17.5rem] shrink-0 snap-start text-left sm:w-auto sm:max-w-none"
                        >
                          <div className="relative aspect-[0.92] overflow-hidden rounded-2xl border border-[#1B252A] bg-[#11191D]">
                            {image && (
                              <img
                                src={image}
                                alt={title || ""}
                                loading="lazy"
                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                            )}
                            {item.category && (
                              <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-2 rounded-full bg-[#080D10]/85 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#DCE5E7] backdrop-blur-sm">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#C8F53D]" />
                                {item.category}
                              </span>
                            )}
                          </div>

                          <div className="mt-3.5 flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <h3 className="truncate text-base font-semibold text-white transition-colors group-hover:text-[#C8F53D]">
                                {title}
                              </h3>
                              {subMeta && (
                                <p className="mt-1 truncate text-xs text-[#8A979E]">
                                  {subMeta}
                                </p>
                              )}
                              {typeMeta && (
                                <p className="mt-0.5 truncate text-[11px] text-[#56646A]">
                                  {typeMeta}
                                </p>
                              )}
                            </div>

                            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#C8F53D] text-[#080D10] transition-transform duration-300 group-hover:rotate-45">
                              <ArrowUpRight
                                className="h-4 w-4"
                                strokeWidth={2.3}
                              />
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* FAQ (Jika ada di CMS) */}
              {service.faqs?.length > 0 && (
                <div>
                  <h2 className="mb-5 text-2xl font-semibold tracking-tight text-white">
                    Pertanyaan seputar {service.title}
                  </h2>
                  <Accordion type="single" collapsible>
                    {service.faqs.map((faq, index) => (
                      <AccordionItem
                        key={index}
                        value={`faq-${index}`}
                        className="border-b border-[#1D292E]"
                      >
                        <AccordionTrigger className="py-4 text-left text-base font-medium text-white hover:no-underline">
                          {faq.question}
                        </AccordionTrigger>
                        <AccordionContent className="pb-4 text-sm leading-relaxed text-[#8A979E]">
                          {faq.answer}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </div>
              )}
            </div>

            {/* RIGHT COLUMN (DESKTOP STICKY ORDER SUMMARY) */}
            <div className="hidden self-start lg:sticky lg:top-24 lg:block">
              <ServiceOrderSummary
                service={service}
                whatsappNumber={settings?.whatsapp_number}
              />
            </div>
          </div>
        </section>

        {/* ================= BOTTOM CTA BANNER ================= */}
        <section className="veyora-container mt-20 border-t border-[#162025] pt-16 lg:mt-28 lg:pt-20">
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={viewport}
            className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center"
          >
            <motion.div variants={fadeUp}>
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#C8F53D]">
                Punya Kebutuhan Khusus?
              </p>
              <h2 className="mt-4 text-[clamp(2.25rem,5vw,3.85rem)] font-bold leading-[1.06] tracking-[-0.035em] text-white">
                Mulai dengan{" "}
                <span className="block font-editorial font-normal italic text-[#C8F53D] lg:inline">
                  satu obrolan.
                </span>
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-[#8A979E] sm:text-base">
                Ceritakan kebutuhanmu. Konsultasi gratis, tanpa komitmen.
              </p>
            </motion.div>

            <motion.div variants={fadeUp} className="w-full lg:w-auto">
              <a
                href={customConsultHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#C8F53D] px-8 py-4 text-sm font-semibold text-[#080D10] transition-transform hover:scale-[1.02] lg:w-auto"
              >
                Konsultasi Gratis
                <ArrowUpRight className="h-4 w-4" strokeWidth={2.3} />
              </a>
            </motion.div>
          </motion.div>
        </section>
      </main>

      <Footer />

      <PortfolioDrawer
        item={selectedPortfolio}
        open={Boolean(selectedPortfolio)}
        onOpenChange={(open) => {
          if (!open) setSelectedPortfolio(null);
        }}
      />
    </div>
  );
}
