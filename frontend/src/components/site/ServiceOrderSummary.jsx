import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Check } from "lucide-react";
import { waLink } from "../../lib/whatsapp";
import { trackWhatsApp } from "./Analytics";

const parsePrice = (s) => Number(String(s || "").replace(/[^0-9]/g, "")) || 0;
const formatRupiah = (n) => "Rp" + n.toLocaleString("id-ID");

export default function ServiceOrderSummary({ service, whatsappNumber }) {
  const packages = useMemo(() => service.pricing || [], [service.pricing]);
  const addons = useMemo(() => service.addons || [], [service.addons]);
  const [pkgIndex, setPkgIndex] = useState(0);
  const [selectedAddons, setSelectedAddons] = useState([]);

  const toggleAddon = (i) =>
    setSelectedAddons((prev) =>
      prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]
    );

  const pkg = packages[pkgIndex];
  const addonsTotal = selectedAddons.reduce(
    (sum, i) => sum + parsePrice(addons[i]?.price),
    0
  );
  const total = parsePrice(pkg?.price) + addonsTotal;

  const message = useMemo(() => {
    const lines = [
      "Halo Veyora Creative Studio,",
      "",
      `Saya ingin memesan layanan *${service.title}* dengan konfigurasi berikut:`,
      "",
    ];
    if (pkg) lines.push(`• Paket: ${pkg.name} (${pkg.price})`);
    if (selectedAddons.length) {
      lines.push("• Add-ons:");
      selectedAddons.forEach((i) =>
        lines.push(`   - ${addons[i].name} (${addons[i].price})`)
      );
    }
    lines.push("", `*Estimasi Total: ${formatRupiah(total)}*`, "");
    lines.push(
      "Mohon dibantu info mengenai proses dan langkah selanjutnya. Terima kasih."
    );
    return lines.join("\n");
  }, [service.title, pkg, selectedAddons, addons, total]);

  const href = waLink(whatsappNumber, message);

  return (
    <>
      <div id="order-summary" className="scroll-mt-28">
        {/* Main Order Card */}
        <div
          data-testid="order-summary-card"
          className="rounded-3xl border border-[#1B252A] bg-[#0D1317] p-6 sm:p-7"
        >
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#C8F53D]">
            Susun Pesananmu
          </p>
          <h2 className="mt-2.5 text-lg font-semibold leading-snug tracking-[-0.02em] text-white sm:text-xl">
            Mulai dari yang kamu butuhkan.
          </h2>

          {/* Package Selector Rows */}
          {packages.length > 0 && (
            <div className="mt-5 space-y-2">
              {packages.map((p, i) => {
                const isSelected = pkgIndex === i;
                return (
                  <button
                    key={i}
                    type="button"
                    data-testid={`pkg-tab-${i}`}
                    aria-pressed={isSelected}
                    onClick={() => setPkgIndex(i)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-all ${
                      isSelected
                        ? "border-[#2F3E46] bg-[#141D22] text-white"
                        : "border-[#1A2429] bg-[#0A0F12] text-[#8A979E] hover:border-[#26333A] hover:text-white"
                    }`}
                  >
                    <span className="truncate">{p.name}</span>
                    {isSelected && (
                      <Check
                        className="h-4 w-4 shrink-0 text-white"
                        strokeWidth={2.4}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Selected Package Breakdown */}
          {pkg && (
            <motion.div
              key={pkgIndex}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
              className="mt-6"
            >
              {/* Desktop: Package Name + Price Row */}
              <div className="hidden items-baseline justify-between gap-3 lg:flex">
                <span className="text-base font-semibold text-white">
                  {pkg.name}
                </span>
                <span className="text-xl font-bold tracking-tight text-white">
                  {pkg.price}
                </span>
              </div>

              {/* Mobile: Large Price */}
              <div className="lg:hidden">
                <p className="text-3xl font-bold tracking-tight text-white">
                  {pkg.price}
                </p>
              </div>

              {pkg.description && (
                <p className="mt-2 text-xs leading-relaxed text-[#7E8C92] sm:text-sm">
                  {pkg.description}
                </p>
              )}

              <div className="my-5 border-t border-[#1A2429]" />

              {/* Deliverables */}
              {(pkg.features || []).length > 0 && (
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#6E7C82]">
                    Yang Kamu Dapat
                  </p>
                  <ul className="mt-3 space-y-2.5">
                    {pkg.features.map((f, j) => (
                      <li
                        key={j}
                        className="flex items-start gap-2.5 text-sm text-[#DCE5E7]"
                      >
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#C8F53D]"
                          strokeWidth={2.5}
                        />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.div>
          )}

          {/* Optional Add-ons */}
          {addons.length > 0 && (
            <div className="mt-6 border-t border-[#1A2429] pt-5">
              <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#6E7C82]">
                Tambahan Opsional
              </p>
              <div className="mt-3 space-y-2">
                {addons.map((a, i) => {
                  const checked = selectedAddons.includes(i);
                  return (
                    <button
                      key={i}
                      type="button"
                      data-testid={`addon-${i}`}
                      aria-pressed={checked}
                      onClick={() => toggleAddon(i)}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                        checked
                          ? "border-[#C8F53D]/70 bg-[#C8F53D]/10"
                          : "border-[#1A2429] bg-[#0A0F12] hover:border-[#2B3840]"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`grid h-4 w-4 shrink-0 place-items-center rounded border ${
                            checked
                              ? "border-[#C8F53D] bg-[#C8F53D]"
                              : "border-[#36444B]"
                          }`}
                        >
                          {checked && (
                            <Check
                              className="h-3 w-3 text-[#080D10]"
                              strokeWidth={3}
                            />
                          )}
                        </span>
                        <span className="truncate text-xs text-[#DCE5E7] sm:text-sm">
                          {a.name}
                        </span>
                      </span>
                      <span className="shrink-0 text-xs font-medium text-white">
                        {a.price}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Estimated Time */}
          {service.estimated_time && (
            <div className="mt-5 border-t border-[#1A2429] pt-4">
              <div className="flex flex-col gap-1 lg:flex-row lg:items-center lg:justify-between">
                <span className="text-xs text-[#7E8C92]">
                  Estimasi pengerjaan
                </span>
                <span className="text-sm font-semibold text-white">
                  {service.estimated_time}
                </span>
              </div>
            </div>
          )}

          {/* Desktop Total & Primary CTA */}
          <div className="mt-5 hidden border-t border-[#1A2429] pt-5 lg:block">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-xs text-[#7E8C92]">Estimasi total</span>
              <span
                data-testid="order-total"
                className="text-2xl font-bold tracking-tight text-white"
              >
                {formatRupiah(total)}
              </span>
            </div>

            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              onClick={() => trackWhatsApp(`service-config:${service.slug}`)}
              data-analytics="whatsapp"
              data-testid="continue-whatsapp"
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#C8F53D] px-6 py-3.5 text-sm font-semibold text-[#080D10] transition-transform hover:scale-[1.01] hover:bg-[#d2fa52]"
            >
              Lanjutkan via WhatsApp
              <ArrowUpRight className="h-4 w-4" strokeWidth={2.3} />
            </a>
          </div>

          <p className="mt-4 text-center text-[11px] text-[#6E7C82]">
            Gratis konsultasi &nbsp;·&nbsp; Tanpa komitmen
          </p>
        </div>

        {/* Helper Note Below Card */}
        <div className="mt-6 px-1">
          <p className="text-sm font-semibold text-white">
            Belum yakin pilih paket?
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-[#7E8C92]">
            Ceritakan dulu kebutuhanmu. Kami bantu arahkan sebelum kamu memesan.
          </p>
        </div>
      </div>

      {/* ================= MOBILE FLOATING BOTTOM BAR (< lg) ================= */}
      <div
        data-testid="mobile-order-bar"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#1A2429] bg-[#0B1014]/95 px-5 py-3.5 pb-[max(0.9rem,env(safe-area-inset-bottom))] backdrop-blur-xl lg:hidden"
      >
        <div className="mx-auto flex max-w-lg items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[11px] text-[#7E8C92]">Estimasi total</p>
            <p className="mt-0.5 truncate text-xl font-bold leading-none tracking-tight text-white">
              {formatRupiah(total)}
            </p>
          </div>
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            onClick={() =>
              trackWhatsApp(`service-config-mobile:${service.slug}`)
            }
            data-analytics="whatsapp"
            data-testid="continue-whatsapp-mobile"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#C8F53D] px-7 py-3.5 text-sm font-semibold text-[#080D10] shadow-[0_8px_24px_rgba(200,245,61,0.22)] transition-transform active:scale-95"
          >
            Lanjutkan
            <ArrowUpRight className="h-4 w-4" strokeWidth={2.3} />
          </a>
        </div>
      </div>
    </>
  );
}
