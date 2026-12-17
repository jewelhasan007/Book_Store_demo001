import React, { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { Book } from '../types/book';

interface BookCoverArtworkProps {
  book: Book;
  className?: string;
  priority?: boolean;
}

export const BookCoverArtwork: React.FC<BookCoverArtworkProps> = ({
  book,
  className = '',
  priority = false,
}) => {
  const [imgError, setImgError] = useState(false);

  if (book.coverImage && !imgError) {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-[#EFEDE8] ${className}`}>
        <img
          src={book.coverImage}
          alt={`${book.title} by ${book.author}`}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          onError={() => setImgError(true)}
          className="w-full h-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.02]"
        />
      </div>
    );
  }

  const config = book.bespokeCover ?? {
    bg: '#EAE7E0',
    ink: '#141413',
    accent: '#1B4332',
    motif: 'arch',
    editionLabel: `${book.category} · ${book.year}`,
  };

  return (
    <div
      className={`relative w-full h-full overflow-hidden select-none flex flex-col justify-between p-6 sm:p-7 ${className}`}
      style={{ backgroundColor: config.bg, color: config.ink }}
      aria-label={`${book.title} bespoke edition cover`}
    >
      {/* Subtle spine crease */}
      <div
        className="absolute inset-y-0 left-3 w-px opacity-15"
        style={{ backgroundColor: config.ink }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-y-0 left-3.5 w-[2px] opacity-10"
        style={{ backgroundColor: '#FFFFFF' }}
        aria-hidden="true"
      />

      {/* Top Edition Header */}
      <div className="relative z-10 pl-3 flex items-center justify-between gap-2 text-[11px] tracking-wide opacity-75">
        <span className="truncate">{config.editionLabel}</span>
        <span className="font-mono tabular-nums shrink-0">{book.year}</span>
      </div>

      {/* Central Architectural / Editorial SVG Artwork */}
      <div className="relative z-10 pl-3 my-auto flex items-center justify-center py-4">
        {config.motif === 'arch' && (
          <svg viewBox="0 0 160 180" className="w-32 h-36 opacity-90" fill="none" aria-hidden="true">
            <rect x="16" y="16" width="128" height="148" stroke={config.ink} strokeWidth="1" strokeOpacity="0.25" />
            <path d="M40 164V84C40 61.9086 57.9086 44 80 44C102.091 44 120 61.9086 120 84V164" stroke={config.accent} strokeWidth="1.75" />
            <path d="M56 164V90C56 76.7452 66.7452 66 80 66C93.2548 66 104 76.7452 104 90V164" stroke={config.ink} strokeWidth="1" strokeOpacity="0.5" />
            <line x1="16" y1="126" x2="144" y2="126" stroke={config.ink} strokeWidth="0.75" strokeOpacity="0.3" />
          </svg>
        )}

        {config.motif === 'waves' && (
          <svg viewBox="0 0 160 180" className="w-32 h-36 opacity-90" fill="none" aria-hidden="true">
            <circle cx="80" cy="90" r="54" stroke={config.accent} strokeWidth="1.25" />
            <path d="M26 76C48 64 68 88 80 76C92 64 112 88 134 76" stroke={config.ink} strokeWidth="1.2" strokeOpacity="0.7" />
            <path d="M26 94C48 82 68 106 80 94C92 82 112 106 134 94" stroke={config.accent} strokeWidth="1.5" />
            <path d="M26 112C48 100 68 124 80 112C92 100 112 124 134 112" stroke={config.ink} strokeWidth="1.2" strokeOpacity="0.5" />
          </svg>
        )}

        {config.motif === 'prism' && (
          <svg viewBox="0 0 160 180" className="w-32 h-36 opacity-90" fill="none" aria-hidden="true">
            <circle cx="80" cy="64" r="24" stroke={config.accent} strokeWidth="1.25" />
            <polygon points="80,44 128,140 32,140" stroke={config.ink} strokeWidth="1.25" strokeOpacity="0.8" />
            <line x1="80" y1="24" x2="80" y2="156" stroke={config.accent} strokeWidth="1" strokeDasharray="3 3" />
            <circle cx="80" cy="64" r="4" fill={config.accent} />
          </svg>
        )}

        {config.motif === 'grid' && (
          <svg viewBox="0 0 160 180" className="w-32 h-36 opacity-90" fill="none" aria-hidden="true">
            <rect x="24" y="24" width="52" height="62" stroke={config.ink} strokeWidth="1.2" strokeOpacity="0.45" />
            <rect x="84" y="24" width="52" height="62" fill={config.accent} fillOpacity="0.85" />
            <rect x="24" y="94" width="112" height="62" stroke={config.ink} strokeWidth="1.2" strokeOpacity="0.45" />
            <circle cx="50" cy="125" r="16" stroke={config.accent} strokeWidth="1.5" />
            <line x1="84" y1="94" x2="84" y2="156" stroke={config.ink} strokeWidth="1" strokeOpacity="0.3" />
          </svg>
        )}

        {!book.bespokeCover && (
          <div className="flex flex-col items-center gap-2 opacity-40">
            <BookOpen className="w-8 h-8" />
          </div>
        )}
      </div>

      {/* Bottom Title & Author Block */}
      <div className="relative z-10 pl-3 border-t pt-3.5" style={{ borderColor: `${config.ink}22` }}>
        <p className="font-serif text-lg sm:text-xl leading-tight font-medium tracking-tight">
          {book.title}
        </p>
        <p className="text-xs mt-1.5 opacity-75">
          {book.author}
        </p>
      </div>
    </div>
  );
};
