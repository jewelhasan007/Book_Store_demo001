import React from 'react';
import { Bookmark, Plus } from 'lucide-react';
import { Book } from '../types/book';
import { useStore } from '../context/StoreContext';
import { BookCoverArtwork } from './BookCoverArtwork';

interface BookCardProps {
  book: Book;
  onSelect: (book: Book) => void;
  priority?: boolean;
}

export const BookCard: React.FC<BookCardProps> = ({ book, onSelect, priority = false }) => {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const saved = isWishlisted(book.id);
  const primaryFormat = book.formats.find((f) => f.inStock) ?? book.formats[0];

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!primaryFormat.inStock) {
      onSelect(book);
      return;
    }
    addToCart(book.id, primaryFormat.name, 1);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWishlist(book.id);
  };

  return (
    <article className="group flex flex-col h-full">
      {/* Cover Frame — Uniform 3:4 aspect ratio, clean neutral surface */}
      <div
        onClick={() => onSelect(book)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(book);
          }
        }}
        role="button"
        tabIndex={0}
        aria-label={`Inspect ${book.title} by ${book.author}`}
        className="relative aspect-[3/4] w-full overflow-hidden rounded-md bg-[#EFEDE8] border border-[#E5E3DD] cursor-pointer transition-all duration-200 ease-out group-hover:-translate-y-0.5 group-hover:shadow-[0_12px_28px_-10px_rgba(20,20,19,0.12)]"
      >
        <BookCoverArtwork book={book} priority={priority} />
      </div>

      {/* Metadata & Action Block — Consistent field order and baseline alignment */}
      <div className="pt-4 flex flex-col flex-1 justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[#575652]">
            <div className="flex items-center gap-1.5 truncate">
              <span className="truncate">{book.category}</span>
              {book.featuredTag && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#1B4332] font-medium shrink-0">{book.featuredTag}</span>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={handleWishlist}
              aria-label={saved ? `Remove ${book.title} from reading list` : `Save ${book.title} to reading list`}
              aria-pressed={saved}
              className={`inline-flex items-center justify-center w-8 h-8 -mr-1.5 rounded-md transition-colors cursor-pointer shrink-0 ${
                saved
                  ? 'text-[#1B4332] bg-[#1B4332]/10'
                  : 'text-[#8C8A84] hover:text-[#141413] hover:bg-[#EFECE6]'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} aria-hidden="true" />
            </button>
          </div>

          <h3 className="mt-1 font-serif text-lg font-medium leading-snug text-[#141413]">
            <button
              type="button"
              onClick={() => onSelect(book)}
              className="text-left hover:text-[#1B4332] transition-colors cursor-pointer"
            >
              {book.title}
            </button>
          </h3>

          <p className="mt-0.5 text-sm text-[#575652] truncate">{book.author}</p>
        </div>

        {/* Baseline-aligned Price & Quick Add */}
        <div className="mt-4 pt-3 border-t border-[#EAE7E0] flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2">
            <span className="text-[15px] font-semibold tabular-nums text-[#141413]">
              ${primaryFormat.price.toFixed(2)}
            </span>
            <span className="text-xs text-[#73716C]">{primaryFormat.name}</span>
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={!primaryFormat.inStock}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#141413] bg-[#EFECE6] hover:bg-[#1B4332] hover:text-white rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add to Bag</span>
          </button>
        </div>
      </div>
    </article>
  );
};
