const WORDS = [
  "Desain Kemasan",
  "Logo & Identitas",
  "Label Produk",
  "Visual Marketplace",
];

function FourPointStar() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="h-4 w-4 shrink-0 text-[#C8F53D] md:h-5 md:w-5"
    >
      <path
        d="M12 0C12.7 7.8 16.2 11.3 24 12C16.2 12.7 12.7 16.2 12 24C11.3 16.2 7.8 12.7 0 12C7.8 11.3 11.3 7.8 12 0Z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function Marquee() {
  const items = [...WORDS, ...WORDS, ...WORDS, ...WORDS];

  return (
    <div
      className="relative overflow-hidden border-y border-[#1D292E] bg-[#080D10] py-7 select-none md:py-9"
      data-testid="marquee"
    >
      <div className="marquee-track flex items-center">
        {items.map((word, i) => {
          const isMuted = i % 2 === 1;
          return (
            <span key={i} className="flex items-center">
              <span
                className={`whitespace-nowrap px-7 text-2xl font-medium tracking-[-0.03em] md:px-10 md:text-[2.15rem] ${
                  isMuted ? "text-[#4B565C]" : "text-[#F3F6F4]"
                }`}
              >
                {word}
              </span>
              <FourPointStar />
            </span>
          );
        })}
      </div>
    </div>
  );
}
