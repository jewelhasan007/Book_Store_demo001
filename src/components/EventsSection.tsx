import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Calendar, Check, MapPin, Video, X } from 'lucide-react';
import { BOOKSHOP_EVENTS, EVENT_FILTERS } from '../data/events';
import { BOOKS } from '../data/books';
import { Book, BookshopEvent } from '../types/book';

interface EventsSectionProps {
  onSelectBook: (book: Book) => void;
}

interface EventRsvpRecord {
  eventId: string;
  name: string;
  email: string;
}

const RSVP_STORAGE_KEY = 'alder_folio_rsvps_v1';

export const EventsSection: React.FC<EventsSectionProps> = ({ onSelectBook }) => {
  const [selectedFilter, setSelectedFilter] = useState<string>('All');
  const [rsvps, setRsvps] = useState<EventRsvpRecord[]>(() => {
    try {
      const saved = localStorage.getItem(RSVP_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [activeEvent, setActiveEvent] = useState<BookshopEvent | null>(null);
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [rsvpError, setRsvpError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(RSVP_STORAGE_KEY, JSON.stringify(rsvps));
    } catch {
      // Ignore storage quota errors
    }
  }, [rsvps]);

  useEffect(() => {
    if (!activeEvent) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveEvent(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeEvent]);

  const filteredEvents = useMemo(() => {
    if (selectedFilter === 'All') return BOOKSHOP_EVENTS;
    return BOOKSHOP_EVENTS.filter((evt) => evt.category === selectedFilter);
  }, [selectedFilter]);

  const getRsvp = (eventId: string) => rsvps.find((r) => r.eventId === eventId);

  const openRsvpModal = (event: BookshopEvent) => {
    setRsvpError(null);
    setActiveEvent(event);
  };

  const handleConfirmRsvp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEvent) return;
    if (!guestName.trim() || !guestEmail.trim()) {
      setRsvpError('Please provide both your name and email address to reserve a seat.');
      return;
    }

    setRsvps((prev) => {
      if (prev.some((r) => r.eventId === activeEvent.id)) return prev;
      return [
        ...prev,
        { eventId: activeEvent.id, name: guestName.trim(), email: guestEmail.trim() },
      ];
    });
    setActiveEvent(null);
  };

  const handleCancelRsvp = (eventId: string) => {
    setRsvps((prev) => prev.filter((r) => r.eventId !== eventId));
  };

  return (
    <section id="events" className="border-t border-[#E5E3DD] bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 sm:py-20">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E5E3DD]">
          <div>
            <p className="text-xs text-[#575652] mb-2">
              Winter–Spring Calendar · Portland &amp; Online
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-medium tracking-tight text-[#141413] text-balance">
              Events &amp; Readings
            </h2>
            <p className="mt-2 text-sm text-[#575652] max-w-xl">
              Intimate author conversations, letterpress and bindery workshops, and monthly virtual book club tables open to readers everywhere.
            </p>
          </div>

          {/* Segmented Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter upcoming bookshop events"
            className="flex items-center gap-1.5 overflow-x-auto pb-1"
          >
            {EVENT_FILTERS.map((filter) => {
              const active = selectedFilter === filter;
              const label =
                filter === 'All'
                  ? 'All Gatherings'
                  : filter === 'Author Talk'
                  ? 'Author Talks'
                  : filter === 'Workshop'
                  ? 'Workshops'
                  : 'Book Club';
              return (
                <button
                  key={filter}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setSelectedFilter(filter)}
                  className={`px-3.5 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#141413] text-white'
                      : 'text-[#575652] hover:text-[#141413] hover:bg-[#F3F1EC]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Hairline Architectural Event List */}
        <div className="divide-y divide-[#E5E3DD]">
          {filteredEvents.map((event) => {
            const reservation = getRsvp(event.id);
            const seatsRemaining = Math.max(
              0,
              event.seatsTotal - event.seatsTaken - (reservation ? 1 : 0)
            );
            const relatedBook = event.relatedBookId
              ? BOOKS.find((b) => b.id === event.relatedBookId)
              : undefined;

            return (
              <article
                key={event.id}
                className="py-7 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start"
              >
                {/* Column 1: Date & Format Metadata */}
                <div className="lg:col-span-3 space-y-1.5">
                  <div className="flex items-center gap-2 text-sm font-medium text-[#141413]">
                    <Calendar className="w-4 h-4 text-[#575652] shrink-0" aria-hidden="true" />
                    <span className="tabular-nums">{event.dateLabel}</span>
                    <span aria-hidden="true" className="text-[#8C8A84]">·</span>
                    <span className="tabular-nums text-[#575652] font-normal">{event.timeLabel}</span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-[#575652]">
                    {event.isVirtual ? (
                      <Video className="w-3.5 h-3.5 shrink-0 text-[#1B4332]" aria-hidden="true" />
                    ) : (
                      <MapPin className="w-3.5 h-3.5 shrink-0 text-[#575652]" aria-hidden="true" />
                    )}
                    <span>{event.formatLabel}</span>
                  </div>
                </div>

                {/* Column 2: Title, Speaker & Description */}
                <div className="lg:col-span-6">
                  <div className="flex items-center gap-2 text-xs text-[#575652]">
                    <span className="font-medium text-[#1B4332]">{event.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{event.speaker}</span>
                  </div>

                  <h3 className="mt-1.5 font-serif text-xl font-medium leading-snug text-[#141413]">
                    {event.title}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-[#575652]">
                    {event.description}
                  </p>

                  {relatedBook && (
                    <button
                      type="button"
                      onClick={() => onSelectBook(relatedBook)}
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#141413] hover:text-[#1B4332] underline underline-offset-4 decoration-[#D4D1C8] hover:decoration-[#1B4332] transition-colors cursor-pointer"
                    >
                      <span>Featured Edition: {relatedBook.title}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {/* Column 3: Seat Availability & RSVP Action */}
                <div className="lg:col-span-3 flex flex-row lg:flex-col items-center lg:items-end justify-between gap-3 pt-1">
                  <span className="text-xs text-[#575652] tabular-nums">
                    {seatsRemaining > 0
                      ? `${seatsRemaining} of ${event.seatsTotal} seats open`
                      : 'Waitlist Only'}
                  </span>

                  {reservation ? (
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1B4332] bg-[#EDF2EF] rounded-md whitespace-nowrap">
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Seat Reserved</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCancelRsvp(event.id)}
                        className="text-xs text-[#73716C] hover:text-[#8B261D] underline underline-offset-2 cursor-pointer whitespace-nowrap"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openRsvpModal(event)}
                      className="px-4 py-2 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {event.isVirtual ? 'Join Gathering' : 'Reserve Seat'}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* RSVP Dialog */}
      {activeEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141413]/45 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rsvp-modal-title"
          onClick={() => setActiveEvent(null)}
        >
          <div
            className="w-full max-w-md bg-[#FAF9F7] border border-[#E5E3DD] rounded-lg shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[#E5E3DD] flex items-center justify-between gap-4">
              <span className="text-xs font-medium text-[#575652]">
                {activeEvent.category} · {activeEvent.dateLabel}
              </span>
              <button
                type="button"
                onClick={() => setActiveEvent(null)}
                aria-label="Close RSVP form"
                className="w-8 h-8 inline-flex items-center justify-center rounded-md text-[#575652] hover:text-[#141413] hover:bg-[#EFECE6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmRsvp} className="p-6 space-y-4">
              <div>
                <h3 id="rsvp-modal-title" className="font-serif text-xl font-medium text-[#141413]">
                  {activeEvent.title}
                </h3>
                <p className="mt-1 text-xs text-[#575652]">
                  {activeEvent.formatLabel} · {activeEvent.timeLabel}
                </p>
              </div>

              {rsvpError && (
                <div
                  role="alert"
                  className="p-3 text-xs font-medium text-[#8B261D] bg-[#FDECEA] border border-[#F5C6C2] rounded-md"
                >
                  {rsvpError}
                </div>
              )}

              <div>
                <label htmlFor="rsvp-name" className="block text-xs font-medium text-[#575652] mb-1.5">
                  Full Name
                </label>
                <input
                  id="rsvp-name"
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Henrik Lindqvist"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCD9D0] rounded-md text-[#141413] focus:border-[#1B4332] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="rsvp-email" className="block text-xs font-medium text-[#575652] mb-1.5">
                  Email Address
                </label>
                <input
                  id="rsvp-email"
                  type="email"
                  required
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  placeholder="reader@example.com"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCD9D0] rounded-md text-[#141413] focus:border-[#1B4332] focus:outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setActiveEvent(null)}
                  className="px-4 py-2.5 text-sm font-medium text-[#575652] hover:text-[#141413] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-md transition-colors cursor-pointer"
                >
                  Confirm Reservation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
