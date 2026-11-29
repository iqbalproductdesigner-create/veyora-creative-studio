import { useState } from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { fadeUp, stagger, viewport } from "../../lib/motionVariants";

function ConsultationMockup() {
  return (
    <div className="flex h-52 flex-col justify-center gap-2.5 rounded-2xl border border-[#1A2429] bg-[#0B1014] p-4">
      <div className="max-w-[78%] self-start rounded-xl border border-[#1E292F] bg-[#12191E] px-3.5 py-2 text-[11px] leading-snug text-[#8A979E]">
        Halo, aku mau bikin kemasan kopi baru
      </div>
      <div className="max-w-[78%] self-end rounded-xl bg-[#C8F53D] px-3.5 py-2 text-[11px] font-medium leading-snug text-[#080D10] shadow-[0_8px_24px_rgba(200,245,61,0.18)]">
        Siap! Ceritain produknya ya
      </div>
      <div className="max-w-[72%] self-start rounded-xl border border-[#1E292F] bg-[#12191E] px-3.5 py-2 text-[11px] leading-snug text-[#8A979E]">
        Target pasarnya anak muda
      </div>
    </div>
  );
}

function ResearchMockup() {
  return (
    <div className="relative flex h-52 items-center justify-center rounded-2xl border border-[#1A2429] bg-[#0B1014] p-5">
      <div className="grid w-full max-w-[13.5rem] grid-cols-3 gap-2.5">
        {[0, 1, 2, 3, 4, 5].map((cell) => {
          const isTarget = cell === 4;
          return (
            <div
              key={cell}
              className={`h-11 rounded-lg border transition-colors ${
                isTarget
                  ? "border-[#C8F53D] bg-[#C8F53D] shadow-[0_0_24px_rgba(200,245,61,0.22)]"
                  : "border-[#1B252B] bg-[#12191E]"
              }`}
            />
          );
        })}
      </div>

      <svg
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute bottom-5 right-9 h-12 w-12 text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.65)]"
      >
        <circle cx="21" cy="21" r="13" stroke="currentColor" strokeWidth="2.4" />
        <path
          d="M31 31L40 40"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

function DesignMockup() {
  return (
    <div className="relative flex h-52 items-center justify-center overflow-hidden rounded-2xl border border-[#1A2429] bg-[#0B1014] p-4">
      <div className="h-36 w-28 -translate-x-5 translate-y-1 -rotate-6 rounded-xl border border-[#1C262C] bg-[#11181D]" />
      <div className="absolute flex h-36 w-28 translate-x-5 -translate-y-0.5 rotate-3 flex-col items-center justify-center rounded-xl border border-[#222E35] bg-[#090E12] p-4 shadow-[0_18px_36px_rgba(0,0,0,0.6)]">
        <div className="h-10 w-10 rounded-full bg-[#C8F53D]" />
        <div className="mt-4 h-1.5 w-16 rounded-full bg-[#56646A]" />
        <div className="mt-1.5 h-1.5 w-11 self-start rounded-full bg-[#364248]" />
      </div>
    </div>
  );
}

function HandoverMockup() {
  return (
    <div className="flex h-52 flex-col justify-center rounded-2xl border border-[#1A2429] bg-[#0B1014] p-4">
      <div className="flex items-center gap-3 rounded-xl border border-[#1E292F] bg-[#12191E] p-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#C8F53D] text-[#080D10]">
          <Check className="h-4 w-4" strokeWidth={2.75} />
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-white">
            Final_Package.zip
          </p>
          <p className="mt-0.5 text-[10px] text-[#7E8C92]">
            Siap cetak &amp; digital
          </p>
        </div>
      </div>

      <div className="mt-4">
        <div className="h-1 w-full overflow-hidden rounded-full bg-[#1B252B]">
          <div className="h-full w-full rounded-full bg-[#C8F53D]" />
        </div>
        <p className="mt-2 text-[10px] font-medium text-[#C8F53D]">Selesai</p>
      </div>
    </div>
  );
}

