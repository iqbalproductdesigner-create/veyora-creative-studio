import { useState } from "react";
import { Link } from "react-router-dom";
import { useContent } from "../../context/ContentContext";

const formatPrice = (value) => {
  const text = String(value ?? "").trim();
  if (!text) return "";
  return /^\d+$/.test(text) ? `Rp ${Number(text).toLocaleString("id-ID")}` : text;
};

// Pakai field `tags` kalau suatu saat ditambahkan di master data; kalau belum, turunkan dari data yang ada.
const tagsFor = (service) => {
  if (Array.isArray(service.tags) && service.tags.length) return service.tags.slice(0, 4);
  return [
    service.category,
    service.estimated_time,
    service.starting_price ? `Mulai ${formatPrice(service.starting_price)}` : "",
  ].filter(Boolean);
};

/* --------------------------------- Preview -------------------------------- */
// Cover memakai sumber yang sama dengan hero di halaman detail layanan.
function Preview({ service, index }) {
  const image = service.hero_image || service.thumbnail;
  const price = formatPrice(service.starting_price);

  return (
    <Link
      to={`/services/${service.slug}`}
      tabIndex={-1}
      aria-hidden="true"
      className="group relative block aspect-[632/600] w-full overflow-hidden rounded-[24px] border border-[#1F2A31] bg-[#0E1418] transition-colors hover:border-[#2F3E46] lg:rounded-[32px]"
    >
      {image ? (
        <img
          key={image}
          src={image}
          alt={service.title}
          loading="lazy"
          className="animate-in fade-in absolute inset-0 h-full w-full object-cover duration-300 transition-transform group-hover:scale-105"
        />
      ) : (
        <>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_100%,rgba(200,245,61,0.22),transparent_65%)]" />
          <p className="font-head absolute inset-0 flex items-center justify-center break-words p-8 text-center text-[length:clamp(28px,4vw,44px)] font-medium leading-[1.1] tracking-[-0.02em] text-[#F3F6F4]">
            {service.title}
          </p>
        </>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[#080D10]/85 via-transparent to-[#080D10]/20" />

      <span className="font-body absolute left-3 top-3 max-w-[70%] truncate rounded-full border border-[#1F2A31] bg-[#080D10] px-3.5 py-2 text-xs font-medium tracking-[0.06em] text-[#8A979E] sm:left-[27px] sm:top-[27px]">
        {String(index + 1).padStart(2, "0")} / {service.title}
      </span>

      <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-end justify-between gap-3 sm:inset-x-[27px] sm:bottom-[27px]">
        <div className="font-body flex flex-col gap-1">
          {price && (
            <span className="font-head text-lg font-medium text-[#F3F6F4] sm:text-xl">
              <span className="font-body mr-2 text-xs font-normal text-[#AAB5B8]">Mulai dari</span>
              {price}
            </span>
          )}
          {service.estimated_time && <span className="text-xs text-[#AAB5B8]">{service.estimated_time}</span>}
        </div>
        <span className="font-head inline-flex items-center gap-2 rounded-full bg-[#C8F53D] px-4 py-2 text-[13px] font-medium text-[#0B1105]">
          Lihat detail <span aria-hidden="true">↗</span>
        </span>
      </div>
    </Link>
  );
}

/* --------------------------------- Section -------------------------------- */
export default function Services() {
  const { services = [] } = useContent();
  const [active, setActive] = useState(0);
  const activeIndex = Math.min(active, Math.max(services.length - 1, 0));

  return (
    <section id="services" data-testid="services-section" className="bg-[#080D10]">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-12 px-5 py-20 sm:px-8 md:py-28 lg:gap-[72px] lg:px-[72px] lg:py-[140px]">
        {/* Header */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col items-start gap-6 lg:gap-7">
            <span className="font-body inline-flex items-center gap-2 rounded-full border border-[#1F2A31] bg-[#0E1418] py-[7px] pl-3 pr-3.5 text-xs font-medium tracking-[0.1em] text-[#8A979E]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C8F53D]" />
              LAYANAN KAMI
            </span>
            <h2 className="font-head max-w-[760px] text-[length:clamp(36px,6vw,64px)] font-medium leading-[1.1] tracking-[-0.025em] text-[#F3F6F4]">
              Semua yang dibutuhkan{" "}
              <span className="font-editorial text-[1.125em] font-normal italic text-[#C8F53D]">brand</span> Anda
            </h2>
          </div>
          <p className="font-body max-w-[360px] text-base leading-[1.6] text-[#8A979E] lg:text-[17px] lg:leading-[27px]">
            Dari kemasan hingga konten digital, kami siapkan semuanya dalam satu tempat yang rapi dan terjangkau.
          </p>
        </div>

        {services.length === 0 ? (
          <p className="font-body text-[#8A979E]">Layanan akan segera tersedia.</p>
        ) : (
          <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[1.012fr_1fr] lg:items-start">
            <div className="min-w-0 border-b border-[#1F2A31]">
              {services.map((s, i) => {
                const on = activeIndex === i;
                const href = `/services/${s.slug}`;
                const num = String(i + 1).padStart(2, "0");
                const tags = tagsFor(s);
                return (
                  <div key={s.id || s.slug} className="border-t border-[#1F2A31]">
                    {on ? (
                      <h3 className="flex items-center gap-5 pb-4 pt-6 lg:pb-[18px] lg:pt-7">
                        <span className="font-body text-sm font-medium tracking-[0.06em] text-[#C8F53D]">{num}</span>
                        <Link
                          id={`service-t-${i}`}
                          to={href}
                          className="font-head min-w-0 flex-1 break-words text-[26px] font-medium tracking-[-0.015em] text-[#F3F6F4] transition-colors hover:text-[#C8F53D] sm:text-[32px] lg:text-[38px]"
                        >
                          {s.title}
                        </Link>
                        <Link to={href} tabIndex={-1} aria-hidden="true" className="text-xl text-[#C8F53D]">
                          ↗
                        </Link>
                      </h3>
                    ) : (
                      <h3>
                        <button
                          type="button"
                          id={`service-t-${i}`}
                          aria-expanded="false"
                          aria-controls={`service-p-${i}`}
                          onClick={() => setActive(i)}
                          className="group flex w-full items-center gap-5 pb-6 pt-6 text-left lg:pb-7 lg:pt-7"
                        >
                          <span className="font-body text-sm font-medium tracking-[0.06em] text-[#4B5860]">{num}</span>
                          <span className="font-head min-w-0 flex-1 break-words text-[22px] font-medium tracking-[-0.015em] text-[#4B5860] transition-colors group-hover:text-[#8A979E] sm:text-[26px] lg:text-[32px]">
                            {s.title}
                          </span>
                          <span aria-hidden="true" className="text-xl text-[#4B5860] transition-colors group-hover:text-[#8A979E]">
                            →
                          </span>
                        </button>
                      </h3>
                    )}

                    <div
                      id={`service-p-${i}`}
                      role="region"
                      aria-labelledby={`service-t-${i}`}
                      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
                        on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="flex flex-col items-start gap-5 pb-6 pl-12 lg:pb-7">
                          {s.short_description && (
                            <p className="font-body max-w-[480px] text-base leading-[1.6] text-[#8A979E] lg:text-[17px] lg:leading-[27px]">
                              {s.short_description}
                            </p>
                          )}
                          {tags.length > 0 && (
                            <ul className="flex flex-wrap gap-2">
                              {tags.map((t) => (
                                <li
                                  key={t}
                                  className="font-body rounded-full border border-[#1F2A31] px-3.5 py-[7px] text-[13px] font-medium text-[#8A979E]"
                                >
                                  {t}
                                </li>
                              ))}
                            </ul>
                          )}
                          {on && (
                            <Link
                              to={href}
                              data-testid={`service-card-${s.slug}`}
                              className="font-head inline-flex items-center gap-2 rounded-full bg-[#C8F53D] px-5 py-2.5 text-sm font-medium text-[#0B1105] transition-opacity hover:opacity-90"
                            >
                              Lihat detail layanan <span aria-hidden="true">↗</span>
                            </Link>
                          )}
                        </div>
                        {on && (
                          <div className="pb-6 lg:hidden">
                            <Preview service={s} index={i} />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="hidden min-w-0 lg:block">
              <Preview service={services[activeIndex]} index={activeIndex} />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
