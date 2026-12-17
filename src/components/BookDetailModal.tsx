import React, { useEffect, useState } from 'react';
import { Bookmark, Check, Download, Minus, Plus, X } from 'lucide-react';
import { Book, FormatName } from '../types/book';
import { useStore } from '../context/StoreContext';
import { BookCoverArtwork } from './BookCoverArtwork';
import { downloadBookEditionPdf } from '../utils/pdfGenerator';

interface BookDetailModalProps {
  book: Book | null;
  onClose: () => void;
}

type DetailTab = 'overview' | 'excerpt' | 'contents';

export const BookDetailModal: React.FC<BookDetailModalProps> = ({ book, onClose }) => {
  const {
    addToCart,
    toggleWishlist,
    isWishlisted,
    setIsCartOpen,
    setIsReadingListOpen,
    setIsSubscribeOpen,
    hasPdfAccess,
    subscription,
  } = useStore();
  const [pdfDownloaded, setPdfDownloaded] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState<FormatName>('Hardcover');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (!book) return;
    const defaultFmt = book.formats.find((f) => f.inStock) ?? book.formats[0];
    setSelectedFormat(defaultFmt.name);
    setQuantity(1);
    setActiveTab('overview');
    setJustAdded(false);
  }, [book]);

  useEffect(() => {
    if (!book) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [book, onClose]);

  if (!book) return null;

  const currentFormat =
    book.formats.find((f) => f.name === selectedFormat) ?? book.formats[0];
  const saved = isWishlisted(book.id);

  const handleAdd = () => {
    if (!currentFormat.inStock) return;
    addToCart(book.id, currentFormat.name, quantity);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-6 bg-[#141413]/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-book-title"
      onClick={onClose}
    >
      <div
        className="relative w-full h-full sm:h-auto sm:max-h-[90vh] max-w-5xl bg-[#FAF9F7] sm:rounded-lg border border-[#E5E3DD] shadow-2xl overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Close Bar */}
        <div className="sticky top-0 z-20 flex items-center justify-between px-5 sm:px-8 py-4 bg-[#FAF9F7]/95 backdrop-blur-sm border-b border-[#E5E3DD]">
          <div className="flex items-center gap-2 text-xs text-[#575652] truncate">
            <span>{book.category}</span>
            <span aria-hidden="true">·</span>
            <span>{book.publisher}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{book.year}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close book detail view"
            className="inline-flex items-center justify-center w-9 h-9 rounded-md text-[#575652] hover:text-[#141413] hover:bg-[#EFECE6] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contiguous Product Detail Layout */}
        <div className="p-5 sm:p-8 lg:p-10 pb-24 sm:pb-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Left Sticky Cover Column */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-24">
              <div className="aspect-[3/4] w-full max-w-sm mx-auto lg:max-w-none rounded-md overflow-hidden border border-[#E5E3DD] bg-[#EFEDE8]">
                <BookCoverArtwork book={book} priority />
              </div>

              {/* Technical Colophon Specs */}
              <dl className="mt-5 pt-5 border-t border-[#E5E3DD] grid grid-cols-2 gap-x-4 gap-y-3 text-xs">
                <div>
                  <dt className="text-[#73716C]">Extent</dt>
                  <dd className="mt-0.5 font-medium tabular-nums text-[#141413]">
                    {book.pages} pages
                  </dd>
                </div>
                <div>
                  <dt className="text-[#73716C]">Dimensions</dt>
                  <dd className="mt-0.5 font-medium tabular-nums text-[#141413]">
                    {book.dimensions}
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-[#73716C]">ISBN ({currentFormat.name})</dt>
                  <dd className="mt-0.5 font-mono tabular-nums text-[#141413]">
                    {currentFormat.isbn}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Right Purchase & Reader Module */}
          <div className="lg:col-span-7 flex flex-col">
            <div>
              <h2
                id="pdp-book-title"
                className="font-serif text-2xl sm:text-3xl font-medium tracking-tight text-[#141413]"
              >
                {book.title}
              </h2>
              <p className="mt-1 font-serif italic text-base sm:text-lg text-[#575652]">
                {book.subtitle}
              </p>
              <p className="mt-3 text-sm font-medium text-[#141413]">
                By {book.author}
              </p>
            </div>

            {/* Price & Explicit Availability Status */}
            <div className="mt-6 pt-6 border-t border-[#E5E3DD] flex flex-wrap items-baseline justify-between gap-4">
              <div className="flex items-baseline gap-2.5">
                <span className="text-2xl font-semibold tabular-nums text-[#141413]">
                  ${currentFormat.price.toFixed(2)}
                </span>
                <span className="text-xs text-[#575652]">{currentFormat.name}</span>
              </div>

              <span
                className={`text-xs font-medium ${
                  currentFormat.inStock ? 'text-[#1B4332]' : 'text-[#8B261D]'
                }`}
              >
                {currentFormat.inStock
                  ? 'In Stock · Dispatches within 24 hours'
                  : 'Sold Out · Waitlist Edition'}
              </span>
            </div>

            {/* Format Selector */}
            <div className="mt-6">
              <span className="block text-xs font-medium text-[#575652] mb-2.5">
                Select Edition Format
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {book.formats.map((fmt) => {
                  const active = fmt.name === currentFormat.name;
                  return (
                    <button
                      key={fmt.name}
                      type="button"
                      onClick={() => setSelectedFormat(fmt.name)}
                      className={`px-3.5 py-2.5 rounded-md border text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-[#1B4332] bg-[#1B4332]/5 text-[#141413]'
                          : 'border-[#DCD9D0] bg-white text-[#575652] hover:border-[#141413]'
                      }`}
                    >
                      <span className="block text-xs font-medium text-[#141413] whitespace-nowrap">
                        {fmt.name}
                      </span>
                      <span className="mt-0.5 block text-xs tabular-nums">
                        ${fmt.price.toFixed(2)} {!fmt.inStock && '· Sold Out'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity & Primary Purchase Controls (Desktop & Tablet) */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center border border-[#DCD9D0] rounded-md bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 h-11 flex items-center justify-center text-[#575652] hover:text-[#141413] cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-9 text-center text-sm font-medium tabular-nums text-[#141413]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="w-10 h-11 flex items-center justify-center text-[#575652] hover:text-[#141413] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                disabled={!currentFormat.inStock}
                className="flex-1 min-w-[180px] h-11 px-6 inline-flex items-center justify-center gap-2 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-md transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                {justAdded ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <span>
                    {currentFormat.inStock
                      ? `Add to Bag — $${(currentFormat.price * quantity).toFixed(2)}`
                      : 'Currently Unavailable'}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(book.id)}
                aria-pressed={saved}
                className={`h-11 px-4 inline-flex items-center gap-2 text-sm font-medium rounded-md border transition-colors cursor-pointer ${
                  saved
                    ? 'border-[#1B4332] text-[#1B4332] bg-[#1B4332]/5'
                    : 'border-[#DCD9D0] bg-white text-[#141413] hover:bg-[#F3F1EC]'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                <span>{saved ? 'Saved' : 'Save'}</span>
              </button>
            </div>

            {justAdded && (
              <div className="mt-3 flex items-center justify-between text-xs text-[#1B4332] bg-[#EDF2EF] px-3.5 py-2.5 rounded-md">
                <span>Added to your shopping bag.</span>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    setIsCartOpen(true);
                  }}
                  className="font-semibold underline underline-offset-2 cursor-pointer"
                >
                  View Bag &amp; Checkout
                </button>
              </div>
            )}

            {saved && !justAdded && (
              <div className="mt-3 flex items-center justify-between text-xs text-[#1B4332] bg-[#EDF2EF] px-3.5 py-2.5 rounded-md">
                <span>Saved in your reading list.</span>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    setIsReadingListOpen(true);
                  }}
                  className="font-semibold underline underline-offset-2 cursor-pointer"
                >
                  Open &amp; Share Reading List
                </button>
              </div>
            )}

            {/* Digital PDF Edition Access Bar */}
            <div className="mt-4 p-3.5 rounded-md border border-[#E5E3DD] bg-white flex flex-wrap items-center justify-between gap-3">
              {hasPdfAccess(book.id) ? (
                <>
                  <span className="text-xs text-[#1B4332] font-medium">
                    Digital PDF Edition Unlocked
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      downloadBookEditionPdf(book, subscription?.subscriberName);
                      setPdfDownloaded(true);
                      window.setTimeout(() => setPdfDownloaded(false), 1800);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{pdfDownloaded ? 'PDF Downloaded' : 'Download PDF'}</span>
                  </button>
                </>
              ) : (
                <>
                  <span className="text-xs text-[#575652]">
                    Want the digital edition? Pay by card or subscribe to download the PDF.
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      setIsSubscribeOpen(true);
                    }}
                    className="text-xs font-semibold text-[#1B4332] hover:underline underline-offset-2 whitespace-nowrap cursor-pointer"
                  >
                    Subscribe ($14/mo)
                  </button>
                </>
              )}
            </div>

            {/* Interactive Reader Tabs: Overview / Excerpt / Table of Contents */}
            <div className="mt-8 pt-6 border-t border-[#E5E3DD]">
              <div role="tablist" aria-label="Book details and preview" className="flex items-center gap-6 border-b border-[#E5E3DD]">
                {(
                  [
                    { id: 'overview', label: 'Synopsis' },
                    { id: 'excerpt', label: 'Look Inside' },
                    { id: 'contents', label: 'Table of Contents' },
                  ] as const
                ).map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      role="tab"
                      type="button"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab.id)}
                      className={`pb-3 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer border-b-2 -mb-px ${
                        active
                          ? 'border-[#1B4332] text-[#141413]'
                          : 'border-transparent text-[#73716C] hover:text-[#141413]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="pt-5">
                {activeTab === 'overview' && (
                  <p className="text-[15px] leading-relaxed text-[#3F3E3A]">
                    {book.description}
                  </p>
                )}

                {activeTab === 'excerpt' && (
                  <div className="bg-white border border-[#E5E3DD] rounded-md p-5 sm:p-6 space-y-4">
                    <p className="text-xs text-[#73716C]">
                      Opening Excerpt · {book.title}
                    </p>
                    {book.excerpt.map((paragraph, index) => (
                      <p
                        key={index}
                        className="font-serif text-[15px] sm:text-base leading-[1.75] text-[#141413]"
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                )}

                {activeTab === 'contents' && (
                  <ul className="divide-y divide-[#EAE7E0]">
                    {book.tableOfContents.map((chapter, idx) => (
                      <li
                        key={idx}
                        className="py-3 flex items-center justify-between text-sm text-[#141413]"
                      >
                        <span>{chapter}</span>
                        <span className="font-mono text-xs tabular-nums text-[#73716C]">
                          p. {String((idx + 1) * 18 + 4).padStart(2, '0')}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Mobile Bottom Buy Bar */}
        <div className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FAF9F7]/95 backdrop-blur-sm border-t border-[#E5E3DD] px-4 py-3 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#575652]">{currentFormat.name}</p>
            <p className="text-base font-semibold tabular-nums text-[#141413]">
              ${(currentFormat.price * quantity).toFixed(2)}
            </p>
          </div>
          <button
            type="button"
            onClick={handleAdd}
            disabled={!currentFormat.inStock}
            className="flex-1 max-w-[210px] py-2.5 px-4 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-md transition-colors disabled:opacity-45"
          >
            {justAdded ? 'Added to Bag' : currentFormat.inStock ? 'Add to Bag' : 'Sold Out'}
          </button>
        </div>
      </div>
    </div>
  );
};
