import { useMemo, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { useContent } from "../../context/ContentContext";
import PortfolioDrawer from "../site/PortfolioDrawer";

const INITIAL_VISIBLE = 8;

const FALLBACK_THEMES = [
  { bg: "bg-[#C8F53D]", text: "text-[#080D10]", btn: "bg-white text-[#080D10]" },
  { bg: "bg-[#19212C]", text: "text-[#F3F6F4]", btn: "bg-white text-[#080D10]" },
  { bg: "bg-[#F3F5F4]", text: "text-[#080D10]", btn: "bg-[#080D10] text-white" },
  { bg: "bg-[#152418]", text: "text-[#C8F53D]", btn: "bg-white text-[#080D10]" },
  { bg: "bg-[#261F19]", text: "text-[#F3F6F4]", btn: "bg-white text-[#080D10]" },
  { bg: "bg-[#212E19]", text: "text-[#C8F53D]", btn: "bg-white text-[#080D10]" },
  { bg: "bg-[#13191E]", text: "text-[#C8F53D]", btn: "bg-white text-[#080D10]" },
  { bg: "bg-[#241B27]", text: "text-[#F3F6F4]", btn: "bg-white text-[#080D10]" },
];

export default function Portfolio() {
  const { portfolio = [], loading } = useContent();
  const [category, setCategory] = useState("Semua");
  const [selected, setSelected] = useState(null);
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);

  const categories = useMemo(
    () => [
      "Semua",
      ...new Set(portfolio.map((item) => item.category).filter(Boolean)),
    ],
    [portfolio]
  );

  const filtered = useMemo(
    () =>
      category === "Semua"
        ? portfolio
        : portfolio.filter((item) => item.category === category),
    [portfolio, category]
  );

  const visibleItems = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  const handleCategoryChange = (nextCategory) => {
    setCategory(nextCategory);
    setVisibleCount(INITIAL_VISIBLE);
  };

  const handleShowAll = () => {
    setCategory("Semua");
    setVisibleCount(portfolio.length || INITIAL_VISIBLE);
  };

  return (
    <section
      id="portfolio"
      data-testid="portfolio-section"
      className="section-pad bg-[#080D10] text-white"
    >
      <div className="veyora-container">
        {/* Header */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2.5 rounded-full border border-[#1D292E] bg-[#0D1317] px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#8A979E]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C8F53D]" />
              Portfolio &amp; Hasil Karya
            </div>

            <h2 className="mt-6 text-[clamp(2rem,4.5vw,3.35rem)] font-semibold leading-[1.1] tracking-[-0.035em] text-white">
              Karya yang{" "}
              <span className="font-editorial font-normal italic text-[#C8F53D]">
                pernah kami bantu
              </span>
            </h2>
          </div>

          {portfolio.length > 0 && (
            <button
              type="button"
              onClick={handleShowAll}
              className="inline-flex w-fit items-center gap-2.5 rounded-full border border-[#1D292E] bg-[#0D1317] px-5 py-2.5 text-xs font-medium text-[#DCE5E7] transition-colors hover:border-[#2F3E46] hover:text-white"
            >
              Lihat semua karya
              <ArrowRight className="h-3.5 w-3.5 text-[#8A979E]" />
            </button>
          )}
        </div>

        {/* Category Filter Tabs */}
        {portfolio.length > 0 && (
          <div
            className="mt-8 flex gap-2.5 overflow-x-auto pb-2"
            aria-label="Filter kategori portofolio"
          >
            {categories.map((item) => {
              const isActive = category === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => handleCategoryChange(item)}
                  aria-pressed={isActive}
                  className={`min-h-10 shrink-0 rounded-full border px-5 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F53D] ${
                    isActive
                      ? "border-white bg-white text-[#080D10]"
                      : "border-[#1D292E] bg-transparent text-[#8A979E] hover:border-[#2F3E46] hover:text-white"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        )}

        {/* Portfolio Grid */}
        {loading ? (
          <p className="py-12 text-sm text-[#8A979E]">Memuat karya…</p>
        ) : filtered.length === 0 ? (
          <p className="mt-8 rounded-2xl border border-[#1D292E] px-6 py-10 text-sm text-[#8A979E]">
            Belum ada karya untuk ditampilkan.
          </p>
        ) : (
          <>
            <div className="mt-8 grid grid-cols-1 gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
              {visibleItems.map((item, index) => {
                const image = item.thumbnail || item.cover_image || item.image;
                const title = item.project_name || item.title;
                const meta = [item.client_name, item.category]
                  .filter(Boolean)
                  .join(" · ");
                const theme = FALLBACK_THEMES[index % FALLBACK_THEMES.length];

                return (
                  <button
                    key={item.id || item._id || item.slug || `${title}-${index}`}
                    type="button"
                    onClick={() => setSelected(item)}
                    aria-label={`Lihat detail proyek ${title}`}
                    className="group min-w-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F53D] focus-visible:ring-offset-4 focus-visible:ring-offset-[#080D10]"
                  >
                    <div
                      className={`relative aspect-[0.86] overflow-hidden rounded-[1.25rem] border border-[#192328] ${
                        image ? "bg-[#11191D]" : theme.bg
                      }`}
                    >
                      {image ? (
                        <img
                          src={image}
                          alt={title || ""}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center p-6 text-center">
                          <span
                            className={`max-w-[10ch] text-2xl font-semibold leading-tight tracking-[-0.03em] sm:text-[1.7rem] ${theme.text}`}
                          >
                            {title}
                          </span>
                        </div>
                      )}

                      {/* Top-left Category Badge */}
                      {item.category && (
                        <span className="absolute left-3.5 top-3.5 rounded-full bg-[#080D10]/85 px-3 py-1 text-[11px] font-medium text-[#DCE5E7] backdrop-blur-sm">
                          {item.category}
                        </span>
                      )}

                      {/* Bottom-right Circle Arrow Button */}
                      <span
                        className={`absolute bottom-3.5 right-3.5 grid h-9 w-9 place-items-center rounded-full shadow-md transition-transform duration-300 group-hover:rotate-45 ${
                          image ? "bg-white text-[#080D10]" : theme.btn
                        }`}
                      >
                        <ArrowUpRight className="h-4 w-4" strokeWidth={2.2} />
                      </span>
                    </div>

                    {/* Title & Client Meta Below Card */}
                    <div className="mt-3.5 min-w-0">
                      <h3 className="truncate text-[17px] font-medium tracking-[-0.015em] text-white transition-colors group-hover:text-[#C8F53D]">
                        {title}
                      </h3>
                      {meta && (
                        <p className="mt-1 truncate text-xs text-[#6E7C82]">
                          {meta}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Bottom Load More Button */}
            {hasMore && (
              <div className="mt-12 flex justify-center">
                <button
                  type="button"
                  onClick={() =>
                    setVisibleCount((prev) => prev + INITIAL_VISIBLE)
                  }
                  className="inline-flex items-center gap-2 rounded-full border border-[#1D292E] bg-[#0D1317] px-6 py-3 text-xs font-medium text-white transition-colors hover:border-[#2F3E46] hover:bg-[#131B20]"
                >
                  Muat lebih banyak
                  <ArrowDown className="h-3.5 w-3.5 text-[#8A979E]" />
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <PortfolioDrawer
        item={selected}
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      />
    </section>
  );
}
