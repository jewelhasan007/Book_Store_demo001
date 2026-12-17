import React from 'react';
import { useStore } from '../context/StoreContext';

interface FooterProps {
  onSelectCategory: (category: string) => void;
  onNavigateSection: (sectionId: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onSelectCategory, onNavigateSection }) => {
  const { setIsSubscribeOpen, subscription } = useStore();

  const jumpToCatalog = (category: string) => {
    onSelectCategory(category);
    onNavigateSection('catalog');
  };

  return (
    <footer className="border-t border-[#E5E3DD] bg-[#FAF9F7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-10 border-b border-[#E5E3DD]">
          <div className="lg:col-span-5">
            <span className="font-serif text-xl font-medium text-[#141413]">
              Alder &amp; Folio
            </span>
            <p className="mt-3 text-sm leading-relaxed text-[#575652] max-w-sm">
              An independent bookshop and monograph archive dedicated to architectural publishing, contemporary fiction, and fine printmaking.
            </p>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-xs font-medium text-[#73716C] mb-3">Departments</h3>
            <ul className="space-y-2 text-sm text-[#141413]">
              <li>
                <button
                  type="button"
                  onClick={() => jumpToCatalog('Architecture')}
                  className="hover:text-[#1B4332] transition-colors cursor-pointer"
                >
                  Architecture
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => jumpToCatalog('Fiction')}
                  className="hover:text-[#1B4332] transition-colors cursor-pointer"
                >
                  Literary Fiction
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => jumpToCatalog('Design & Type')}
                  className="hover:text-[#1B4332] transition-colors cursor-pointer"
                >
                  Design &amp; Typography
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => jumpToCatalog('Botany & Nature')}
                  className="hover:text-[#1B4332] transition-colors cursor-pointer"
                >
                  Botany &amp; Nature
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('events')}
                  className="hover:text-[#1B4332] transition-colors cursor-pointer"
                >
                  Events &amp; Readings
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setIsSubscribeOpen(true)}
                  className="hover:text-[#1B4332] transition-colors cursor-pointer"
                >
                  {subscription ? 'Digital PDF Library' : 'Digital Pass Subscription'}
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-4">
            <h3 className="text-xs font-medium text-[#73716C] mb-3">Bookshop Hours &amp; Dispatch</h3>
            <p className="text-sm text-[#141413]">418 NW Linden Street · Portland</p>
            <p className="mt-1 text-sm text-[#575652]">Tuesday – Sunday, 10:00 – 19:00</p>
            <p className="mt-2 text-xs text-[#73716C]">
              Orders placed before 15:00 ship same day in protective archival wrap.
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#73716C]">
          <p>© {new Date().getFullYear()} Alder &amp; Folio Bookshop. All rights reserved.</p>
          <p>Complimentary archival shipping on orders over $75.</p>
        </div>
      </div>
    </footer>
  );
};
