import { useLayoutEffect, useRef, useState } from "react";

const HEAD = "font-['Outfit',sans-serif]";
const BODY = "font-['DM_Sans',sans-serif]";
const SERIF = "font-['Instrument_Serif',serif]";

// TODO: deskripsi dan tag layanan 02–05 adalah draft, ganti dengan copy asli dari Services.jsx lama
const SERVICES = [
  {
    title: "Desain Kemasan",
    desc: "Dari kemasan hingga label, tampilan produk yang rapi dan meyakinkan di mata pelanggan.",
    tags: ["Kemasan", "Label", "Stiker"],
  },
  {
    title: "Logo & Identitas Brand",
    desc: "Logo dan identitas visual yang konsisten, supaya brand-mu mudah dikenali di mana pun.",
    tags: ["Logo", "Warna", "Tipografi"],
  },
  {
    title: "Visual Produk & Marketplace",
    desc: "Visual produk yang menarik perhatian di marketplace dan membangun kepercayaan calon pembeli.",
    tags: ["Foto Produk", "Banner", "Listing"],
  },
  {
    title: "Konten Sosial Media",
    desc: "Konten yang konsisten dan menarik, dari feed sampai story, tanpa kamu repot memikirkannya.",
    tags: ["Feed", "Story", "Carousel"],
  },
  {
    title: "Siap Cetak & Digital",
    desc: "File final yang sudah disiapkan untuk cetak maupun digital, bebas masalah saat produksi dan upload.",
    tags: ["Cetak", "Digital", "File Final"],
  },
];

/* ----------------------------- Preview scenes ----------------------------- */
// Semua scene dirancang di kanvas 632 x 600 lalu di-scale mengikuti lebar kartu.
const at = (l, t, w, h, r = 0) => ({
  position: "absolute",
  left: l,
  top: t,
  width: w,
  height: h,
  transform: `rotate(${r}deg)`,
});

function SceneKemasan() {
  return (
    <>
      <div
        style={at(84, 154, 220, 300, 9)}
        className={`${HEAD} flex flex-col justify-between rounded-[24px] border border-[#1F2A31] bg-[#141C21] p-6 font-medium text-[#8A979E]`}
      >
        <p className={`${BODY} text-[13px]`}>250 gr</p>
        <p className="text-[30px] leading-[32px]">
          Arabika
          <br />
          Gayo
        </p>
      </div>
      <div
        style={at(349, 102, 220, 300, -8)}
        className={`${HEAD} flex flex-col justify-between rounded-[24px] bg-[#C8F53D] p-6 font-medium text-[#0B1105]`}
      >
        <p className={`${BODY} text-[13px]`}>Roasted</p>
        <p className="text-[30px] leading-[32px]">
          Dark
          <br />
          Blend
        </p>
      </div>
      <div
        style={at(189, 229, 250, 340)}
        className={`${HEAD} flex flex-col justify-between rounded-[28px] border border-[#1F2A31] bg-[#080D10] p-7`}
      >
        <span className="h-11 w-11 rounded-full bg-[#C8F53D]" />
        <p className="text-[38px] font-medium leading-[40px] tracking-[-0.015em] text-[#F3F6F4]">
          Kopi
          <br />
          Nusantara
        </p>
      </div>
    </>
  );
}

function SceneLogo() {
  return (
    <>
      <div
        style={at(150, 130, 340, 230, -4)}
        className={`${HEAD} flex flex-col items-center justify-center gap-4 rounded-[28px] border border-[#1F2A31] bg-[#080D10]`}
      >
        <span className="h-16 w-16 rounded-full bg-[#C8F53D]" />
        <p className="text-[40px] font-medium leading-none tracking-[-0.02em] text-[#F3F6F4]">Nusantara</p>
        <p className={`${BODY} text-[11px] tracking-[0.3em] text-[#8A979E]`}>KOPI · GAYO</p>
      </div>
      <div
        style={at(300, 330, 260, 150, 6)}
        className={`${HEAD} flex flex-col justify-between rounded-[20px] bg-[#C8F53D] p-5 text-[#0B1105]`}
      >
        <p className="text-[22px] font-medium leading-none">Kopi Nusantara</p>
        <p className={`${BODY} text-[12px]`}>hello@kopinusantara.id</p>
      </div>
      <div className="absolute left-[64px] top-[496px] flex gap-3">
        {["#C8F53D", "#F3F6F4", "#141C21", "#4B5860"].map((c) => (
          <span key={c} className="h-9 w-9 rounded-full border border-[#1F2A31]" style={{ background: c }} />
        ))}
      </div>
    </>
  );
}

