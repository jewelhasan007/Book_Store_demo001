import React from 'react';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { Book } from '../types/book';
import { useStore } from '../context/StoreContext';

interface EditorialSectionProps {
  staffPickBooks: Book[];
  onSelectBook: (book: Book) => void;
}

export const EditorialSection: React.FC<EditorialSectionProps> = ({
  staffPickBooks,
  onSelectBook,
}) => {
  const { subscription, setIsSubscribeOpen } = useStore();

  return (
    <section id="bookshop-story" className="border-t border-[#E5E3DD] bg-[#F3F1EC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Left Narrative */}
          <div className="lg:col-span-5">
            <p className="text-xs text-[#575652] mb-3">
              Alder &amp; Folio Press · Bookshop Notes
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-medium tracking-tight text-[#141413] text-balance">
              Every volume is chosen for its longevity of thought and craft.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#575652]">
              We work directly with independent presses in Zurich, Kyoto, London, and Portland to stock Smyth-sewn hardcovers, archival paperbacks, and limited signed editions. Every order leaves our shelf hand-wrapped in kraft board with acid-free tissue.
            </p>

            <div className="mt-8 pt-8 border-t border-[#DFDCD3] grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <h3 className="font-serif text-base font-medium text-[#141413]">
                  01. Archival Stock
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#575652]">
                  Uncoated natural papers and woven cloth bindings built to age gracefully in home libraries.
                </p>
              </div>
              <div>
                <h3 className="font-serif text-base font-medium text-[#141413]">
                  02. Digital PDF Archive
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#575652]">
                  Subscribe for $14/month or purchase any title by card to unlock formatted PDF downloads.
                </p>
              </div>
            </div>

            {/* Subscription Callout */}
            <div className="mt-8 pt-6 border-t border-[#DFDCD3] flex flex-wrap items-center justify-between gap-4">
              {subscription ? (
                <div className="flex items-center gap-2 text-xs font-medium text-[#1B4332]">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{subscription.planName} Active · PDFs Unlocked</span>
                </div>
              ) : (
                <div>
                  <p className="font-serif text-base font-medium text-[#141413]">
                    Press Digital Pass
                  </p>
                  <p className="text-xs text-[#575652]">
                    Unlimited PDF downloads · From $14/mo
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={() => setIsSubscribeOpen(true)}
                className="px-4 py-2 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {subscription ? 'Open PDF Library' : 'Subscribe & Unlock PDFs'}
              </button>
            </div>
          </div>

          {/* Right Staff Selections List — Clean Hairline Rows (No Cards Within Cards) */}
          <div className="lg:col-span-7">
            <div className="flex items-baseline justify-between pb-4 border-b border-[#DFDCD3]">
              <h3 className="font-serif text-xl font-medium text-[#141413]">
                Winter Reading Table
              </h3>
              <span className="text-xs text-[#575652]">Selected by our booksellers</span>
            </div>

            <div className="divide-y divide-[#DFDCD3]">
              {staffPickBooks.map((book, index) => (
                <button
                  key={book.id}
                  type="button"
                  onClick={() => onSelectBook(book)}
                  className="w-full py-5 flex items-start sm:items-center justify-between gap-4 text-left group cursor-pointer transition-colors"
                >
                  <div className="flex items-baseline gap-4 sm:gap-6 min-w-0">
                    <span className="font-mono text-xs tabular-nums text-[#73716C] shrink-0">
                      0{index + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="font-serif text-lg font-medium text-[#141413] group-hover:text-[#1B4332] transition-colors truncate">
                        {book.title}
                      </p>
                      <div className="mt-1 flex items-center gap-2 text-xs text-[#575652]">
                        <span>{book.author}</span>
                        <span aria-hidden="true">·</span>
                        <span>{book.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{book.pages} pages</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm font-medium tabular-nums text-[#141413]">
                      ${book.formats[0].price.toFixed(2)}
                    </span>
                    <ArrowUpRight
                      className="w-4 h-4 text-[#73716C] group-hover:text-[#1B4332] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                      aria-hidden="true"
                    />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
