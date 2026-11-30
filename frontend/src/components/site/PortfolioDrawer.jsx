import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Share,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useContent } from "../../context/ContentContext";

function useIsMobile(breakpoint = 768) {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < breakpoint : false
  );

  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${breakpoint - 1}px)`);
    const update = (e) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [breakpoint]);

  return isMobile;
}

export default function PortfolioDrawer({ item, open, onOpenChange }) {
  const [activeImage, setActiveImage] = useState(0);
  const [currentItem, setCurrentItem] = useState(item);
  const drawerRef = useRef(null);
  const closeRef = useRef(null);
  const scrollContainerRef = useRef(null);
  const isMobile = useIsMobile();
  const { services = [], portfolio = [] } = useContent();

  useEffect(() => {
    if (item) {
      setCurrentItem(item);
      setActiveImage(0);
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = 0;
      }
    }
  }, [item]);

  const activeData = item || currentItem;

  const images = useMemo(() => {
    if (!activeData) return [];
    return [
      ...new Set(
        [
          activeData.thumbnail,
          activeData.cover_image,
          activeData.image,
          ...(activeData.gallery || []),
          ...(activeData.images || []),
        ].filter((img) => typeof img === "string" && img.trim())
      ),
    ];
  }, [activeData]);

  const currentIndex = useMemo(() => {
    if (!activeData || !portfolio.length) return -1;
    return portfolio.findIndex(
      (p) =>
        (p.id && p.id === activeData.id) ||
        (p._id && p._id === activeData._id) ||
        (p.slug && p.slug === activeData.slug) ||
        (p.title && p.title === activeData.title)
    );
  }, [activeData, portfolio]);

  const handleNavigateProject = (direction) => {
    if (portfolio.length <= 1 || currentIndex === -1) return;
    const nextIndex =
      (currentIndex + direction + portfolio.length) % portfolio.length;
    setCurrentItem(portfolio[nextIndex]);
    setActiveImage(0);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  };

  useEffect(() => {
    if (!open) return undefined;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const previousFocus = document.activeElement;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const focusTimer = setTimeout(() => closeRef.current?.focus(), 60);

    const onKeyDown = (event) => {
      if (event.key === "Escape") onOpenChange(false);
      if (event.key === "ArrowLeft" && portfolio.length > 1) {
        handleNavigateProject(-1);
      }
      if (event.key === "ArrowRight" && portfolio.length > 1) {
        handleNavigateProject(1);
      }
      if (event.key !== "Tab" || !drawerRef.current) return;
      const focusable = [
        ...drawerRef.current.querySelectorAll("a[href], button:not([disabled])"),
      ];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.removeEventListener("keydown", onKeyDown);
      previousFocus?.focus?.();
    };
  }, [open, onOpenChange, currentIndex, portfolio.length]);

  const title = activeData?.project_name || activeData?.title || "";
  const relatedSlugs = [
    ...(activeData?.related_services || []),
    activeData?.related_service,
  ].filter(Boolean);
  const relatedService =
    services.find((s) => relatedSlugs.includes(s.slug)) ||
    services.find(
      (s) => s.category && s.category === activeData?.category
    );
  const serviceUrl = relatedService
    ? `/services/${relatedService.slug}`
    : "/#services";

  const clientName = activeData?.client_name || activeData?.client || "";
  const serviceLabel =
    activeData?.service_type ||
    relatedService?.title ||
    activeData?.category ||
    "";
  const durationLabel = activeData?.duration || activeData?.timeline || "";
  const highlightStat =
    activeData?.highlight_metric ||
    activeData?.result_metric ||
    activeData?.metric ||
    "";
  const highlightDesc =
    activeData?.highlight_description ||
    activeData?.result_summary ||
    activeData?.outcome ||
    "";
  const storyTitle =
    activeData?.story_headline ||
    activeData?.headline ||
    "Cerita di balik pengerjaan proyek ini.";
  const storyBody =
    activeData?.story ||
    activeData?.case_study ||
    activeData?.full_description ||
    "";

  const secondaryShowcaseImage =
    images.length > 1 ? images[images.length - 1] : null;
  const footerMeta = [
    activeData?.project_type || "Contoh Proyek",
    serviceLabel || activeData?.category,
    activeData?.year,
  ]
    .filter(Boolean)
    .join("  /  ");

  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title,
          text: activeData?.overview || activeData?.description || title,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success("Tautan berhasil disalin");
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        toast.error("Tautan belum bisa dibagikan");
      }
    }
  };

  return (
    <AnimatePresence>
      {open && activeData && (
        <div
          data-lenis-prevent
          onWheel={(e) => e.stopPropagation()}
          className="fixed inset-0 z-[60] flex items-end justify-end overflow-hidden md:items-stretch"
          data-testid="portfolio-drawer"
        >
          {/* Smooth Backdrop Fade */}
          <motion.button
            type="button"
            aria-label="Tutup detail portofolio"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed inset-0 cursor-default bg-black/75 backdrop-blur-sm"
            onClick={() => onOpenChange(false)}
          />

          {/* Drawer Sheet (Bottom sheet on mobile, Right slide-in on desktop) */}
          <motion.aside
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="portfolio-drawer-title"
            tabIndex={-1}
            data-lenis-prevent
            initial={isMobile ? { y: "100%" } : { x: "100%" }}
            animate={isMobile ? { y: 0 } : { x: 0 }}
            exit={isMobile ? { y: "100%" } : { x: "100%" }}
            transition={{
              type: "spring",
              damping: 32,
              stiffness: 340,
              mass: 0.85,
            }}
            className="relative z-10 flex h-[92dvh] max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[1.75rem] border-t border-[#1D292E] bg-[#0B1014] text-white shadow-[0_-20px_60px_rgba(0,0,0,0.75)] outline-none md:h-[100dvh] md:max-h-[100dvh] md:w-[min(38rem,52vw)] md:rounded-none md:border-l md:border-t-0 md:shadow-[-24px_0_80px_rgba(0,0,0,0.75)]"
          >
            {/* Mobile Drag Handle Bar */}
            <div className="flex shrink-0 justify-center pt-2.5 pb-1 md:hidden">
              <span className="h-1 w-10 rounded-full bg-[#26333A]" />
            </div>

            {/* Top Navigation Bar */}
            <div className="flex shrink-0 items-center justify-between gap-3 px-5 py-3.5 md:px-7 md:pt-6 md:pb-4">
              <div className="flex items-center gap-3">
                {activeData.category && (
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#1D292E] bg-[#0F151A] px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#DCE5E7]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#C8F53D]" />
                    {activeData.category}
                  </span>
                )}

                {portfolio.length > 0 && currentIndex !== -1 && (
                  <span className="text-xs font-medium tracking-wider text-[#6E7C82]">
                    {String(currentIndex + 1).padStart(2, "0")} /{" "}
                    {String(portfolio.length).padStart(2, "0")}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {portfolio.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleNavigateProject(-1)}
                      aria-label="Proyek sebelumnya"
                      className="grid h-9 w-9 place-items-center rounded-full border border-[#1D292E] bg-[#0F151A] text-[#8A979E] transition-colors hover:border-[#2F3E46] hover:text-white"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavigateProject(1)}
                      aria-label="Proyek berikutnya"
                      className="grid h-9 w-9 place-items-center rounded-full border border-[#1D292E] bg-[#0F151A] text-[#8A979E] transition-colors hover:border-[#2F3E46] hover:text-white"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </>
                )}

                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => onOpenChange(false)}
                  aria-label="Tutup detail portofolio"
                  className="grid h-9 w-9 place-items-center rounded-full border border-[#1D292E] bg-[#0F151A] text-[#DCE5E7] transition-colors hover:border-[#C8F53D] hover:text-[#C8F53D]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div
              ref={scrollContainerRef}
              data-lenis-prevent
              onWheel={(e) => e.stopPropagation()}
              onTouchMove={(e) => e.stopPropagation()}
              tabIndex={0}
              aria-label="Konten proyek"
              style={{ WebkitOverflowScrolling: "touch" }}
              className="min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-y-contain px-5 pb-12 focus-visible:outline-none md:px-7"
            >
              {/* Main Showcase Image */}
              {images.length > 0 && (
                <div>
                  <div className="relative aspect-[1.28] w-full overflow-hidden rounded-2xl border border-[#1B252A] bg-[#11191D] md:aspect-[1.45]">
                    <img
                      src={images[activeImage]}
                      alt={`${title} — gambar ${activeImage + 1}`}
                      className="h-full w-full object-cover transition-opacity duration-300"
                    />

                    {images.length > 1 && (
                      <span className="absolute bottom-3 right-3 rounded-full bg-[#080D10]/85 px-2.5 py-1 text-[10px] font-medium tracking-wider text-[#DCE5E7] backdrop-blur-sm">
                        {String(activeImage + 1).padStart(2, "0")} /{" "}
                        {String(images.length).padStart(2, "0")}
                      </span>
                    )}
                  </div>

                  {/* Thumbnail Strip */}
                  {images.length > 1 && (
                    <div className="mt-3 grid grid-cols-4 gap-2.5">
                      {images.slice(0, 8).map((image, index) => {
                        const isSelected = index === activeImage;
                        return (
                          <button
                            key={`${image}-${index}`}
                            type="button"
                            onClick={() => setActiveImage(index)}
                            aria-label={`Pilih gambar ${index + 1}`}
                            aria-pressed={isSelected}
                            className={`aspect-[1.45] overflow-hidden rounded-xl border-2 transition-all ${
                              isSelected
                                ? "border-[#C8F53D] opacity-100"
                                : "border-transparent opacity-65 hover:opacity-100"
                            }`}
                          >
                            <img
                              src={image}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Title & Overview */}
              <div className="mt-6">
                <h2
                  id="portfolio-drawer-title"
                  className="text-3xl font-bold leading-tight tracking-[-0.03em] text-white md:text-[2.25rem]"
                >
                  {title}
                </h2>

                {(activeData.overview || activeData.description) && (
                  <p className="mt-3 text-sm leading-relaxed text-[#8A979E] md:text-[15px]">
                    {activeData.overview || activeData.description}
                  </p>
                )}
              </div>

              {/* Project Metadata (Klien, Layanan, Durasi) */}
              {(clientName || serviceLabel || durationLabel) && (
                <>
                  {/* Mobile Card Layout */}
                  <div className="mt-6 space-y-3.5 rounded-2xl border border-[#182227] bg-[#0F151A] p-5 md:hidden">
                    {clientName && (
                      <div className="grid grid-cols-[5.5rem_1fr] items-baseline gap-2">
                        <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#6E7C82]">
                          Klien
                        </span>
                        <span className="text-sm font-semibold text-white">
                          {clientName}
                        </span>
                      </div>
                    )}
                    {serviceLabel && (
                      <div className="grid grid-cols-[5.5rem_1fr] items-baseline gap-2">
                        <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#6E7C82]">
                          Layanan
                        </span>
                        <span className="text-sm font-semibold text-white">
                          {serviceLabel}
                        </span>
                      </div>
                    )}
                    {durationLabel && (
                      <div className="grid grid-cols-[5.5rem_1fr] items-baseline gap-2">
                        <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#6E7C82]">
                          Durasi
                        </span>
                        <span className="text-sm font-semibold text-white">
                          {durationLabel}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Desktop 3-Column Row */}
                  <div className="mt-7 hidden grid-cols-3 gap-4 border-y border-[#1A2429] py-5 md:grid">
                    {clientName && (
                      <div>
                        <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#6E7C82]">
                          Klien
                        </p>
                        <p className="mt-1.5 text-sm font-semibold text-white">
                          {clientName}
                        </p>
                      </div>
                    )}
                    {serviceLabel && (
                      <div>
                        <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#6E7C82]">
                          Layanan
                        </p>
                        <p className="mt-1.5 text-sm font-semibold text-white">
                          {serviceLabel}
                        </p>
                      </div>
                    )}
                    {durationLabel && (
                      <div>
                        <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#6E7C82]">
                          Durasi
                        </p>
                        <p className="mt-1.5 text-sm font-semibold text-white">
                          {durationLabel}
                        </p>
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* Highlight Metric Card (if available in CMS) */}
              {(highlightStat || highlightDesc) && (
                <div className="mt-6 flex flex-col justify-between gap-2.5 rounded-2xl border border-[#182227] bg-[#0F151A] p-5 sm:flex-row sm:items-center sm:gap-6">
                  {highlightStat && (
                    <span className="shrink-0 text-2xl font-bold tracking-tight text-[#C8F53D] md:text-[1.75rem]">
                      {highlightStat}
                    </span>
                  )}
                  {highlightDesc && (
                    <p className="text-xs leading-relaxed text-[#8A979E]">
                      {highlightDesc}
                    </p>
                  )}
                </div>
              )}

              {/* Case Study / Cerita Singkat */}
              {(storyBody || activeData.challenge || activeData.solution) && (
                <div className="mt-7 space-y-5">
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#C8F53D]">
                      Cerita Singkat
                    </p>
                    <h3 className="mt-2 text-lg font-semibold leading-snug text-white md:text-xl">
                      {storyTitle}
                    </h3>
                    {storyBody && (
                      <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-[#8A979E]">
                        {storyBody}
                      </p>
                    )}
                  </div>

                  {(activeData.challenge || activeData.solution) && (
                    <div className="grid gap-4 rounded-2xl border border-[#182227] bg-[#0F151A] p-5 sm:grid-cols-2">
                      {activeData.challenge && (
                        <div>
                          <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#6E7C82]">
                            Tantangan
                          </p>
                          <p className="mt-1.5 text-xs leading-relaxed text-[#DCE5E7] sm:text-sm">
                            {activeData.challenge}
                          </p>
                        </div>
                      )}
                      {activeData.solution && (
                        <div>
                          <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#6E7C82]">
                            Solusi
                          </p>
                          <p className="mt-1.5 text-xs leading-relaxed text-[#DCE5E7] sm:text-sm">
                            {activeData.solution}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Deliverables / Yang Kami Kerjakan */}
              {Array.isArray(activeData.deliverables) &&
                activeData.deliverables.length > 0 && (
                  <div className="mt-7">
                    <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#C8F53D]">
                      Yang Kami Kerjakan
                    </p>
                    <ul className="mt-3.5 space-y-3">
                      {activeData.deliverables.map((detail, index) => (
                        <li
                          key={`${detail}-${index}`}
                          className="flex items-start gap-3 text-sm leading-relaxed text-[#DCE5E7]"
                        >
                          <Check
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#C8F53D]"
                            strokeWidth={2.5}
                          />
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

              {/* Secondary Bottom Showcase Image */}
              {secondaryShowcaseImage && (
                <div className="mt-8 overflow-hidden rounded-2xl border border-[#1B252A] bg-[#11191D]">
                  <img
                    src={secondaryShowcaseImage}
                    alt={`${title} — detail hasil`}
                    loading="lazy"
                    className="aspect-[1.3] w-full object-cover"
                  />
                </div>
              )}

              {/* Footer Metadata Tag */}
              {footerMeta && (
                <p className="mt-6 text-[10px] font-medium uppercase tracking-[0.18em] text-[#56646A]">
                  {footerMeta}
                </p>
              )}
            </div>

            {/* Sticky Bottom CTA Bar */}
            <div className="shrink-0 border-t border-[#182227] bg-[#0E1418]/95 px-5 py-3.5 pb-[max(0.9rem,env(safe-area-inset-bottom))] backdrop-blur-xl md:px-7 md:py-4">
              <p className="mb-2.5 text-[11px] text-[#7E8C92]">
                Tertarik dengan proyek seperti ini?
              </p>
              <div className="flex items-center gap-3">
                <Link
                  to={serviceUrl}
                  onClick={() => onOpenChange(false)}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#C8F53D] px-6 py-3.5 text-xs font-semibold text-[#080D10] transition-transform hover:scale-[1.01] active:scale-95 sm:text-sm"
                >
                  Pesan layanan serupa
                  <ArrowUpRight className="h-4 w-4" strokeWidth={2.3} />
                </Link>

                <button
                  type="button"
                  onClick={share}
                  aria-label="Bagikan proyek"
                  className="inline-flex h-12 w-12 shrink-0 items-center justify-center gap-2 rounded-full border border-[#243138] bg-[#12191E] text-xs font-medium text-[#DCE5E7] transition-colors hover:border-[#364650] hover:text-white md:w-auto md:px-5"
                >
                  <Share className="h-4 w-4 md:hidden" />
                  <span className="hidden md:inline">Bagikan</span>
                  <ArrowRight className="hidden h-3.5 w-3.5 text-[#8A979E] md:inline" />
                </button>
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
