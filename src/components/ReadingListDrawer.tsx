import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  Link2,
  Plus,
  Share2,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { BOOKS } from '../data/books';
import { Book } from '../types/book';
import { useStore } from '../context/StoreContext';
import { BookCoverArtwork } from './BookCoverArtwork';

interface ReadingListDrawerProps {
  onSelectBook: (book: Book) => void;
}

export const ReadingListDrawer: React.FC<ReadingListDrawerProps> = ({ onSelectBook }) => {
  const {
    wishlist,
    readingListTitle,
    setReadingListTitle,
    readingNotes,
    setReadingNote,
    isReadingListOpen,
    setIsReadingListOpen,
    toggleWishlist,
    moveWishlistBookToBag,
    clearWishlist,
    getShareableReadingListUrl,
    sharedReadingList,
    importSharedList,
    dismissSharedList,
    setIsCartOpen,
  } = useStore();

  const [activeView, setActiveView] = useState<'mine' | 'shared'>('mine');
  const [copiedState, setCopiedState] = useState<'link' | 'text' | null>(null);

  useEffect(() => {
    if (sharedReadingList) {
      setActiveView('shared');
    } else {
      setActiveView('mine');
    }
  }, [sharedReadingList]);

  useEffect(() => {
    if (!isReadingListOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsReadingListOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isReadingListOpen, setIsReadingListOpen]);

  if (!isReadingListOpen) return null;

  const savedBooks = wishlist
    .map((id) => BOOKS.find((b) => b.id === id))
    .filter((b): b is Book => Boolean(b));

  const sharedBooks = (sharedReadingList?.bookIds ?? [])
    .map((id) => BOOKS.find((b) => b.id === id))
    .filter((b): b is Book => Boolean(b));

  const totalListValue = savedBooks.reduce((sum, b) => {
    const fmt = b.formats.find((f) => f.inStock) ?? b.formats[0];
    return sum + fmt.price;
  }, 0);

  const copyToClipboard = async (value: string, type: 'link' | 'text') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedState(type);
      window.setTimeout(() => setCopiedState(null), 2200);
    } catch {
      // Fallback for restricted clipboards
      const textarea = document.createElement('textarea');
      textarea.value = value;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopiedState(type);
        window.setTimeout(() => setCopiedState(null), 2200);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  const handleCopyShareLink = () => {
    const url = getShareableReadingListUrl();
    void copyToClipboard(url, 'link');
  };

  const handleCopyTextSummary = () => {
    const lines = [
      `${readingListTitle || 'My Reading List'} — Alder & Folio`,
      '',
      ...savedBooks.map((book, idx) => {
        const fmt = book.formats.find((f) => f.inStock) ?? book.formats[0];
        const note = readingNotes[book.id]?.trim();
        return `${idx + 1}. ${book.title} by ${book.author} (${fmt.name} · $${fmt.price.toFixed(2)})${
          note ? ` — "${note}"` : ''
        }`;
      }),
      '',
      `Browse list: ${getShareableReadingListUrl()}`,
    ];
    void copyToClipboard(lines.join('\n'), 'text');
  };

  const handleNativeShare = async () => {
    const url = getShareableReadingListUrl();
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `${readingListTitle} — Alder & Folio`,
          text: `Check out my curated reading list (${savedBooks.length} titles) at Alder & Folio.`,
          url,
        });
        return;
      } catch {
        // User cancelled or share failed; fall back to copying link
      }
    }
    handleCopyShareLink();
  };

  const handleAddAllSavedToBag = () => {
    savedBooks.forEach((b) => moveWishlistBookToBag(b.id));
    setIsReadingListOpen(false);
    setIsCartOpen(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#141413]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Saved Reading List and Share"
      onClick={() => setIsReadingListOpen(false)}
    >
      <div
        className="w-full max-w-md h-full bg-[#FAF9F7] border-l border-[#E5E3DD] shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-[#E5E3DD] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-[#1B4332]" aria-hidden="true" />
            <h2 className="font-serif text-lg font-medium text-[#141413]">
              Reading List
            </h2>
            <span className="font-mono text-xs tabular-nums text-[#575652]">
              ({savedBooks.length})
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsReadingListOpen(false)}
            aria-label="Close reading list"
            className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#575652] hover:text-[#141413] hover:bg-[#EFECE6] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Shared List Switcher when a shared URL was opened */}
        {sharedReadingList && (
          <div className="px-6 pt-3 pb-0 border-b border-[#E5E3DD] bg-[#F3F1EC] flex items-center gap-6">
            <button
              type="button"
              onClick={() => setActiveView('shared')}
              className={`pb-2.5 text-xs font-medium border-b-2 -mb-px transition-colors cursor-pointer ${
                activeView === 'shared'
                  ? 'border-[#1B4332] text-[#141413]'
                  : 'border-transparent text-[#575652] hover:text-[#141413]'
              }`}
            >
              Shared With You ({sharedBooks.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveView('mine')}
              className={`pb-2.5 text-xs font-medium border-b-2 -mb-px transition-colors cursor-pointer ${
                activeView === 'mine'
                  ? 'border-[#1B4332] text-[#141413]'
                  : 'border-transparent text-[#575652] hover:text-[#141413]'
              }`}
            >
              My List ({savedBooks.length})
            </button>
          </div>
        )}

        {/* Shared List View */}
        {activeView === 'shared' && sharedReadingList && (
          <>
            <div className="px-6 py-4 bg-[#EDF2EF] border-b border-[#D8E2DC]">
              <p className="text-xs font-medium text-[#1B4332]">Shared Reading List</p>
              <h3 className="mt-0.5 font-serif text-lg font-medium text-[#141413]">
                {sharedReadingList.title}
              </h3>
              <p className="mt-1 text-xs text-[#3F3E3A]">
                Save these {sharedBooks.length} curated editions to your own reading list or inspect any volume.
              </p>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              <ul className="divide-y divide-[#E5E3DD]">
                {sharedBooks.map((book) => {
                  const fmt = book.formats.find((f) => f.inStock) ?? book.formats[0];
                  return (
                    <li key={book.id} className="py-4 first:pt-0 flex gap-4">
                      <button
                        type="button"
                        onClick={() => {
                          setIsReadingListOpen(false);
                          onSelectBook(book);
                        }}
                        className="w-14 aspect-[3/4] rounded overflow-hidden border border-[#E5E3DD] shrink-0 bg-[#EFEDE8] cursor-pointer"
                      >
                        <BookCoverArtwork book={book} />
                      </button>
                      <div className="flex-1 min-w-0">
                        <button
                          type="button"
                          onClick={() => {
                            setIsReadingListOpen(false);
                            onSelectBook(book);
                          }}
                          className="text-left font-serif text-sm font-medium text-[#141413] hover:text-[#1B4332] cursor-pointer"
                        >
                          {book.title}
                        </button>
                        <p className="text-xs text-[#575652] mt-0.5">
                          {book.author} · ${fmt.price.toFixed(2)}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="p-6 border-t border-[#E5E3DD] bg-white space-y-2.5">
              <button
                type="button"
                onClick={importSharedList}
                className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-md transition-colors cursor-pointer"
              >
                Save All to My Reading List
              </button>
              <button
                type="button"
                onClick={dismissSharedList}
                className="w-full py-2 text-xs font-medium text-[#575652] hover:text-[#141413] cursor-pointer"
              >
                Dismiss Shared List
              </button>
            </div>
          </>
        )}

        {/* My Reading List View */}
        {activeView === 'mine' && (
          <>
            {/* Editable List Title */}
            <div className="px-6 py-4 bg-[#F3F1EC] border-b border-[#E5E3DD]">
              <label
                htmlFor="reading-list-title"
                className="block text-xs text-[#575652] mb-1"
              >
                Reading List Title
              </label>
              <div className="flex items-center justify-between gap-3">
                <input
                  id="reading-list-title"
                  type="text"
                  value={readingListTitle}
                  onChange={(e) => setReadingListTitle(e.target.value)}
                  placeholder="Winter Reading List"
                  className="w-full px-3 py-1.5 text-sm font-serif font-medium bg-white border border-[#DCD9D0] rounded-md text-[#141413] focus:border-[#1B4332] focus:outline-none"
                />
                {savedBooks.length > 0 && (
                  <button
                    type="button"
                    onClick={clearWishlist}
                    className="text-xs text-[#73716C] hover:text-[#8B261D] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Clear All
                  </button>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {savedBooks.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <Bookmark className="w-8 h-8 text-[#8C8A84] mb-3" aria-hidden="true" />
                  <p className="font-serif text-lg text-[#141413]">
                    Your reading list is empty
                  </p>
                  <p className="mt-1.5 text-sm text-[#575652] max-w-xs">
                    Bookmark editions across the catalog or move items from your bag to save them for later and share your list.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsReadingListOpen(false)}
                    className="mt-6 px-5 py-2.5 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-md transition-colors cursor-pointer"
                  >
                    Explore Catalog
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-[#E5E3DD]">
                  {savedBooks.map((book) => {
                    const fmt = book.formats.find((f) => f.inStock) ?? book.formats[0];
                    return (
                      <li key={book.id} className="py-5 first:pt-0 space-y-3">
                        <div className="flex gap-4">
                          <button
                            type="button"
                            onClick={() => {
                              setIsReadingListOpen(false);
                              onSelectBook(book);
                            }}
                            className="w-16 aspect-[3/4] rounded overflow-hidden border border-[#E5E3DD] shrink-0 bg-[#EFEDE8] cursor-pointer"
                          >
                            <BookCoverArtwork book={book} />
                          </button>

                          <div className="flex-1 min-w-0 flex flex-col justify-between">
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setIsReadingListOpen(false);
                                    onSelectBook(book);
                                  }}
                                  className="text-left font-serif text-sm font-medium text-[#141413] hover:text-[#1B4332] leading-snug cursor-pointer"
                                >
                                  {book.title}
                                </button>
                                <span className="text-sm font-semibold tabular-nums text-[#141413] shrink-0">
                                  ${fmt.price.toFixed(2)}
                                </span>
                              </div>
                              <p className="mt-0.5 text-xs text-[#575652]">
                                {book.author} · {fmt.name}
                              </p>
                            </div>

                            <div className="mt-3 flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => moveWishlistBookToBag(book.id)}
                                disabled={!fmt.inStock}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded transition-colors whitespace-nowrap cursor-pointer disabled:opacity-45"
                              >
                                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Add to Bag</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => toggleWishlist(book.id)}
                                aria-label={`Remove ${book.title} from reading list`}
                                className="inline-flex items-center gap-1 text-xs text-[#73716C] hover:text-[#8B261D] transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Remove</span>
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Optional Personal Reading Note */}
                        <div>
                          <label htmlFor={`note-${book.id}`} className="sr-only">
                            Personal note for {book.title}
                          </label>
                          <input
                            id={`note-${book.id}`}
                            type="text"
                            value={readingNotes[book.id] ?? ''}
                            onChange={(e) => setReadingNote(book.id, e.target.value)}
                            placeholder="Add a reading note or gift reminder..."
                            className="w-full px-3 py-1.5 text-xs bg-white border border-[#E5E3DD] rounded text-[#141413] placeholder:text-[#8C8A84] focus:border-[#1B4332] focus:outline-none"
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Share & Bulk Add Footer */}
            {savedBooks.length > 0 && (
              <div className="p-6 border-t border-[#E5E3DD] bg-white space-y-4">
                <div className="flex items-center justify-between text-xs text-[#575652]">
                  <span>
                    {savedBooks.length} {savedBooks.length === 1 ? 'edition' : 'editions'} saved
                  </span>
                  <span className="tabular-nums font-medium text-[#141413]">
                    List Value: ${totalListValue.toFixed(2)}
                  </span>
                </div>

                {/* Share Controls */}
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleCopyShareLink}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-[#141413] bg-[#F3F1EC] hover:bg-[#E8E5DD] rounded-md transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {copiedState === 'link' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#1B4332]" />
                        <span className="text-[#1B4332]">Link Copied</span>
                      </>
                    ) : (
                      <>
                        <Link2 className="w-3.5 h-3.5" />
                        <span>Copy Share Link</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyTextSummary}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-[#141413] bg-[#F3F1EC] hover:bg-[#E8E5DD] rounded-md transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {copiedState === 'text' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#1B4332]" />
                        <span className="text-[#1B4332]">Summary Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Text List</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleAddAllSavedToBag}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-md transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add All to Bag</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNativeShare}
                    aria-label="Share reading list"
                    className="h-10 px-3.5 inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#141413] border border-[#DCD9D0] hover:bg-[#F3F1EC] rounded-md transition-colors shrink-0 cursor-pointer"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>Share</span>
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
