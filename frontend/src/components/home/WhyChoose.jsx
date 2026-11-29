import { motion } from "framer-motion";
import { X, Check } from "lucide-react";
import { fadeUp, stagger, viewport } from "../../lib/motionVariants";

const BEFORE_POINTS = [
  "Calon pembeli ragu dan hanya lihat-lihat",
  "Produk terlihat murah, sulit bersaing",
  "Brand mudah terlupakan di antara kompetitor",
  "Tampilan tidak konsisten di tiap platform",
  "File berantakan, bingung saat dicetak",
];

const AFTER_POINTS = [
  "Pelanggan percaya dan berani membeli",
  "Persepsi lebih premium, produk lebih bernilai",
  "Identitas visual kuat, mudah dikenali",
  "Konsisten dari kemasan hingga media sosial",
  "Siap cetak & digital, tanpa ribet",
];

const STATS = [
  {
    value: "40%",
    label: "penjualan naik setelah redesign kemasan (testimoni klien)",
  },
  {
    value: "5",
    label: "layanan kreatif dalam satu tempat",
  },
  {
    value: "1 chat",
    label: "cukup mulai lewat WhatsApp, tanpa ribet",
  },
];

export default function WhyChoose() {
  return (
    <section
      id="why-veyora"
      data-testid="why-choose-section"
      className="section-pad bg-[#080D10]"
    >
      <div className="veyora-container">
        {/* Eyebrow Pill & Two-Tone Editorial Headline */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={viewport}
          className="max-w-5xl"
        >
          <div className="inline-flex items-center gap-2.5 rounded-full border border-[#1D292E] bg-[#0D1317] px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#8A979E]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C8F53D]" />
            Kenapa Veyora
          </div>

          <h2 className="mt-7 text-[clamp(2rem,4.6vw,3.85rem)] font-medium leading-[1.12] tracking-[-0.035em] text-white">
            Desain yang baik bukan biaya, tapi{" "}
            <span className="font-editorial font-normal italic text-[#C8F53D]">
              investasi.
            </span>{" "}
            <span className="text-[#56646A]">
              Kami bantu brand lokal tampil meyakinkan, supaya pelanggan percaya
              dan produk lebih mudah dijual.
            </span>
          </h2>
        </motion.div>

        {/* Before vs After Comparison Cards */}
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={viewport}
          className="mt-12 grid gap-6 lg:mt-16 lg:grid-cols-2 lg:gap-7"
        >
          {/* Card 1: Sebelum */}
          <motion.div
            variants={fadeUp}
            custom={0}
            className="rounded-3xl border border-[#1B252A] bg-[#0D1317] p-7 sm:p-10"
          >
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#6E7C82]">
              Sebelum
            </p>
            <h3 className="mt-2.5 text-2xl font-medium tracking-[-0.02em] text-[#8A979E] sm:text-[1.75rem]">
              Tanpa desain yang tepat
            </h3>

            <ul className="mt-8 space-y-5">
              {BEFORE_POINTS.map((item) => (
                <li key={item} className="flex items-center gap-4">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#2C393F] text-[#6E7C82]">
                    <X className="h-3.5 w-3.5" strokeWidth={2} />
                  </span>
                  <span className="text-sm leading-relaxed text-[#7E8C92] sm:text-[15px]">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Card 2: Dengan Veyora */}
          <motion.div
            variants={fadeUp}
            custom={1}
            className="relative overflow-hidden rounded-3xl border border-[#C8F53D]/75 bg-[#0D1417] p-7 sm:p-10"
          >
            {/* Subtle Lime Radial Glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-12 h-72 w-72 rounded-full bg-[#C8F53D]/[0.12] blur-3xl"
            />

            <div className="relative">
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#C8F53D]">
                Dengan Veyora
              </p>
              <h3 className="mt-2.5 text-2xl font-medium tracking-[-0.02em] text-white sm:text-[1.75rem]">
                Brand yang dipercaya
              </h3>

              <ul className="mt-8 space-y-5">
                {AFTER_POINTS.map((item) => (
                  <li key={item} className="flex items-center gap-4">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#C8F53D] text-[#080D10]">
                      <Check className="h-3.5 w-3.5" strokeWidth={2.75} />
                    </span>
                    <span className="text-sm leading-relaxed text-[#E6ECEE] sm:text-[15px]">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </motion.div>

        {/* Bottom 3-Column Metrics */}
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={viewport}
          data-testid="statistics-section"
          className="mt-16 grid grid-cols-1 gap-10 sm:grid-cols-3 lg:mt-24 lg:gap-12"
        >
          {STATS.map((stat, i) => (
            <motion.div key={stat.value} variants={fadeUp} custom={i}>
              <p className="text-[clamp(2.75rem,5vw,4.25rem)] font-medium leading-none tracking-[-0.04em] text-white">
                {stat.value}
              </p>
              <p className="mt-4 max-w-[23ch] text-sm leading-relaxed text-[#7E8C92]">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
