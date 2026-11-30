import { useState } from "react";
import { useContent } from "../../context/ContentContext";
import { waLink } from "../../lib/whatsapp";
import { trackWhatsApp } from "../site/Analytics";

export default function Faq() {
  const { faqs = [], settings } = useContent();
  const [open, setOpen] = useState(0);

  if (!faqs.length) return null;

  return (
    <section id="faq" data-testid="faq-section" className="bg-[#080D10]">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-10 px-5 py-20 sm:px-8 md:py-28 lg:flex-row lg:gap-24 lg:px-[72px] lg:py-[140px]">
        <div className="flex flex-col items-start gap-6 lg:w-[420px] lg:shrink-0 lg:gap-7">
          <span className="font-body inline-flex items-center gap-2 rounded-full border border-[#1F2A31] bg-[#0E1418] py-[7px] pl-3 pr-3.5 text-xs font-medium tracking-[0.1em] text-[#8A979E]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C8F53D]" />
            FAQ
          </span>
          <h2 className="font-head text-[length:clamp(34px,5vw,52px)] font-medium leading-[1.1] tracking-[-0.02em] text-[#F3F6F4]">
            Pertanyaan yang{" "}
            <span className="font-editorial text-[1.115em] font-normal italic text-[#C8F53D]">sering</span> ditanyakan
          </h2>
          <p className="font-body max-w-[380px] text-base leading-[1.6] text-[#8A979E] lg:text-[17px]">
            Masih ragu? Tenang, ini beberapa hal yang biasa ditanyakan calon klien sebelum memulai.
          </p>
          <a
            href={waLink(
              settings?.whatsapp_number,
              "Halo Veyora Creative Studio, saya punya pertanyaan sebelum memulai project."
            )}
            target="_blank"
            rel="noreferrer"
            onClick={() => trackWhatsApp("faq")}
            data-analytics="whatsapp"
            className="font-head inline-flex items-center gap-2.5 rounded-full bg-[#C8F53D] py-[15px] pl-[26px] pr-5 text-[15px] font-medium text-[#0B1105] transition-opacity hover:opacity-90"
          >
            Tanya via WhatsApp
            <span aria-hidden="true" className="text-base">↗</span>
          </a>
        </div>

        <div className="min-w-0 flex-1 border-b border-[#1F2A31]">
          {faqs.map((item, i) => {
            const isOpen = open === i;
            return (
              <div key={item.id || i} className="border-t border-[#1F2A31]">
                <h3>
                  <button
                    type="button"
                    id={`faq-q-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-a-${i}`}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                    className={`group flex w-full items-center justify-between gap-4 pt-6 text-left lg:pt-[30px] ${
                      isOpen ? "pb-4" : "pb-6 lg:pb-[30px]"
                    }`}
                  >
                    <span
                      className={`font-head min-w-0 break-words text-[18px] font-medium tracking-[-0.005em] transition-colors sm:text-[20px] lg:text-[24px] ${
                        isOpen ? "text-[#F3F6F4]" : "text-[#8A979E] group-hover:text-[#F3F6F4]"
                      }`}
                    >
                      {item.question}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xl transition-colors ${
                        isOpen
                          ? "bg-[#C8F53D] text-[#0B1105]"
                          : "border border-[#1F2A31] text-[#8A979E] group-hover:border-[#4B5860]"
                      }`}
                    >
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                </h3>
                <div
                  id={`faq-a-${i}`}
                  role="region"
                  aria-labelledby={`faq-q-${i}`}
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="font-body max-w-[600px] whitespace-pre-line pb-6 text-[15px] leading-[1.7] text-[#8A979E] lg:pb-[30px] lg:text-[17px] lg:leading-[27px]">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
