const HEAD = "font-['Outfit',sans-serif]";
const BODY = "font-['DM_Sans',sans-serif]";
const SERIF = "font-['Instrument_Serif',serif]";

const FEATURED = {
  name: "Sari Dewi",
  role: "Owner, Kopi Nusantara",
  before: "Setelah packaging kopi saya didesain ulang Veyora, penjualan di marketplace ",
  highlight: "naik hampir 40%",
  after: " dalam sebulan. Tampilannya benar-benar beda dari kompetitor.",
};

const SIDE = [
  {
    name: "Rian Pratama",
    role: "Founder, Snack Carita",
    text: "Prosesnya cepat dan komunikatif. Timnya sabar dengerin masukan saya yang awam desain. Hasil labelnya bikin produk terlihat jauh lebih meyakinkan.",
  },
  {
    name: "Maya Anggraini",
    role: "Owner, Glow Skincare",
    text: "Toko marketplace saya jadi rapi dan profesional. Banyak pembeli bilang produk saya kelihatan lebih ‘brand’. Recommended banget buat UMKM.",
  },
];

function Eyebrow({ children }) {
  return (
    <span
      className={`${BODY} inline-flex items-center gap-2 rounded-full border border-[#1F2A31] bg-[#0E1418] py-[7px] pl-3 pr-3.5 text-xs font-medium tracking-[0.1em] text-[#8A979E]`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-[#C8F53D]" />
      {children}
    </span>
  );
}

function Stars() {
  return (
    <p role="img" aria-label="Rating 5 dari 5" className="text-base tracking-[0.08em] text-[#C8F53D]">
      ★★★★★
    </p>
  );
}

function Author({ name, role }) {
  return (
    <div className="flex items-center gap-3.5">
      <div
        className={`${HEAD} flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#1F2A31] bg-[#141C21] text-base font-medium text-[#F3F6F4]`}
      >
        {name[0]}
      </div>
      <div className={`${BODY} flex flex-col gap-0.5`}>
        <p className="text-[15px] font-medium text-[#F3F6F4]">{name}</p>
        <p className="text-[13px] text-[#8A979E]">{role}</p>
      </div>
    </div>
  );
}

export default function Testimonials() {
  return (
    <section id="testimoni" className="bg-[#080D10]">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-20 sm:px-8 md:py-28 lg:px-[72px] lg:py-[140px]">
        <div className="flex flex-col items-start gap-6 lg:gap-7">
          <Eyebrow>KATA KLIEN KAMI</Eyebrow>
          <h2
            className={`${HEAD} max-w-[900px] text-[length:clamp(36px,6vw,64px)] font-medium leading-[1.1] tracking-[-0.025em] text-[#F3F6F4]`}
          >
            Cerita di balik brand yang{" "}
            <span className={`${SERIF} text-[1.125em] font-normal italic text-[#C8F53D]`}>bertumbuh</span>
          </h2>
        </div>

        <div className="mt-10 grid gap-4 md:mt-16 lg:grid-cols-[1.48fr_1fr] lg:gap-6">
          <article className="relative flex min-h-[380px] flex-col justify-between gap-10 overflow-hidden rounded-[24px] border border-[#1F2A31] bg-[#141C21] p-6 sm:p-8 lg:min-h-[480px] lg:rounded-[32px] lg:p-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_100%_0%,rgba(200,245,61,0.16),transparent_55%)]"
            />
            <div className="relative flex flex-col gap-5 lg:gap-6">
              <span
                aria-hidden="true"
                className={`${SERIF} block text-[80px] italic leading-[0.67] text-[#C8F53D] lg:text-[120px]`}
              >
                “
              </span>
              <p
                className={`${HEAD} max-w-[664px] text-[22px] font-medium leading-[1.3] tracking-[-0.01em] text-[#F3F6F4] sm:text-[26px] lg:text-[32px] lg:leading-[42px]`}
              >
                {FEATURED.before}
                <span className="text-[#C8F53D]">{FEATURED.highlight}</span>
                {FEATURED.after}
              </p>
            </div>
            <div className="relative flex items-center justify-between gap-4">
              <Author name={FEATURED.name} role={FEATURED.role} />
              <Stars />
            </div>
          </article>

          <div className="flex flex-col gap-4 lg:gap-6">
            {SIDE.map((t) => (
              <article
                key={t.name}
                className="flex flex-col justify-between gap-8 rounded-[24px] border border-[#1F2A31] bg-[#0E1418] p-6 lg:flex-1 lg:rounded-[28px] lg:p-8"
              >
                <div className="flex flex-col gap-4">
                  <Stars />
                  <p className={`${BODY} text-base leading-[1.6] text-[#8A979E] lg:text-[17px] lg:leading-[26px]`}>
                    {t.text}
                  </p>
                </div>
                <Author name={t.name} role={t.role} />
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
