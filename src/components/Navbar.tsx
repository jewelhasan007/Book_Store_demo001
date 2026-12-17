import React, { useState } from 'react';
import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

interface NavbarProps {
  onSelectCategory: (category: string) => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenSearch: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onSelectCategory,
  onNavigateSection,
  onOpenSearch,
}) => {
  const { cartCount, setIsCartOpen } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (sectionId: string, category?: string) => {
    if (category) {
      onSelectCategory(category);
    }
    onNavigateSection(sectionId);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F7]/95 backdrop-blur-sm border-b border-[#E5E3DD]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('top', 'All');
          }}
          className="font-serif text-xl sm:text-[22px] font-medium tracking-tight text-[#141413] whitespace-nowrap shrink-0"
        >
          Alder &amp; Folio
        </a>

        {/* Zone 2: 4 Single-line Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#575652]"
        >
          <button
            type="button"
            onClick={() => handleNavClick('catalog', 'All')}
            className="hover:text-[#141413] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b border-transparent hover:border-[#141413]"
          >
            Catalog
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('catalog', 'Fiction')}
            className="hover:text-[#141413] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b border-transparent hover:border-[#141413]"
          >
            Fiction
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('catalog', 'Architecture')}
            className="hover:text-[#141413] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b border-transparent hover:border-[#141413]"
          >
            Monographs
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('events')}
            className="hover:text-[#141413] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b border-transparent hover:border-[#141413]"
          >
            Events
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('bookshop-story')}
            className="hover:text-[#141413] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b border-transparent hover:border-[#141413]"
          >
            Bookshop
          </button>
        </nav>

        {/* Zone 3: Search & Bag Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search books by title, author, or keyword"
            className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-[#141413] hover:bg-[#EFECE6] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Search className="w-4 h-4 text-[#575652]" aria-hidden="true" />
            <span className="hidden sm:inline">Search</span>
          </button>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={`Open shopping bag with ${cartCount} items`}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>Bag</span>
            <span className="tabular-nums font-mono text-xs opacity-90">({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md text-[#141413] hover:bg-[#EFECE6] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Menu */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden border-t border-[#E5E3DD] bg-[#FAF9F7] px-4 py-4 flex flex-col gap-1"
        >
          <button
            type="button"
            onClick={() => handleNavClick('catalog', 'All')}
            className="w-full text-left px-3 py-2.5 text-sm font-medium text-[#141413] hover:bg-[#EFECE6] rounded-md"
          >
            Catalog
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('catalog', 'Fiction')}
            className="w-full text-left px-3 py-2.5 text-sm font-medium text-[#141413] hover:bg-[#EFECE6] rounded-md"
          >
            Fiction
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('catalog', 'Architecture')}
            className="w-full text-left px-3 py-2.5 text-sm font-medium text-[#141413] hover:bg-[#EFECE6] rounded-md"
          >
            Monographs
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('events')}
            className="w-full text-left px-3 py-2.5 text-sm font-medium text-[#141413] hover:bg-[#EFECE6] rounded-md"
          >
            Events &amp; Readings
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('bookshop-story')}
            className="w-full text-left px-3 py-2.5 text-sm font-medium text-[#141413] hover:bg-[#EFECE6] rounded-md"
          >
            Bookshop
          </button>
        </nav>
      )}
    </header>
  );
};
