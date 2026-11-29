import { Link } from "react-router-dom";
import { Instagram, Linkedin, MessageCircle } from "lucide-react";
import { useContent } from "../../context/ContentContext";
import { waLink } from "../../lib/whatsapp";

export default function Footer() {
  const { settings, services } = useContent();
  const social = settings?.social_links || {};

  return (
    <footer id="contact" data-testid="footer" className="border-t border-[#1D292E] bg-[#080D10]">
      <div className="veyora-container py-16 md:py-20">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[1.15fr_1.4fr_.8fr] md:gap-8 lg:gap-14">
          <div className="md:col-span-1">
            <div className="flex flex-col leading-none mb-5">
              <span className="font-head font-bold text-xl tracking-[0.18em] text-white">VEYORA</span>
              <span className="font-body text-[10px] uppercase tracking-[0.35em] text-[#8A979E] mt-1">
                Creative Studio
              </span>
            </div>
            <p className="font-body text-sm text-[#8A979E] leading-relaxed max-w-xs">
              {settings?.footer_info}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-5">
            <div>
              <h4 className="font-head text-white text-sm mb-5 uppercase tracking-wider">Navigasi</h4>
              <ul className="space-y-3 font-body text-sm text-[#8A979E]">
                <li><Link to="/" className="hover:text-[#C8F53D] transition-colors">Beranda</Link></li>
                <li><Link to="/#services" className="hover:text-[#C8F53D] transition-colors">Layanan</Link></li>
                <li><Link to="/#portfolio" className="hover:text-[#C8F53D] transition-colors">Portofolio</Link></li>
                <li><Link to="/#faq" className="hover:text-[#C8F53D] transition-colors">FAQ</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-head text-white text-sm mb-5 uppercase tracking-wider">Layanan</h4>
              <ul className="space-y-3 font-body text-sm text-[#8A979E]">
              {(services || []).slice(0, 5).map((s) => (
                <li key={s.id}>
                  <Link to={`/services/${s.slug}`} className="hover:text-[#C8F53D] transition-colors">
                    {s.title}
                  </Link>
                </li>
              ))}
              </ul>
            </div>
          </div>
          <div>
            <h4 className="font-head text-white text-sm mb-5 uppercase tracking-wider">Hubungi Kami</h4>
            <a
              href={waLink(settings?.whatsapp_number)}
              target="_blank"
              rel="noreferrer"
              data-testid="footer-whatsapp"
              className="inline-flex items-center gap-2 font-body text-sm text-white hover:text-[#DCE5E7] transition-colors mb-5"
            >
              <MessageCircle className="w-4 h-4" /> +{settings?.whatsapp_number}
            </a>
            <div className="flex items-center gap-3 mt-2">
              {social.instagram && (
                <a href={social.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"
                   className="w-10 h-10 rounded-full border border-[#1D292E] grid place-items-center text-[#8A979E] hover:text-white hover:border-[#3a3e45] transition-colors">
                  <Instagram className="w-4 h-4" />
                </a>
              )}
              {social.linkedin && (
                <a href={social.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"
                   className="w-10 h-10 rounded-full border border-[#1D292E] grid place-items-center text-[#8A979E] hover:text-white hover:border-[#3a3e45] transition-colors">
                  <Linkedin className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        </div>

        <div aria-hidden="true" className="mt-20 overflow-hidden whitespace-nowrap font-head text-[clamp(4rem,17vw,15rem)] font-semibold leading-[.72] tracking-[-.09em] text-[#11191D]">VEYORA</div>

        <div className="mt-10 border-t border-[#1D292E] pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="font-body text-xs text-[#8A979E]">
            © {new Date().getFullYear()} {settings?.business_name}. Semua hak dilindungi.
          </p>
          <p className="font-body text-xs text-[#8A979E]">
            Dibuat dengan sepenuh hati untuk brand lokal.
          </p>
        </div>
      </div>
    </footer>
  );
}
