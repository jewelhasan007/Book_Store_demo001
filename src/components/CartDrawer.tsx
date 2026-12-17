import React, { useEffect, useState } from 'react';
import { ArrowLeft, Bookmark, CheckCircle2, Download, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { BOOKS } from '../data/books';
import { useStore } from '../context/StoreContext';
import { BookCoverArtwork } from './BookCoverArtwork';
import { downloadBookEditionPdf } from '../utils/pdfGenerator';

type DrawerStep = 'cart' | 'checkout' | 'confirmed';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    wishlist,
    isCartOpen,
    setIsCartOpen,
    setIsReadingListOpen,
    setIsSubscribeOpen,
    subscription,
    updateQuantity,
    removeFromCart,
    moveToSavedForLater,
    cartSubtotal,
    freeShippingThreshold,
    placeOrder,
    lastOrder,
    resetOrder,
  } = useStore();

  const [step, setStep] = useState<DrawerStep>('cart');
  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cod'>('card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [downloadedId, setDownloadedId] = useState<string | null>(null);

  useEffect(() => {
    if (lastOrder) {
      setStep('confirmed');
    } else if (isCartOpen && step === 'confirmed') {
      setStep('cart');
    }
  }, [isCartOpen, lastOrder, step]);

  useEffect(() => {
    if (!isCartOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsCartOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCartOpen, setIsCartOpen]);

  if (!isCartOpen) return null;

  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - cartSubtotal);
  const shippingCost = cart.length === 0 ? 0 : remainingForFreeShipping === 0 ? 0 : 8;
  const orderTotal = cartSubtotal + shippingCost;
  const shippingProgressPct = Math.min(100, (cartSubtotal / freeShippingThreshold) * 100);

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !email.trim() || !address.trim()) {
      setFormError('Please enter your full name, email address, and delivery address.');
      return;
    }
    if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 12 || !cardExpiry.trim() || cardCvc.trim().length < 3) {
        setFormError('Please enter valid card details to process payment and unlock PDFs.');
        return;
      }
    }
    setFormError(null);
    placeOrder({
      customerName: customerName.trim(),
      email: email.trim(),
      address: address.trim(),
      paymentMethod,
    });
    setStep('confirmed');
  };

  const handleClose = () => {
    setIsCartOpen(false);
    if (step === 'confirmed') {
      resetOrder();
      setStep('cart');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#141413]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag and Checkout"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md h-full bg-[#FAF9F7] border-l border-[#E5E3DD] shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-[#E5E3DD] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="Back to shopping bag"
                className="p-1.5 -ml-1.5 text-[#575652] hover:text-[#141413] rounded-md cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-serif text-lg font-medium text-[#141413]">
              {step === 'cart' && 'Shopping Bag'}
              {step === 'checkout' && 'Shipping & Payment'}
              {step === 'confirmed' && 'Order Confirmed'}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close shopping bag"
            className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#575652] hover:text-[#141413] hover:bg-[#EFECE6] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step 1: Cart Items */}
        {step === 'cart' && (
          <>
            {cart.length > 0 && (
              <div className="px-6 py-3.5 bg-[#F3F1EC] border-b border-[#E5E3DD]">
                <p className="text-xs text-[#3F3E3A]">
                  {remainingForFreeShipping === 0 ? (
                    <span className="font-medium text-[#1B4332]">
                      Complimentary archival shipping unlocked.
                    </span>
                  ) : (
                    <span>
                      Add{' '}
                      <span className="font-semibold tabular-nums text-[#141413]">
                        ${remainingForFreeShipping.toFixed(2)}
                      </span>{' '}
                      more for complimentary shipping.
                    </span>
                  )}
                </p>
                <div className="mt-2 h-1.5 w-full bg-[#DFDCD3] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#1B4332] transition-all duration-300"
                    style={{ width: `${shippingProgressPct}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-6">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <ShoppingBag className="w-8 h-8 text-[#8C8A84] mb-3" aria-hidden="true" />
                  <p className="font-serif text-lg text-[#141413]">Your bag is empty</p>
                  <p className="mt-1.5 text-sm text-[#575652] max-w-xs">
                    Browse our catalog of monographs, literary fiction, and design editions.
                  </p>
                  <div className="mt-6 flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={handleClose}
                      className="px-5 py-2.5 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-md transition-colors cursor-pointer"
                    >
                      Continue Browsing
                    </button>
                    {wishlist.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsCartOpen(false);
                          setIsReadingListOpen(true);
                        }}
                        className="px-5 py-2 text-xs font-medium text-[#1B4332] hover:underline cursor-pointer"
                      >
                        View Reading List ({wishlist.length} saved)
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <ul className="divide-y divide-[#E5E3DD]">
                  {cart.map((item) => {
                    const book = BOOKS.find((b) => b.id === item.bookId);
                    if (!book) return null;
                    const fmt =
                      book.formats.find((f) => f.name === item.formatName) ?? book.formats[0];

                    return (
                      <li
                        key={`${item.bookId}-${item.formatName}`}
                        className="py-5 first:pt-0 flex gap-4"
                      >
                        <div className="w-16 aspect-[3/4] rounded overflow-hidden border border-[#E5E3DD] shrink-0 bg-[#EFEDE8]">
                          <BookCoverArtwork book={book} />
                        </div>

                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="font-serif text-sm font-medium text-[#141413] leading-snug">
                                {book.title}
                              </h3>
                              <span className="text-sm font-semibold tabular-nums text-[#141413] shrink-0">
                                ${(fmt.price * item.quantity).toFixed(2)}
                              </span>
                            </div>
                            <p className="mt-0.5 text-xs text-[#575652]">
                              {book.author} · {fmt.name}
                            </p>
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="inline-flex items-center border border-[#DCD9D0] rounded bg-white">
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(item.bookId, item.formatName, item.quantity - 1)
                                }
                                aria-label={`Decrease quantity of ${book.title}`}
                                className="w-7 h-7 flex items-center justify-center text-[#575652] hover:text-[#141413] cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-7 text-center text-xs font-medium tabular-nums text-[#141413]">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(item.bookId, item.formatName, item.quantity + 1)
                                }
                                aria-label={`Increase quantity of ${book.title}`}
                                className="w-7 h-7 flex items-center justify-center text-[#575652] hover:text-[#141413] cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => moveToSavedForLater(item.bookId, item.formatName)}
                                aria-label={`Save ${book.title} for later`}
                                className="inline-flex items-center gap-1 text-xs text-[#575652] hover:text-[#1B4332] transition-colors cursor-pointer"
                              >
                                <Bookmark className="w-3.5 h-3.5" />
                                <span>Save</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => removeFromCart(item.bookId, item.formatName)}
                                aria-label={`Remove ${book.title} from bag`}
                                className="inline-flex items-center gap-1 text-xs text-[#73716C] hover:text-[#8B261D] transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Remove</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-6 border-t border-[#E5E3DD] bg-white space-y-4">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-[#575652]">
                    <span>Subtotal</span>
                    <span className="tabular-nums font-medium text-[#141413]">
                      ${cartSubtotal.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#575652]">
                    <span>Archival Shipping</span>
                    <span className="tabular-nums font-medium text-[#141413]">
                      {shippingCost === 0 ? 'Free' : `$${shippingCost.toFixed(2)}`}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-[#EAE7E0] flex justify-between text-base font-semibold text-[#141413]">
                    <span>Total</span>
                    <span className="tabular-nums">${orderTotal.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="w-full py-3 px-4 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-md transition-colors cursor-pointer"
                >
                  Proceed to Checkout
                </button>
              </div>
            )}
          </>
        )}

        {/* Step 2: Checkout Form */}
        {step === 'checkout' && (
          <form onSubmit={handleCheckoutSubmit} className="flex-1 flex flex-col overflow-y-auto">
            <div className="flex-1 px-6 py-6 space-y-5">
              {formError && (
                <div
                  role="alert"
                  className="p-3 text-xs font-medium text-[#8B261D] bg-[#FDECEA] border border-[#F5C6C2] rounded-md"
                >
                  {formError}
                </div>
              )}

              <div>
                <label htmlFor="checkout-name" className="block text-xs font-medium text-[#575652] mb-1.5">
                  Full Name
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Clara Vance"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCD9D0] rounded-md text-[#141413] focus:border-[#1B4332] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="checkout-email" className="block text-xs font-medium text-[#575652] mb-1.5">
                  Email for Receipt
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="reader@example.com"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCD9D0] rounded-md text-[#141413] focus:border-[#1B4332] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="checkout-address" className="block text-xs font-medium text-[#575652] mb-1.5">
                  Delivery Address &amp; Postal Code
                </label>
                <textarea
                  id="checkout-address"
                  rows={3}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="418 Linden Street, Apt 3B, Portland, OR 97205"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCD9D0] rounded-md text-[#141413] focus:border-[#1B4332] focus:outline-none resize-none"
                />
              </div>

              <div>
                <span className="block text-xs font-medium text-[#575652] mb-2">
                  Payment Method
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`px-3 py-2.5 text-xs font-medium rounded-md border text-left transition-colors cursor-pointer ${
                      paymentMethod === 'card'
                        ? 'border-[#1B4332] bg-[#1B4332]/5 text-[#141413]'
                        : 'border-[#DCD9D0] bg-white text-[#575652]'
                    }`}
                  >
                    Card Payment
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`px-3 py-2.5 text-xs font-medium rounded-md border text-left transition-colors cursor-pointer ${
                      paymentMethod === 'cod'
                        ? 'border-[#1B4332] bg-[#1B4332]/5 text-[#141413]'
                        : 'border-[#DCD9D0] bg-white text-[#575652]'
                    }`}
                  >
                    Cash on Delivery
                  </button>
                </div>
              </div>

              {paymentMethod === 'card' && (
                <div className="p-4 bg-[#F3F1EC] border border-[#E5E3DD] rounded-md space-y-3">
                  <p className="text-xs font-medium text-[#141413]">
                    Card Details · Unlocks instant PDF download
                  </p>
                  <div>
                    <label htmlFor="checkout-card" className="block text-xs text-[#575652] mb-1">
                      Card Number
                    </label>
                    <input
                      id="checkout-card"
                      type="text"
                      inputMode="numeric"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="4242 4242 4242 4242"
                      className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#DCD9D0] rounded-md text-[#141413] focus:border-[#1B4332] focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label htmlFor="checkout-exp" className="block text-xs text-[#575652] mb-1">
                        MM/YY
                      </label>
                      <input
                        id="checkout-exp"
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder="08/29"
                        className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#DCD9D0] rounded-md text-[#141413] focus:border-[#1B4332] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="checkout-cvc" className="block text-xs text-[#575652] mb-1">
                        CVC
                      </label>
                      <input
                        id="checkout-cvc"
                        type="text"
                        inputMode="numeric"
                        value={cardCvc}
                        onChange={(e) => setCardCvc(e.target.value)}
                        placeholder="424"
                        className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#DCD9D0] rounded-md text-[#141413] focus:border-[#1B4332] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-[#E5E3DD] bg-white space-y-4">
              <div className="flex justify-between text-sm font-semibold text-[#141413]">
                <span>Amount Due</span>
                <span className="tabular-nums">${orderTotal.toFixed(2)}</span>
              </div>
              <button
                type="submit"
                className="w-full py-3 px-4 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-md transition-colors cursor-pointer"
              >
                Confirm Order
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Order Confirmed Receipt */}
        {step === 'confirmed' && lastOrder && (
          <div className="flex-1 flex flex-col justify-between overflow-y-auto px-6 py-8">
            <div>
              <div className="flex items-center gap-2.5 text-[#1B4332]">
                <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                <span className="text-xs font-semibold uppercase tracking-wide">
                  Order {lastOrder.orderNumber} Confirmed
                </span>
              </div>

              <h3 className="mt-3 font-serif text-2xl font-medium text-[#141413]">
                Preparing Shipment
              </h3>
              <p className="mt-2 text-sm text-[#575652]">
                Thank you, {lastOrder.customerName}. A dispatch confirmation has been prepared for{' '}
                <span className="text-[#141413] font-medium">{lastOrder.email}</span>.
              </p>

              <div className="mt-6 pt-5 border-t border-[#E5E3DD] space-y-3">
                {lastOrder.items.map((item, idx) => {
                  const book = BOOKS.find((b) => b.id === item.bookId);
                  const canDownloadPdf = lastOrder.paymentMethod === 'card' || Boolean(subscription);

                  return (
                    <div key={idx} className="space-y-1.5">
                      <div className="flex justify-between text-sm gap-4">
                        <span className="text-[#141413]">
                          {item.quantity} × {item.title}{' '}
                          <span className="text-xs text-[#73716C]">({item.formatName})</span>
                        </span>
                        <span className="tabular-nums font-medium text-[#141413] shrink-0">
                          ${(item.unitPrice * item.quantity).toFixed(2)}
                        </span>
                      </div>

                      {book && canDownloadPdf && (
                        <div>
                          <button
                            type="button"
                            onClick={() => {
                              downloadBookEditionPdf(book, lastOrder.customerName);
                              setDownloadedId(book.id);
                              window.setTimeout(() => setDownloadedId(null), 1800);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1B4332] bg-[#EDF2EF] hover:bg-[#DCE7E0] rounded transition-colors cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              {downloadedId === book.id
                                ? 'PDF Downloaded'
                                : 'Download Digital Edition PDF'}
                            </span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}

                <div className="pt-3 border-t border-[#E5E3DD] space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#575652]">
                    <span>Shipping</span>
                    <span className="tabular-nums">
                      {lastOrder.shipping === 0 ? 'Free' : `$${lastOrder.shipping.toFixed(2)}`}
                    </span>
                  </div>
                  <div className="flex justify-between font-semibold text-[#141413]">
                    <span>
                      Total ({lastOrder.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Paid'})
                    </span>
                    <span className="tabular-nums">${lastOrder.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {lastOrder.paymentMethod === 'cod' && !subscription && (
                <div className="mt-5 p-4 bg-[#F3F1EC] border border-[#E5E3DD] rounded-md text-xs text-[#575652] space-y-2">
                  <p className="font-medium text-[#141413]">Digital PDF Editions</p>
                  <p>
                    PDF downloads unlock once Cash on Delivery payment is collected, or immediately with an active Press Digital Pass.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      handleClose();
                      setIsSubscribeOpen(true);
                    }}
                    className="font-semibold text-[#1B4332] underline underline-offset-2 cursor-pointer"
                  >
                    Subscribe to Digital Pass ($14/mo)
                  </button>
                </div>
              )}

              <div className="mt-4 p-4 bg-[#F3F1EC] rounded-md text-xs text-[#575652] space-y-1">
                <p className="font-medium text-[#141413]">Delivery Destination</p>
                <p>{lastOrder.address}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="mt-8 w-full py-3 px-4 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-md transition-colors cursor-pointer"
            >
              Return to Bookshop
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
