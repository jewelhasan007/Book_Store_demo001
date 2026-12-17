import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Plus, Search, X } from 'lucide-react';
import { BOOKS, CATEGORIES } from '../data/books';
import { Book } from '../types/book';
import { useStore } from '../context/StoreContext';
import { BookCoverArtwork } from './BookCoverArtwork';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectBook: (book: Book) => void;
  onSelectCategory: (category: string) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onSelectBook,
  onSelectCategory,
}) => {
  const { addToCart } = useStore();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setActiveIndex(0);
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 20);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    return BOOKS.filter((book) => {
      return (
        book.title.toLowerCase().includes(q) ||
        book.subtitle.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        book.category.toLowerCase().includes(q) ||
        book.publisher.toLowerCase().includes(q) ||
        book.description.toLowerCase().includes(q) ||
        book.tableOfContents.some((line) => line.toLowerCase().includes(q)) ||
        book.formats.some((fmt) => fmt.isbn.toLowerCase().includes(q))
      );
    });
  }, [query]);

  const displayedBooks = query.trim() ? results : BOOKS.slice(0, 4);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (displayedBooks.length === 0) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % displayedBooks.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + displayedBooks.length) % displayedBooks.length);
      } else if (e.key === 'Enter' && document.activeElement === inputRef.current) {
        const chosen = displayedBooks[activeIndex];
        if (chosen) {
          e.preventDefault();
          onClose();
          onSelectBook(chosen);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, displayedBooks, activeIndex, onClose, onSelectBook]);

  if (!isOpen) return null;

  const hasQuery = query.trim().length > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-12 sm:pt-20 px-4 bg-[#141413]/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Search books by title, author, or keyword"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#FAF9F7] border border-[#E5E3DD] rounded-lg shadow-2xl overflow-hidden flex flex-col max-h-[82vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Live Search Input Header */}
        <div className="px-4 sm:px-6 py-4 bg-white border-b border-[#E5E3DD] flex items-center gap-3">
          <Search className="w-5 h-5 text-[#575652] shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, author, subject, or ISBN..."
            aria-label="Search books"
            className="flex-1 bg-transparent text-base text-[#141413] placeholder:text-[#8C8A84] focus:outline-none"
          />
          {hasQuery && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              className="px-2 py-1 text-xs font-medium text-[#575652] hover:text-[#141413] cursor-pointer whitespace-nowrap"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="w-8 h-8 inline-flex items-center justify-center rounded-md text-[#575652] hover:text-[#141413] hover:bg-[#EFECE6] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Category Jump Row when query is empty */}
        {!hasQuery && (
          <div className="px-4 sm:px-6 py-3 bg-[#F3F1EC] border-b border-[#E5E3DD] flex items-center gap-1.5 overflow-x-auto">
            <span className="text-xs text-[#73716C] mr-1 whitespace-nowrap shrink-0">
              Departments:
            </span>
            {CATEGORIES.filter((c) => c !== 'All').map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => {
                  onSelectCategory(category);
                  onClose();
                  const el = document.getElementById('catalog');
                  el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="px-2.5 py-1 text-xs font-medium text-[#141413] bg-white hover:bg-[#1B4332] hover:text-white border border-[#DCD9D0] rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {category}
              </button>
            ))}
          </div>
        )}

        {/* Results List */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#EAE7E0]">
            <span className="text-xs text-[#575652]">
              {hasQuery ? (
                <>
                  <span className="font-medium tabular-nums text-[#141413]">
                    {results.length}
                  </span>{' '}
                  {results.length === 1 ? 'matching edition' : 'matching editions'}
                </>
              ) : (
                'Featured Editions'
              )}
            </span>
            <span className="hidden sm:inline text-xs text-[#73716C]">
              Use ↑↓ to navigate · Enter to open
            </span>
          </div>

          {displayedBooks.length > 0 ? (
            <ul className="divide-y divide-[#EAE7E0]">
              {displayedBooks.map((book, idx) => {
                const primaryFormat = book.formats.find((f) => f.inStock) ?? book.formats[0];
                const isHighlighted = idx === activeIndex;

                return (
                  <li
                    key={book.id}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className={`py-3.5 px-2 -mx-2 rounded-md flex items-center justify-between gap-4 transition-colors ${
                      isHighlighted ? 'bg-[#F3F1EC]' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectBook(book);
                      }}
                      className="flex items-center gap-4 min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <div className="w-12 aspect-[3/4] rounded overflow-hidden border border-[#E5E3DD] shrink-0 bg-[#EFEDE8]">
                        <BookCoverArtwork book={book} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-serif text-base font-medium text-[#141413] truncate">
                          {book.title}
                        </p>
                        <p className="text-xs text-[#575652] mt-0.5 truncate">
                          {book.author} · {book.category} · {book.year}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-semibold tabular-nums text-[#141413]">
                        ${primaryFormat.price.toFixed(2)}
                      </span>
                      <button
                        type="button"
                        onClick={() => addToCart(book.id, primaryFormat.name, 1)}
                        disabled={!primaryFormat.inStock}
                        aria-label={`Add ${book.title} to bag`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#141413] bg-white border border-[#DCD9D0] hover:bg-[#1B4332] hover:text-white hover:border-[#1B4332] rounded transition-colors whitespace-nowrap cursor-pointer disabled:opacity-45"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span className="hidden sm:inline">Add</span>
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="py-12 text-center">
              <p className="font-serif text-lg text-[#141413]">
                No titles found for "{query.trim()}"
              </p>
              <p className="mt-1.5 text-xs text-[#575652]">
                Try searching for an author like Clara Vance, or browse Architecture and Design &amp; Type.
              </p>
              <button
                type="button"
                onClick={() => {
                  onSelectCategory('All');
                  onClose();
                  const el = document.getElementById('catalog');
                  el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-md transition-colors cursor-pointer"
              >
                <span>Browse Full Catalog</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
