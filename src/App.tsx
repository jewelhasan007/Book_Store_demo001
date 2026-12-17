import React, { useEffect, useState } from 'react';
import { BOOKS } from './data/books';
import { Book } from './types/book';
import { StoreProvider, useStore } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { CatalogSection } from './components/CatalogSection';
import { EventsSection } from './components/EventsSection';
import { EditorialSection } from './components/EditorialSection';
import { Footer } from './components/Footer';
import { BookDetailModal } from './components/BookDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { ReadingListDrawer } from './components/ReadingListDrawer';
import { SearchModal } from './components/SearchModal';
import { SubscribeModal } from './components/SubscribeModal';

const BookstoreContent: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeBook, setActiveBook] = useState<Book | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { lastAddedBanner, setIsCartOpen, setIsReadingListOpen, setIsSubscribeOpen } = useStore();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const featuredBook = BOOKS[0];
  const staffPickBooks = BOOKS.filter((b) => b.isStaffPick);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const isReadingListToast =
    lastAddedBanner?.includes('reading list') ?? false;
  const isPdfUnlockToast =
    lastAddedBanner?.includes('PDF downloads unlocked') ?? false;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F7] text-[#141413]">
      <Navbar
        onSelectCategory={setSelectedCategory}
        onNavigateSection={scrollToSection}
        onOpenSearch={() => setIsSearchOpen(true)}
      />

      <main className="flex-1">
        <HeroSection
          featuredBook={featuredBook}
          onBrowseCatalog={() => scrollToSection('catalog')}
          onOpenFeaturedBook={(book) => setActiveBook(book)}
        />

        <CatalogSection
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          onSelectBook={(book) => setActiveBook(book)}
        />

        <EventsSection onSelectBook={(book) => setActiveBook(book)} />

        <EditorialSection
          staffPickBooks={staffPickBooks}
          onSelectBook={(book) => setActiveBook(book)}
        />
      </main>

      <Footer
        onSelectCategory={setSelectedCategory}
        onNavigateSection={scrollToSection}
      />

      <BookDetailModal
        book={activeBook}
        onClose={() => setActiveBook(null)}
      />

      <CartDrawer />

      <ReadingListDrawer onSelectBook={(book) => setActiveBook(book)} />

      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectBook={(book) => setActiveBook(book)}
        onSelectCategory={setSelectedCategory}
      />

      <SubscribeModal />

      {/* Non-blocking subtle confirmation toast */}
      {lastAddedBanner && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 max-w-sm bg-[#141413] text-white px-4 py-3 rounded-md shadow-lg flex items-center justify-between gap-4 text-xs"
        >
          <span className="truncate">{lastAddedBanner}</span>
          <button
            type="button"
            onClick={() =>
              isPdfUnlockToast
                ? setIsSubscribeOpen(true)
                : isReadingListToast
                ? setIsReadingListOpen(true)
                : setIsCartOpen(true)
            }
            className="font-semibold underline underline-offset-2 whitespace-nowrap shrink-0 cursor-pointer text-[#D8E2DC]"
          >
            {isPdfUnlockToast ? 'View PDFs' : isReadingListToast ? 'View List' : 'View Bag'}
          </button>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <BookstoreContent />
    </StoreProvider>
  );
}
