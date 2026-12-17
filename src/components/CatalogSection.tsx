import React, { useMemo, useState } from 'react';
import { Bookmark, Search, Share2, X } from 'lucide-react';
import { BOOKS, CATEGORIES } from '../data/books';
import { Book } from '../types/book';
import { useStore } from '../context/StoreContext';
import { BookCard } from './BookCard';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';

interface CatalogSectionProps {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  onSelectBook: (book: Book) => void;
}

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  selectedCategory,
  onSelectCategory,
  onSelectBook,
}) => {
  const { wishlist, setIsReadingListOpen } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = BOOKS.filter((book) => {
      if (showSavedOnly && !wishlist.includes(book.id)) {
        return false;
      }
      if (selectedCategory !== 'All' && book.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;

      const matchesText =
        book.title.toLowerCase().includes(q) ||
        book.subtitle.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        book.category.toLowerCase().includes(q) ||
        book.formats.some((f) => f.isbn.toLowerCase().includes(q));

      return matchesText;
    });

    const getMinPrice = (book: Book) => Math.min(...book.formats.map((f) => f.price));

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => getMinPrice(a) - getMinPrice(b));
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => getMinPrice(b) - getMinPrice(a));
    }
    if (sortBy === 'newest') {
      return [...list].sort((a, b) => b.year - a.year);
    }
    return list;
  }, [searchQuery, selectedCategory, sortBy, showSavedOnly, wishlist]);

  const handleResetFilters = () => {
    setSearchQuery('');
    onSelectCategory('All');
    setShowSavedOnly(false);
    setSortBy('featured');
  };

  return (
    <section id="catalog" className="py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        {/* Section Heading & Controls Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E5E3DD]">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-medium tracking-tight text-[#141413]">
              Curated Collection
            </h2>
            <p className="mt-2 text-sm text-[#575652]">
              Showing <span className="tabular-nums font-medium text-[#141413]">{filteredBooks.length}</span>{' '}
              {filteredBooks.length === 1 ? 'edition' : 'editions'} across print and bound archives.
            </p>
          </div>

          {/* Search & Sort Controls */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 sm:w-72">
              <Search
                className="w-4 h-4 text-[#73716C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, author, or ISBN..."
                aria-label="Search catalog by title, author, or ISBN"
                className="w-full pl-10 pr-9 py-2.5 text-sm bg-white border border-[#DCD9D0] rounded-md text-[#141413] placeholder:text-[#8C8A84] focus:border-[#1B4332] focus:outline-none transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search query"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#73716C] hover:text-[#141413] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
              <button
                type="button"
                onClick={() => setShowSavedOnly((prev) => !prev)}
                aria-pressed={showSavedOnly}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  showSavedOnly
                    ? 'bg-[#1B4332] text-white border-[#1B4332]'
                    : 'bg-white text-[#141413] border-[#DCD9D0] hover:bg-[#F3F1EC]'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${showSavedOnly ? 'fill-current' : ''}`} aria-hidden="true" />
                <span>Saved</span>
                <span className="tabular-nums font-mono text-xs opacity-80">({wishlist.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setIsReadingListOpen(true)}
                aria-label="Open reading list and share options"
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-medium rounded-md border border-[#DCD9D0] bg-white text-[#141413] hover:bg-[#F3F1EC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Share2 className="w-4 h-4 text-[#575652]" aria-hidden="true" />
                <span>Share List</span>
              </button>

              <label className="sr-only" htmlFor="catalog-sort">
                Sort books
              </label>
              <select
                id="catalog-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="px-3.5 py-2.5 text-sm font-medium bg-white border border-[#DCD9D0] rounded-md text-[#141413] focus:border-[#1B4332] focus:outline-none cursor-pointer"
              >
                <option value="featured">Sort: Featured</option>
                <option value="newest">Sort: Newest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter catalog by subject"
          className="mt-6 flex items-center gap-1.5 overflow-x-auto pb-2 -mx-1 px-1"
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => onSelectCategory(category)}
                className={`px-3.5 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#141413] text-white'
                    : 'text-[#575652] hover:text-[#141413] hover:bg-[#EFECE6]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Book Grid or Empty State */}
        {filteredBooks.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {filteredBooks.map((book, idx) => (
              <BookCard
                key={book.id}
                book={book}
                onSelect={onSelectBook}
                priority={idx < 3}
              />
            ))}
          </div>
        ) : (
          <div className="mt-12 py-16 px-6 text-center border border-[#E5E3DD] rounded-lg bg-[#F5F3EE]">
            <p className="font-serif text-xl text-[#141413]">No editions match your current filter.</p>
            <p className="mt-2 text-sm text-[#575652] max-w-md mx-auto">
              {showSavedOnly && wishlist.length === 0
                ? 'Your reading list is currently empty. Save any title using the bookmark icon to keep track of it here.'
                : 'Try clearing your search query or switching back to all categories.'}
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-6 inline-flex items-center px-5 py-2.5 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-md transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