const STEPS = [
  {
    badge: "Step 1",
    title: "Konsultasi",
    desc: "Kita mulai dengan ngobrol santai lewat WhatsApp untuk memahami produk, tujuan, dan kebutuhan Anda.",
    Mockup: ConsultationMockup,
  },
  {
    badge: "Step 2",
    title: "Riset",
    desc: "Kami pelajari brand dan kompetitor Anda agar arah desain benar-benar tepat sasaran.",
    Mockup: ResearchMockup,
  },
  {
    badge: "Step 3",
    title: "Desain",
    desc: "Tim kami mengerjakan desain dengan detail, lalu menyiapkan konsep terbaik untuk Anda pilih.",
    Mockup: DesignMockup,
  },
  {
    badge: "Step 4",
    title: "Revisi & Serah Terima",
    desc: "Kami sempurnakan sesuai masukan Anda, lalu kirim file final yang siap dipakai.",
    Mockup: HandoverMockup,
  },
];

const TOTAL_TICKS = 96;
const STEP_TICK_POSITIONS = [26, 49, 72, 95];

export default function WorkingProcess() {
  const [activeStep, setActiveStep] = useState(0);
  const activeTickIndex = STEP_TICK_POSITIONS[activeStep];

  return (
    <section
      id="process"
      data-testid="process-section"
      className="section-pad bg-[#080D10]"
    >
      <div className="veyora-container">
        {/* Header: Left-aligned on mobile, centered on desktop */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={viewport}
          className="max-w-2xl text-left lg:mx-auto lg:text-center"
        >
          <div className="inline-flex items-center gap-2.5 rounded-full border border-[#1D292E] bg-[#0D1317] px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#8A979E]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C8F53D]" />
            Cara Kerja Kami
          </div>

          <h2 className="mt-6 text-[clamp(2.15rem,4.8vw,3.85rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-white">
            Cukup ngobrol.{" "}
            <span className="block sm:inline lg:block">
              <span className="font-editorial font-normal italic text-[#C8F53D]">
                Sisanya
              </span>{" "}
              kami yang urus.
            </span>
          </h2>

          <p className="mt-5 max-w-md text-sm leading-relaxed text-[#8A979E] sm:text-base lg:mx-auto">
            Empat langkah yang jelas dan transparan, dari obrolan pertama
            sampai file final di tangan Anda.
          </p>
        </motion.div>

        {/* ================= MOBILE LAYOUT (< lg) ================= */}
        <div className="mt-10 lg:hidden">
          <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#C8F53D]">
            Mulai &nbsp;·&nbsp; 1 Chat WhatsApp
          </p>

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={viewport}
            className="mt-4 space-y-4"
          >
            {STEPS.map((step, idx) => (
              <motion.div
                key={step.badge}
                variants={fadeUp}
                custom={idx}
                className="rounded-3xl border border-[#162025] bg-[#0D1317] p-6"
              >
                <p
                  className={`text-xs font-medium ${
                    idx === 0 ? "text-[#C8F53D]" : "text-[#6E7C82]"
                  }`}
                >
                  {step.badge}
                </p>

                <h3 className="mt-2 text-xl font-semibold tracking-[-0.02em] text-white">
                  {step.title}
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-[#8A979E]">
                  {step.desc}
                </p>

                {/* Step 1 Full-width Chat Bubbles */}
                {idx === 0 && (
                  <div className="mt-5 space-y-2.5">
                    <div className="rounded-xl border border-[#1C262C] bg-[#131B20] px-4 py-3 text-xs text-[#8A979E]">
                      Halo, aku mau bikin kemasan kopi baru
                    </div>
                    <div className="rounded-xl bg-[#C8F53D] px-4 py-3 text-xs font-medium text-[#080D10]">
                      Siap! Ceritain produknya ya
                    </div>
                    <div className="rounded-xl border border-[#1C262C] bg-[#131B20] px-4 py-3 text-xs text-[#8A979E]">
                      Target pasarnya anak muda
                    </div>
                  </div>
                )}

                {/* Step 4 Compact Package Card */}
                {idx === 3 && (
                  <div className="mt-5 rounded-2xl border border-[#1C262C] bg-[#11181D] p-4">
                    <p className="text-sm font-medium text-white">
                      Final_Package.zip
                    </p>
                    <p className="mt-1 text-xs text-[#7E8C92]">
                      Siap cetak &amp; digital
                    </p>
                    <p className="mt-3 text-xs font-medium text-[#C8F53D]">
                      Selesai
                    </p>
                  </div>
                )}
              </motion.div>
            ))}
          </motion.div>

          <p className="mt-5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#56646A]">
            Selesai &nbsp;·&nbsp; File Final Siap Pakai
          </p>
        </div>

        {/* ================= DESKTOP LAYOUT (>= lg) ================= */}
        <div className="hidden lg:block">
          {/* Step Selector Pills */}
          <div className="mt-14 grid grid-cols-4">
            {STEPS.map((step, idx) => {
              const isActive = activeStep === idx;
              return (
                <div
                  key={step.badge}
                  className={`flex items-center px-5 ${
                    idx > 0 ? "border-l border-[#162025]" : "pl-0"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    className={`rounded-lg px-4 py-2 text-xs font-medium transition-all ${
                      isActive
                        ? "bg-[#C8F53D] text-[#080D10] shadow-[0_0_24px_rgba(200,245,61,0.25)]"
                        : "border border-[#1D292E] bg-[#0B1014] text-[#8A979E] hover:border-[#2E3E46] hover:text-white"
                    }`}
                  >
                    {step.badge}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Ruler Progress Indicator */}
          <div className="mt-7 select-none">
            <div className="relative flex h-5 items-center justify-between">
              {Array.from({ length: TOTAL_TICKS }).map((_, idx) => {
                const isMajor = idx % 5 === 0;
                const isKnob = idx === activeTickIndex;
                const isPassed = idx <= activeTickIndex;

                if (isKnob) {
                  return (
                    <span
                      key={idx}
                      className="relative z-10 h-3 w-3 shrink-0 rounded-full bg-[#C8F53D] shadow-[0_0_14px_rgba(200,245,61,0.85)] transition-all duration-300"
                    />
                  );
                }

                return (
                  <span
                    key={idx}
                    className={`w-[1px] shrink-0 transition-colors duration-300 ${
                      isMajor ? "h-3.5" : "h-2"
                    } ${isPassed ? "bg-[#C8F53D]/80" : "bg-[#263238]"}`}
                  />
                );
              })}
            </div>

            <div className="mt-3 flex items-center justify-between text-[10px] font-medium uppercase tracking-[0.18em]">
              <span className="text-[#C8F53D]">
                Mulai &nbsp;·&nbsp; 1 Chat WhatsApp
              </span>
              <span className="text-[#56646A]">
                Selesai &nbsp;·&nbsp; File Final Siap Pakai
              </span>
            </div>
          </div>

          {/* 4 Process Columns with Visual Cards */}
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={viewport}
            className="mt-10 grid grid-cols-4"
          >
            {STEPS.map((step, idx) => {
              const isSelected = activeStep === idx;
              const MockupComponent = step.Mockup;

              return (
                <motion.div
                  key={step.title}
                  variants={fadeUp}
                  custom={idx}
                  onClick={() => setActiveStep(idx)}
                  className={`flex cursor-pointer flex-col justify-between transition-opacity ${
                    idx > 0 ? "border-l border-[#162025] pl-6" : ""
                  } ${idx < STEPS.length - 1 ? "pr-6" : ""} ${
                    isSelected ? "opacity-100" : "opacity-85 hover:opacity-100"
                  }`}
                >
                  <div>
                    <h3 className="text-xl font-medium tracking-[-0.02em] text-white">
                      {step.title}
                    </h3>
                    <p className="mt-3 text-[13px] leading-relaxed text-[#8A979E]">
                      {step.desc}
                    </p>
                  </div>

                  <div className="mt-7">
                    <MockupComponent />
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