function SceneMarketplace() {
  return (
    <>
      <div
        style={at(130, 150, 260, 360, -6)}
        className="rounded-[24px] border border-[#1F2A31] bg-[#141C21]"
      />
      <div
        style={at(210, 100, 290, 400, 3)}
        className="flex flex-col overflow-hidden rounded-[24px] border border-[#1F2A31] bg-[#080D10]"
      >
        <div className="relative flex h-[220px] items-center justify-center bg-[#141C21]">
          <span className="h-[150px] w-[110px] rotate-6 rounded-[18px] bg-[#C8F53D]" />
        </div>
        <div className={`${HEAD} flex flex-1 flex-col justify-between p-5`}>
          <p className="text-[20px] font-medium leading-[1.2] text-[#F3F6F4]">Kopi Arabika Gayo 250 gr</p>
          <div className="flex items-end justify-between">
            <p className="text-[22px] font-medium text-[#C8F53D]">Rp 68.000</p>
            <p className={`${BODY} text-[13px] text-[#8A979E]`}>★ 4,9 · 1,2rb terjual</p>
          </div>
        </div>
      </div>
      <span
        style={{ position: "absolute", left: 186, top: 132, transform: "rotate(-8deg)" }}
        className={`${HEAD} rounded-full bg-[#C8F53D] px-4 py-2 text-[14px] font-medium text-[#0B1105]`}
      >
        Terlaris
      </span>
    </>
  );
}

function SceneSosmed() {
  return (
    <>
      <div
        style={at(64, 120, 190, 340, -5)}
        className={`${HEAD} flex flex-col justify-between rounded-[24px] border border-[#1F2A31] bg-[#141C21] p-5`}
      >
        <p className={`${BODY} text-[11px] tracking-[0.2em] text-[#8A979E]`}>STORY</p>
        <p className="text-[28px] font-medium leading-[1.1] text-[#F3F6F4]">
          Promo
          <br />
          <span className="text-[#C8F53D]">Akhir Bulan</span>
        </p>
        <p className={`${BODY} text-[12px] text-[#8A979E]`}>Swipe up ↑</p>
      </div>
      <div
        style={at(280, 110, 240, 240, 4)}
        className={`${HEAD} flex flex-col justify-between rounded-[24px] bg-[#C8F53D] p-6 text-[#0B1105]`}
      >
        <p className={`${BODY} text-[12px] font-medium`}>Kopi Nusantara</p>
        <p className="text-[48px] font-medium leading-[1] tracking-[-0.02em]">
          Diskon
          <br />
          20%
        </p>
      </div>
      <div
        style={at(300, 380, 230, 150, -3)}
        className={`${HEAD} flex flex-col justify-between rounded-[24px] border border-[#1F2A31] bg-[#080D10] p-5`}
      >
        <p className="text-[22px] font-medium text-[#F3F6F4]">Behind the scene</p>
        <div className="flex gap-1.5">
          <span className="h-1.5 w-6 rounded-full bg-[#C8F53D]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#4B5860]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#4B5860]" />
        </div>
      </div>
    </>
  );
}

function SceneCetak() {
  return (
    <>
      <div
        style={at(70, 120, 300, 380, -3)}
        className="rounded-[20px] border border-[#1F2A31] bg-[#141C21]"
      >
        <div className="absolute inset-5 flex items-end rounded-[8px] border border-dashed border-[#C8F53D]/50 p-4">
          <span className={`${BODY} rounded-full border border-[#1F2A31] bg-[#080D10] px-3 py-1.5 text-[12px] text-[#8A979E]`}>
            CMYK · 300 dpi
          </span>
        </div>
      </div>
      <div
        style={at(340, 170, 220, 380, 5)}
        className="rounded-[32px] border border-[#1F2A31] bg-[#080D10] p-3"
      >
        <div className="flex h-full flex-col gap-3 rounded-[22px] bg-[#0E1418] p-5">
          <span className="h-10 w-10 rounded-full bg-[#C8F53D]" />
          <span className="h-3 w-3/4 rounded-full bg-[#1F2A31]" />
          <span className="h-3 w-1/2 rounded-full bg-[#1F2A31]" />
          <span className="mt-auto self-start rounded-full bg-[#C8F53D] px-3 py-1.5 text-[12px] font-medium text-[#0B1105]">
            RGB · Siap upload
          </span>
        </div>
      </div>
    </>
  );
}

const SCENES = [SceneKemasan, SceneLogo, SceneMarketplace, SceneSosmed, SceneCetak];

/* --------------------------------- Preview -------------------------------- */
function useScale(base) {
  const ref = useRef(null);
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const update = () => setScale(el.getBoundingClientRect().width / base);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [base]);
  return [ref, scale];
}

