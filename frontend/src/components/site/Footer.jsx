const HEAD = "font-['Outfit',sans-serif]";
const BODY = "font-['DM_Sans',sans-serif]";

// TODO: sesuaikan href dengan id section dan kontak yang sudah ada di project
const COLUMNS = [
  {
    title: "NAVIGASI",
    links: [
      { label: "Home", href: "#" },
      { label: "Layanan", href: "#layanan" },
      { label: "Karya", href: "#portfolio" },
      { label: "Proses", href: "#proses" },
      { label: "FAQ", href: "#faq" },
    ],
  },
  {
    title: "LAYANAN",
    links: [
      { label: "Desain Kemasan", href: "#layanan" },
      { label: "Logo & Identitas", href: "#layanan" },
      { label: "Visual Marketplace", href: "#layanan" },
      { label: "Konten Sosial Media", href: "#layanan" },
      { label: "Siap Cetak & Digital", href: "#layanan" },
    ],
  },
  {
    title: "HUBUNGI KAMI",
    links: [
      { label: "WhatsApp", href: "https://wa.me/", external: true },
      { label: "Instagram", href: "https://instagram.com/", external: true },
      { label: "Email", href: "mailto:hello@example.com" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="bg-[#080D10]">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-12 px-5 pb-8 pt-16 sm:px-8 lg:gap-16 lg:p-[72px]">
        <div className="flex flex-col gap-12 lg:flex-row lg:justify-between">
          <div className="flex max-w-[360px] flex-col gap-5">
            <div className="flex flex-col gap-[3px] whitespace-nowrap">
              <p className={`${HEAD} text-2xl font-semibold tracking-[0.22em] text-[#F3F6F4]`}>VEYORA</p>
              <p className={`${BODY} text-[10px] tracking-[0.34em] text-[#8A979E]`}>CREATIVE STUDIO</p>
            </div>
            <p className={`${BODY} max-w-[320px] text-[15px] leading-6 text-[#8A979E]`}>
              Partner kreatif untuk UMKM dan brand lokal: kemasan, logo, dan visual yang menumbuhkan kepercayaan
              pelanggan.
            </p>
          </div>

          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:flex lg:gap-12"
          >
            {COLUMNS.map((col) => (
              <div key={col.title} className={`${BODY} flex flex-col gap-[18px] lg:w-[200px]`}>
                <p className="text-xs font-medium tracking-[0.14em] text-[#4B5860]">{col.title}</p>
                {col.links.map((l) => (
                  <a
                    key={l.label}
                    href={l.href}
                    {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="text-[15px] font-medium text-[#8A979E] transition-colors hover:text-[#F3F6F4]"
                  >
                    {l.label}
                  </a>
                ))}
              </div>
            ))}
          </nav>
        </div>

        <div
          aria-hidden="true"
          className={`${HEAD} h-[0.62em] w-full select-none overflow-hidden whitespace-nowrap text-[length:clamp(56px,23vw,352px)] font-semibold leading-none tracking-[-0.04em] text-[#141C21]`}
        >
          VEYORA
        </div>

        <div
          className={`${BODY} flex flex-col gap-2 text-[13px] text-[#4B5860] sm:flex-row sm:items-center sm:justify-between`}
        >
          <p>© 2026 Veyora Creative Studio. Semua hak dilindungi.</p>
          <p>Dibuat dengan sepenuh hati untuk brand lokal.</p>
        </div>
      </div>
    </footer>
  );
}
