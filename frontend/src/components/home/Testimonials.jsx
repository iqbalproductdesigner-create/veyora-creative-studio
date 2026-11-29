import { motion } from "framer-motion";
import { Star, Quote } from "lucide-react";
import { fadeUp, stagger, viewport } from "../../lib/motionVariants";

const TESTIMONIALS = [
  { name: "Sari Dewi", role: "Owner, Kopi Nusantara", text: "Setelah packaging kopi saya didesain ulang Veyora, penjualan di marketplace naik hampir 40% dalam sebulan. Tampilannya benar-benar beda dari kompetitor." },
  { name: "Rian Pratama", role: "Founder, Snack Ceria", text: "Prosesnya cepat dan komunikatif. Timnya sabar dengerin masukan saya yang awam desain. Hasil labelnya bikin produk terlihat jauh lebih meyakinkan." },
  { name: "Maya Anggraini", role: "Owner, Glow Skincare", text: "Toko marketplace saya jadi rapi dan profesional. Banyak pembeli bilang produk saya kelihatan lebih 'brand'. Recommended banget buat UMKM." },
];

export default function Testimonials() {
  return (
    <section data-testid="testimonials-section" className="section-pad bg-[#0a0f13] border-y border-[#1D292E]">
      <div className="veyora-container">
        <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={viewport} className="mb-12 max-w-2xl md:mb-16">
          <span className="eyebrow">Kata Klien Kami</span>
          <h2 className="font-head font-bold text-white text-3xl md:text-5xl tracking-tight leading-tight mt-4">
            Cerita di balik brand yang bertumbuh
          </h2>
        </motion.div>

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={viewport}
          className="grid grid-cols-1 gap-4 lg:grid-cols-[1.1fr_.9fr]"
        >
          {TESTIMONIALS.map((t, i) => (
            <motion.div key={i} variants={fadeUp} custom={i} className={`surface-card flex flex-col p-6 sm:p-8 ${i === 0 ? 'lg:row-span-2 lg:p-10' : ''}`}>
              <Quote aria-hidden className={`mb-5 text-[#C8F53D] ${i === 0 ? 'h-9 w-9' : 'h-7 w-7'}`} />
              <div className="mb-5 flex items-center gap-1 text-[#C8F53D]">
                {[0, 1, 2, 3, 4].map((s) => (
                  <Star key={s} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>
              <p className={`flex-1 font-body leading-relaxed text-[#DCE5E7] ${i === 0 ? 'text-lg sm:text-xl sm:leading-8' : 'text-sm'}`}>“{t.text}”</p>
              <div className="mt-7 flex items-center gap-3 border-t border-[#1D292E] pt-5">
                <div className="w-11 h-11 rounded-full bg-[#1D292E] grid place-items-center font-head text-white">
                  {t.name.charAt(0)}
                </div>
                <div>
                  <p className="font-head text-white text-sm">{t.name}</p>
                  <p className="font-body text-xs text-[#8A979E]">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
