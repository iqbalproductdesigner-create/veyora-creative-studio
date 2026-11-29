import { motion } from "framer-motion";
import { ShieldCheck, Sparkles, Fingerprint, Layout, Printer } from "lucide-react";
import { fadeUp, stagger, viewport } from "../../lib/motionVariants";
import Statistics from "./Statistics";

const REASONS = [
  { icon: ShieldCheck, title: "Menumbuhkan Kepercayaan", desc: "Tampilan yang rapi membuat calon pembeli merasa yakin dan aman untuk bertransaksi dengan Anda." },
  { icon: Sparkles, title: "Persepsi Lebih Premium", desc: "Desain yang matang membuat produk Anda terlihat lebih bernilai, sehingga lebih mudah dihargai." },
  { icon: Fingerprint, title: "Identitas yang Kuat", desc: "Kami bantu bangun ciri khas visual agar brand Anda mudah dikenali dan diingat pelanggan." },
  { icon: Layout, title: "Presentasi Profesional", desc: "Dari kemasan hingga sosial media, semua tampil konsisten dan meyakinkan di mata pelanggan." },
  { icon: Printer, title: "Siap Cetak & Digital", desc: "Setiap file kami siapkan sesuai standar, siap dipakai untuk percetakan maupun kebutuhan online." },
];

export default function WhyChoose() {
  return (
    <section data-testid="why-choose-section" className="section-pad">
      <div className="veyora-container">
        <div className="grid gap-12 lg:grid-cols-[.8fr_1.2fr] lg:gap-20">
          <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={viewport} className="max-w-xl">
            <span className="eyebrow">Kenapa Veyora</span>
            <h2 className="mt-4 text-4xl font-semibold leading-[1.05] tracking-[-.04em] text-white md:text-6xl">
              Desain yang baik adalah <span className="font-editorial font-normal italic text-[#C8F53D]">investasi.</span>
            </h2>
            <p className="mt-6 max-w-lg text-base leading-7 text-[#AAB5B8] md:text-lg">
              Kami bantu bisnis tampil lebih meyakinkan lewat identitas yang terarah dan konsisten.
            </p>
          </motion.div>
          <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={viewport} className="divide-y divide-[#1D292E] border-y border-[#1D292E]">
            {REASONS.map((r, i) => (
              <motion.div key={r.title} variants={fadeUp} custom={i} className="grid grid-cols-[2.5rem_1fr] gap-4 py-5 sm:grid-cols-[3rem_1fr] sm:gap-5 sm:py-6">
                <span className="font-editorial text-2xl text-[#56646A]">0{i + 1}</span>
                <div className="flex gap-4">
                  <r.icon aria-hidden className="mt-1 h-5 w-5 shrink-0 text-[#C8F53D]" />
                  <div><h3 className="font-head text-lg text-white">{r.title}</h3><p className="mt-1 text-sm leading-6 text-[#8A979E]">{r.desc}</p></div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
        <Statistics />
      </div>
    </section>
  );
}