function Preview({ index }) {
  const [ref, scale] = useScale(632);
  const Scene = SCENES[index];
  return (
    <div ref={ref} className="w-full" style={{ height: 600 * scale }}>
      <div className="relative h-full overflow-hidden rounded-[24px] border border-[#1F2A31] bg-[#0E1418] lg:rounded-[32px]">
        <div
          aria-hidden="true"
          style={{ width: 632, height: 600, transform: `scale(${scale})`, transformOrigin: "top left" }}
          className="absolute left-0 top-0"
        >
          <div className="absolute left-[-31px] top-[-1px] h-[560px] w-[560px] bg-[radial-gradient(circle,rgba(200,245,61,0.22),transparent_65%)]" />
          <Scene />
        </div>
        <span
          className={`${BODY} absolute left-3 top-3 rounded-full border border-[#1F2A31] bg-[#080D10] px-3.5 py-2 text-xs font-medium tracking-[0.06em] text-[#8A979E] sm:left-[27px] sm:top-[27px]`}
        >
          {String(index + 1).padStart(2, "0")} / {SERVICES[index].title}
        </span>
        <p className={`${BODY} absolute bottom-3 left-3 text-xs text-[#4B5860] sm:bottom-[27px] sm:left-[27px]`}>
          Contoh visual — ganti dengan karya asli
        </p>
      </div>
    </div>
  );
}

/* --------------------------------- Section -------------------------------- */
export default function Services() {
  const [active, setActive] = useState(0);

  return (
    <section id="layanan" className="bg-[#080D10]">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-12 px-5 py-20 sm:px-8 md:py-28 lg:gap-[72px] lg:px-[72px] lg:py-[140px]">
        {/* Header */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col items-start gap-6 lg:gap-7">
            <span
              className={`${BODY} inline-flex items-center gap-2 rounded-full border border-[#1F2A31] bg-[#0E1418] py-[7px] pl-3 pr-3.5 text-xs font-medium tracking-[0.1em] text-[#8A979E]`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#C8F53D]" />
              LAYANAN KAMI
            </span>
            <h2
              className={`${HEAD} max-w-[760px] text-[length:clamp(36px,6vw,64px)] font-medium leading-[1.1] tracking-[-0.025em] text-[#F3F6F4]`}
            >
              Semua yang dibutuhkan{" "}
              <span className={`${SERIF} text-[1.125em] font-normal italic text-[#C8F53D]`}>brand</span> Anda
            </h2>
          </div>
          <p className={`${BODY} max-w-[360px] text-base leading-[1.6] text-[#8A979E] lg:text-[17px] lg:leading-[27px]`}>
            Dari kemasan hingga konten digital, kami siapkan semuanya dalam satu tempat yang rapi dan terjangkau.
          </p>
        </div>

        {/* Body */}
        <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[1.012fr_1fr] lg:items-start">
          <div className="min-w-0 border-b border-[#1F2A31]">
            {SERVICES.map((s, i) => {
              const on = active === i;
              return (
                <div key={s.title} className="border-t border-[#1F2A31]">
                  <h3>
                    <button
                      type="button"
                      id={`service-t-${i}`}
                      aria-expanded={on}
                      aria-controls={`service-p-${i}`}
                      onClick={() => setActive(i)}
                      className={`group flex w-full items-center gap-5 pt-6 text-left lg:pt-7 ${
                        on ? "pb-4 lg:pb-[18px]" : "pb-6 lg:pb-7"
                      }`}
                    >
                      <span
                        className={`${BODY} text-sm font-medium tracking-[0.06em] transition-colors ${
                          on ? "text-[#C8F53D]" : "text-[#4B5860]"
                        }`}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span
                        className={`${HEAD} min-w-0 flex-1 font-medium tracking-[-0.015em] transition-colors ${
                          on
                            ? "text-[26px] text-[#F3F6F4] sm:text-[32px] lg:text-[38px]"
                            : "text-[22px] text-[#4B5860] group-hover:text-[#8A979E] sm:text-[26px] lg:text-[32px]"
                        }`}
                      >
                        {s.title}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`text-xl transition-colors ${
                          on ? "text-[#C8F53D]" : "text-[#4B5860] group-hover:text-[#8A979E]"
                        }`}
                      >
                        {on ? "↗" : "→"}
                      </span>
                    </button>
                  </h3>
                  <div
                    id={`service-p-${i}`}
                    role="region"
                    aria-labelledby={`service-t-${i}`}
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
                      on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="flex flex-col gap-5 pb-6 pl-12 lg:pb-7">
                        <p className={`${BODY} max-w-[480px] text-base leading-[1.6] text-[#8A979E] lg:text-[17px] lg:leading-[27px]`}>
                          {s.desc}
                        </p>
                        <ul className="flex flex-wrap gap-2">
                          {s.tags.map((t) => (
                            <li
                              key={t}
                              className={`${BODY} rounded-full border border-[#1F2A31] px-3.5 py-[7px] text-[13px] font-medium text-[#8A979E]`}
                            >
                              {t}
                            </li>
                          ))}
                        </ul>
                      </div>
                      {on && (
                        <div className="pb-6 lg:hidden">
                          <Preview index={i} />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="hidden min-w-0 lg:block">
            <Preview index={active} />
          </div>
        </div>
      </div>
    </section>
  );
}
