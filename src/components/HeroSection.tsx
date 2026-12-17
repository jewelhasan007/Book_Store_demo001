import React, { useState } from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import { HERO_IMAGE } from '../data/books';
import { Book } from '../types/book';

interface HeroSectionProps {
  featuredBook: Book;
  onBrowseCatalog: () => void;
  onOpenFeaturedBook: (book: Book) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  featuredBook,
  onBrowseCatalog,
  onOpenFeaturedBook,
}) => {
  const [heroImgError, setHeroImgError] = useState(false);

  return (
    <section id="top" className="border-b border-[#E5E3DD]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Editorial Copy Column */}
          <div className="lg:col-span-5 flex flex-col justify-between py-2">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#575652] mb-5">
                <span>Independent Bookshop</span>
                <span aria-hidden="true">·</span>
                <span>Winter Editions</span>
              </div>

              <h1 className="font-serif text-[clamp(2.25rem,3.8vw,3.4rem)] leading-[1.08] font-medium tracking-tight text-[#141413] text-balance">
                Books bound to outlast the season.
              </h1>

              <p className="mt-5 text-[15px] sm:text-base leading-relaxed text-[#575652] max-w-[46ch]">
                Curated architectural monographs, contemporary literary fiction, and typographic pressworks selected for readers who value permanence in paper and print.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onBrowseCatalog}
                  className="inline-flex items-center gap-2.5 px-6 py-3 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Browse Catalog</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onOpenFeaturedBook(featuredBook)}
                  className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-[#141413] hover:text-[#1B4332] transition-colors whitespace-nowrap shrink-0 cursor-pointer underline underline-offset-4 decoration-[#D4D1C8] hover:decoration-[#1B4332]"
                >
                  <span>Read Featured: {featuredBook.title}</span>
                </button>
              </div>
            </div>

            {/* Quiet Unboxed Editorial Note */}
            <div className="mt-10 pt-6 border-t border-[#E5E3DD] grid grid-cols-3 gap-4">
              <div>
                <p className="font-mono text-sm font-medium tabular-nums text-[#141413]">$75+</p>
                <p className="text-xs text-[#575652] mt-1">Complimentary dispatch</p>
              </div>
              <div>
                <p className="font-mono text-sm font-medium tabular-nums text-[#141413]">Smyth-Sewn</p>
                <p className="text-xs text-[#575652] mt-1">Archival bindings</p>
              </div>
              <div>
                <p className="font-mono text-sm font-medium tabular-nums text-[#141413]">Same Day</p>
                <p className="text-xs text-[#575652] mt-1">Hand-wrapped packing</p>
              </div>
            </div>
          </div>

          {/* Dominant Visual Focal Anchor */}
          <div className="lg:col-span-7">
            <div className="relative h-64 sm:h-96 lg:h-full min-h-[340px] lg:min-h-[460px] w-full overflow-hidden rounded-lg bg-[#EAE7E0]">
              {!heroImgError ? (
                <img
                  src={HERO_IMAGE}
                  alt="Sunlit independent bookstore reading room with curated hardcover art and literature monographs on an oak table"
                  referrerPolicy="no-referrer"
                  loading="eager"
                  onError={() => setHeroImgError(true)}
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-[#575652] p-8">
                  <BookOpen className="w-10 h-10 opacity-40" />
                  <span className="font-serif text-lg">Alder &amp; Folio Reading Room</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
