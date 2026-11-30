const HEAD = "font-['Outfit',sans-serif]";
const BODY = "font-['DM_Sans',sans-serif]";
const SERIF = "font-['Instrument_Serif',serif]";

const WHATSAPP_URL = "https://wa.me/"; // TODO: ganti dengan link WhatsApp yang sudah dipakai di project
const PORTFOLIO_HREF = "#portfolio"; // TODO: sesuaikan id section Portfolio

export default function FinalCTA() {
  return (
    <section id="kontak" className="bg-[#080D10]">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-8 lg:px-[72px]">
        <div className="relative isolate flex flex-col items-center justify-center gap-6 overflow-hidden rounded-[28px] border border-[#1F2A31] bg-[#0E1418] px-6 py-16 text-center sm:px-12 sm:py-20 lg:min-h-[560px] lg:gap-7 lg:rounded-[40px] lg:py-24">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_65%_55%_at_50%_100%,rgba(200,245,61,0.30),transparent_70%)]"
          />

          <span
            className={`${BODY} inline-flex items-center gap-2 rounded-full border border-[#1F2A31] bg-[#0E1418] py-[7px] pl-3 pr-3.5 text-xs font-medium tracking-[0.1em] text-[#8A979E]`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#C8F53D]" />
            MULAI SEKARANG
          </span>

          <h2
            className={`${HEAD} max-w-[1000px] text-[length:clamp(38px,7.2vw,84px)] font-medium leading-[1.05] tracking-[-0.035em] text-[#F3F6F4]`}
          >
            Siap membuat produkmu
            <span className={`${SERIF} block text-[1.095em] font-normal italic text-[#C8F53D]`}>
              tampil beda?
            </span>
          </h2>

          <p className={`${BODY} max-w-[520px] text-base leading-[1.65] text-[#8A979E] lg:text-lg lg:leading-7`}>
            Mulai dari konsultasi gratis hari ini. Tanpa komitmen, tanpa biaya tersembunyi. Ceritakan produkmu, biar
            kami bantu selebihnya.
          </p>

          <div className="mt-2 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`${HEAD} inline-flex items-center justify-center gap-2.5 rounded-full bg-[#C8F53D] py-[15px] pl-[26px] pr-5 text-[15px] font-medium text-[#0B1105] transition-opacity hover:opacity-90`}
            >
              Konsultasi Gratis
              <span aria-hidden="true" className="text-base">↗</span>
            </a>
            <a
              href={PORTFOLIO_HREF}
              className={`${HEAD} inline-flex items-center justify-center gap-2.5 rounded-full border border-[#4B5860] py-[15px] pl-[26px] pr-5 text-[15px] font-medium text-[#F3F6F4] transition-colors hover:border-[#8A979E]`}
            >
              Lihat Karya
              <span aria-hidden="true" className="text-base">→</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
