import { Link } from "react-router-dom";
import { useContent } from "../../context/ContentContext";
import { waLink } from "../../lib/whatsapp";
import { trackWhatsApp } from "./Analytics";

const NAV = [
  { label: "Beranda", to: "/" },
  { label: "Layanan", to: "/#services" },
  { label: "Portofolio", to: "/#portfolio" },
  { label: "Proses", to: "/#process" },
  { label: "FAQ", to: "/#faq" },
  { label: "Kontak", to: "/#contact" },
];

const SOCIALS = [
  { key: "instagram", label: "Instagram", base: "https://instagram.com/" },
  { key: "tiktok", label: "TikTok", base: "https://www.tiktok.com/@" },
  { key: "behance", label: "Behance", base: "https://www.behance.net/" },
  { key: "linkedin", label: "LinkedIn", base: "https://www.linkedin.com/in/" },
];

const socialUrl = (base, raw) => {
  const value = String(raw || "").trim();
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) return value;
  if (/^(www\.|[a-z0-9-]+\.[a-z]{2,}\/)/i.test(value)) return `https://${value}`;
  return base + value.replace(/^@/, "");
};

const linkClass = "text-[15px] font-medium text-[#8A979E] transition-colors hover:text-[#F3F6F4]";

export default function Footer() {
  const { settings, services = [] } = useContent();
  const social = settings?.social_links || {};
  const socialLinks = SOCIALS.map((s) => ({ label: s.label, href: socialUrl(s.base, social[s.key]) })).filter(
    (s) => s.href
  );
  const businessName = settings?.business_name || "Veyora Creative Studio";
  const about =
    settings?.footer_info ||
    settings?.tagline ||
    "Partner kreatif untuk UMKM dan brand lokal: kemasan, logo, dan visual yang menumbuhkan kepercayaan pelanggan.";

  return (
    <footer data-testid="footer" className="bg-[#080D10]">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-12 px-5 pb-8 pt-16 sm:px-8 lg:gap-16 lg:p-[72px]">
        <div className="flex flex-col gap-12 lg:flex-row lg:justify-between">
          <div className="flex max-w-[360px] flex-col gap-5">
            <div className="flex flex-col gap-[3px] whitespace-nowrap">
              <p className="font-head text-2xl font-semibold tracking-[0.22em] text-[#F3F6F4]">VEYORA</p>
              <p className="font-body text-[10px] tracking-[0.34em] text-[#8A979E]">CREATIVE STUDIO</p>
            </div>
            <p className="font-body max-w-[320px] whitespace-pre-line text-[15px] leading-6 text-[#8A979E]">{about}</p>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:flex lg:gap-12">
            <div className="font-body flex flex-col gap-[18px] lg:w-[200px]">
              <p className="text-xs font-medium tracking-[0.14em] text-[#4B5860]">NAVIGASI</p>
              {NAV.map((item) => (
                <Link key={item.label} to={item.to} className={linkClass}>
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="font-body flex flex-col gap-[18px] lg:w-[200px]">
              <p className="text-xs font-medium tracking-[0.14em] text-[#4B5860]">LAYANAN</p>
              {services.length > 0 ? (
                services.slice(0, 6).map((s) => (
                  <Link key={s.id || s.slug} to={`/services/${s.slug}`} className={linkClass}>
                    {s.title}
                  </Link>
                ))
              ) : (
                <Link to="/#services" className={linkClass}>
                  Lihat layanan
                </Link>
              )}
            </div>

            <div className="font-body flex flex-col gap-[18px] lg:w-[200px]">
              <p className="text-xs font-medium tracking-[0.14em] text-[#4B5860]">HUBUNGI KAMI</p>
              <a
                href={waLink(settings?.whatsapp_number)}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackWhatsApp("footer")}
                data-analytics="whatsapp"
                className={linkClass}
              >
                WhatsApp
              </a>
              {socialLinks.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className={linkClass}>
                  {s.label}
                </a>
              ))}
            </div>
          </nav>
        </div>

        <div
          aria-hidden="true"
          className="font-head h-[0.62em] w-full select-none overflow-hidden whitespace-nowrap text-[length:clamp(56px,23vw,352px)] font-semibold leading-none tracking-[-0.04em] text-[#141C21]"
        >
          VEYORA
        </div>

        <div className="font-body flex flex-col gap-2 text-[13px] text-[#4B5860] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {businessName}. Semua hak dilindungi.
          </p>
          {settings?.tagline && <p>{settings.tagline}</p>}
        </div>
      </div>
    </footer>
  );
}
