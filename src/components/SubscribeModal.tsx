import React, { useEffect, useState } from 'react';
import { CheckCircle2, Download, FileText, Lock, X } from 'lucide-react';
import { BOOKS } from '../data/books';
import { SUBSCRIPTION_PLANS, useStore } from '../context/StoreContext';
import { SubscriptionPlanId } from '../types/book';
import { downloadBookEditionPdf } from '../utils/pdfGenerator';

export const SubscribeModal: React.FC = () => {
  const {
    isSubscribeOpen,
    setIsSubscribeOpen,
    subscription,
    subscribePass,
    cancelSubscription,
  } = useStore();

  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlanId>('monthly');
  const [subscriberName, setSubscriberName] = useState('');
  const [email, setEmail] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [downloadedBookId, setDownloadedBookId] = useState<string | null>(null);

  useEffect(() => {
    if (!isSubscribeOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsSubscribeOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSubscribeOpen, setIsSubscribeOpen]);

  if (!isSubscribeOpen) return null;

  const activePlan = SUBSCRIPTION_PLANS[selectedPlan];

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = cardNumber.replace(/\D/g, '');
    if (!subscriberName.trim() || !email.trim()) {
      setError('Please enter your full name and email address.');
      return;
    }
    if (digits.length < 12) {
      setError('Please enter a valid 16-digit card number to activate your pass.');
      return;
    }
    if (!expiry.trim() || cvc.trim().length < 3) {
      setError('Please enter your card expiration date and security code.');
      return;
    }

    setError(null);
    subscribePass({
      planId: selectedPlan,
      subscriberName: subscriberName.trim(),
      email: email.trim(),
      cardNumber,
    });
  };

  const handleDownloadPdf = (bookId: string) => {
    const book = BOOKS.find((b) => b.id === bookId);
    if (!book) return;
    downloadBookEditionPdf(book, subscription?.subscriberName);
    setDownloadedBookId(bookId);
    window.setTimeout(() => setDownloadedBookId(null), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141413]/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="subscribe-modal-title"
      onClick={() => setIsSubscribeOpen(false)}
    >
      <div
        className="w-full max-w-xl max-h-[90vh] bg-[#FAF9F7] border border-[#E5E3DD] rounded-lg shadow-2xl overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 px-6 py-4 bg-[#FAF9F7]/95 backdrop-blur-sm border-b border-[#E5E3DD] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#1B4332]" aria-hidden="true" />
            <span className="text-xs font-medium text-[#575652]">
              Alder &amp; Folio Press Membership
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsSubscribeOpen(false)}
            aria-label="Close subscription dialog"
            className="w-8 h-8 inline-flex items-center justify-center rounded-md text-[#575652] hover:text-[#141413] hover:bg-[#EFECE6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!subscription ? (
          <form onSubmit={handleSubscribe} className="p-6 sm:p-8 space-y-6">
            <div>
              <h2
                id="subscribe-modal-title"
                className="font-serif text-2xl font-medium text-[#141413]"
              >
                Subscribe to the Digital Archive
              </h2>
              <p className="mt-1.5 text-sm text-[#575652]">
                Unlock instant PDF downloads for every monograph, essay collection, and literary edition in our catalog immediately after payment.
              </p>
            </div>

            {/* Plan Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(['monthly', 'annual'] as const).map((planKey) => {
                const plan = SUBSCRIPTION_PLANS[planKey];
                const active = selectedPlan === planKey;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setSelectedPlan(plan.id)}
                    className={`p-4 rounded-md border text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#1B4332] bg-[#1B4332]/5'
                        : 'border-[#DCD9D0] bg-white hover:border-[#141413]'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-serif text-base font-medium text-[#141413]">
                        {plan.name}
                      </span>
                      <span className="text-base font-semibold tabular-nums text-[#141413]">
                        ${plan.price}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#1B4332] font-medium">
                      Billed {plan.cadence}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#575652]">
                      {plan.summary}
                    </p>
                  </button>
                );
              })}
            </div>

            {error && (
              <div
                role="alert"
                className="p-3 text-xs font-medium text-[#8B261D] bg-[#FDECEA] border border-[#F5C6C2] rounded-md"
              >
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sub-name" className="block text-xs font-medium text-[#575652] mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="sub-name"
                    type="text"
                    required
                    value={subscriberName}
                    onChange={(e) => setSubscriberName(e.target.value)}
                    placeholder="Clara Vance"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCD9D0] rounded-md text-[#141413] focus:border-[#1B4332] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="sub-email" className="block text-xs font-medium text-[#575652] mb-1.5">
                    Email for Digital Access
                  </label>
                  <input
                    id="sub-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="reader@example.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCD9D0] rounded-md text-[#141413] focus:border-[#1B4332] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="sub-card" className="block text-xs font-medium text-[#575652] mb-1.5">
                  Card Number
                </label>
                <input
                  id="sub-card"
                  type="text"
                  inputMode="numeric"
                  required
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  placeholder="4242 4242 4242 4242"
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-[#DCD9D0] rounded-md text-[#141413] focus:border-[#1B4332] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sub-expiry" className="block text-xs font-medium text-[#575652] mb-1.5">
                    Expiration (MM/YY)
                  </label>
                  <input
                    id="sub-expiry"
                    type="text"
                    required
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    placeholder="08/29"
                    className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-[#DCD9D0] rounded-md text-[#141413] focus:border-[#1B4332] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="sub-cvc" className="block text-xs font-medium text-[#575652] mb-1.5">
                    CVC
                  </label>
                  <input
                    id="sub-cvc"
                    type="text"
                    inputMode="numeric"
                    required
                    value={cvc}
                    onChange={(e) => setCvc(e.target.value)}
                    placeholder="424"
                    className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-[#DCD9D0] rounded-md text-[#141413] focus:border-[#1B4332] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 space-y-3">
              <button
                type="submit"
                className="w-full py-3 px-4 inline-flex items-center justify-center gap-2 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-md transition-colors cursor-pointer"
              >
                <Lock className="w-4 h-4" aria-hidden="true" />
                <span>
                  Pay ${activePlan.price.toFixed(2)} &amp; Unlock PDFs
                </span>
              </button>
              <p className="text-center text-xs text-[#73716C]">
                Cancel anytime. Instant PDF edition downloads unlock immediately upon payment.
              </p>
            </div>
          </form>
        ) : (
          <div className="p-6 sm:p-8 space-y-6">
            <div className="p-4 rounded-md bg-[#EDF2EF] border border-[#D8E2DC]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[#1B4332]">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span className="text-xs font-semibold">
                    Active · {subscription.planName}
                  </span>
                </div>
                <span className="font-mono text-xs tabular-nums text-[#3F3E3A]">
                  Card •••• {subscription.cardLast4}
                </span>
              </div>
              <p className="mt-2 text-xs text-[#3F3E3A]">
                Licensed to <span className="font-medium text-[#141413]">{subscription.subscriberName}</span> ({subscription.email}) · Renews {subscription.nextBillingDate}
              </p>
            </div>

            <div>
              <h3 className="font-serif text-lg font-medium text-[#141413]">
                Digital Edition PDF Library
              </h3>
              <p className="mt-1 text-xs text-[#575652]">
                All {BOOKS.length} curated editions are unlocked for immediate PDF download.
              </p>

              <ul className="mt-4 divide-y divide-[#E5E3DD] border-t border-b border-[#E5E3DD]">
                {BOOKS.map((book) => (
                  <li
                    key={book.id}
                    className="py-3 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="font-serif text-sm font-medium text-[#141413] truncate">
                        {book.title}
                      </p>
                      <p className="text-xs text-[#575652] truncate">
                        {book.author} · {book.pages} pages
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDownloadPdf(book.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#141413] bg-white border border-[#DCD9D0] hover:bg-[#1B4332] hover:text-white hover:border-[#1B4332] rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {downloadedBookId === book.id ? 'Downloaded' : 'Download PDF'}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center justify-between gap-4 pt-1">
              <button
                type="button"
                onClick={cancelSubscription}
                className="text-xs text-[#73716C] hover:text-[#8B261D] underline underline-offset-2 cursor-pointer"
              >
                Cancel Subscription
              </button>
              <button
                type="button"
                onClick={() => setIsSubscribeOpen(false)}
                className="px-4 py-2 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-md transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
