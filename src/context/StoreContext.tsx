import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { BOOKS } from '../data/books';
import {
  CartItem,
  FormatName,
  OrderConfirmation,
  SubscriptionPlanId,
  SubscriptionRecord,
} from '../types/book';

export interface SharedReadingList {
  title: string;
  bookIds: string[];
}

export const SUBSCRIPTION_PLANS: Record<
  SubscriptionPlanId,
  { id: SubscriptionPlanId; name: string; price: number; cadence: string; summary: string }
> = {
  monthly: {
    id: 'monthly',
    name: 'Reader Digital Pass',
    price: 14,
    cadence: 'per month',
    summary: 'Unlimited PDF downloads of every catalog monograph, essay collection, and novel.',
  },
  annual: {
    id: 'annual',
    name: 'Patron Archive Pass',
    price: 120,
    cadence: 'per year',
    summary: 'Full PDF archive access for twelve months plus priority seating at author readings.',
  },
};

interface StoreContextValue {
  cart: CartItem[];
  wishlist: string[];
  readingListTitle: string;
  setReadingListTitle: (title: string) => void;
  readingNotes: Record<string, string>;
  setReadingNote: (bookId: string, note: string) => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isReadingListOpen: boolean;
  setIsReadingListOpen: (open: boolean) => void;
  isSubscribeOpen: boolean;
  setIsSubscribeOpen: (open: boolean) => void;
  subscription: SubscriptionRecord | null;
  purchasedPdfBookIds: string[];
  hasPdfAccess: (bookId: string) => boolean;
  subscribePass: (details: {
    planId: SubscriptionPlanId;
    subscriberName: string;
    email: string;
    cardNumber: string;
  }) => SubscriptionRecord;
  cancelSubscription: () => void;
  addToCart: (bookId: string, formatName: FormatName, quantity?: number) => void;
  updateQuantity: (bookId: string, formatName: FormatName, quantity: number) => void;
  removeFromCart: (bookId: string, formatName: FormatName) => void;
  moveToSavedForLater: (bookId: string, formatName: FormatName) => void;
  moveWishlistBookToBag: (bookId: string) => void;
  clearCart: () => void;
  toggleWishlist: (bookId: string) => void;
  isWishlisted: (bookId: string) => boolean;
  clearWishlist: () => void;
  getShareableReadingListUrl: () => string;
  sharedReadingList: SharedReadingList | null;
  importSharedList: () => void;
  dismissSharedList: () => void;
  cartCount: number;
  cartSubtotal: number;
  freeShippingThreshold: number;
  lastAddedBanner: string | null;
  lastOrder: OrderConfirmation | null;
  placeOrder: (details: {
    customerName: string;
    email: string;
    address: string;
    paymentMethod: 'card' | 'cod';
  }) => OrderConfirmation;
  resetOrder: () => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const CART_STORAGE_KEY = 'alder_folio_cart_v1';
const WISHLIST_STORAGE_KEY = 'alder_folio_wishlist_v1';
const LIST_TITLE_STORAGE_KEY = 'alder_folio_list_title_v1';
const LIST_NOTES_STORAGE_KEY = 'alder_folio_list_notes_v1';
const SUBSCRIPTION_STORAGE_KEY = 'alder_folio_subscription_v1';
const PURCHASED_PDFS_STORAGE_KEY = 'alder_folio_purchased_pdfs_v1';
const FREE_SHIPPING_THRESHOLD = 75;

function parseSharedListFromUrl(): SharedReadingList | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const rawList = params.get('list');
    if (!rawList) return null;

    const validIds = rawList
      .split(',')
      .map((id) => id.trim())
      .filter((id) => BOOKS.some((b) => b.id === id));

    if (validIds.length === 0) return null;

    const rawTitle = params.get('title')?.trim();
    return {
      title: rawTitle || 'Shared Reading List',
      bookIds: Array.from(new Set(validIds)),
    };
  } catch {
    return null;
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [readingListTitle, setReadingListTitle] = useState<string>(() => {
    try {
      return localStorage.getItem(LIST_TITLE_STORAGE_KEY) || 'My Reading List';
    } catch {
      return 'My Reading List';
    }
  });

  const [readingNotes, setReadingNotes] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem(LIST_NOTES_STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [subscription, setSubscription] = useState<SubscriptionRecord | null>(() => {
    try {
      const saved = localStorage.getItem(SUBSCRIPTION_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [purchasedPdfBookIds, setPurchasedPdfBookIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(PURCHASED_PDFS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [sharedReadingList, setSharedReadingList] = useState<SharedReadingList | null>(() =>
    parseSharedListFromUrl()
  );

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isReadingListOpen, setIsReadingListOpen] = useState<boolean>(() =>
    Boolean(parseSharedListFromUrl())
  );
  const [isSubscribeOpen, setIsSubscribeOpen] = useState(false);
  const [lastAddedBanner, setLastAddedBanner] = useState<string | null>(null);
  const [lastOrder, setLastOrder] = useState<OrderConfirmation | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem(LIST_TITLE_STORAGE_KEY, readingListTitle);
    } catch {
      // Ignore storage quota errors
    }
  }, [readingListTitle]);

  useEffect(() => {
    try {
      localStorage.setItem(LIST_NOTES_STORAGE_KEY, JSON.stringify(readingNotes));
    } catch {
      // Ignore storage quota errors
    }
  }, [readingNotes]);

  useEffect(() => {
    try {
      if (subscription) {
        localStorage.setItem(SUBSCRIPTION_STORAGE_KEY, JSON.stringify(subscription));
      } else {
        localStorage.removeItem(SUBSCRIPTION_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [subscription]);

  useEffect(() => {
    try {
      localStorage.setItem(PURCHASED_PDFS_STORAGE_KEY, JSON.stringify(purchasedPdfBookIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [purchasedPdfBookIds]);

  useEffect(() => {
    if (!lastAddedBanner) return;
    const timer = window.setTimeout(() => setLastAddedBanner(null), 2600);
    return () => window.clearTimeout(timer);
  }, [lastAddedBanner]);

  const hasPdfAccess = useCallback(
    (bookId: string) => Boolean(subscription) || purchasedPdfBookIds.includes(bookId),
    [subscription, purchasedPdfBookIds]
  );

  const subscribePass = useCallback(
    (details: {
      planId: SubscriptionPlanId;
      subscriberName: string;
      email: string;
      cardNumber: string;
    }): SubscriptionRecord => {
      const plan = SUBSCRIPTION_PLANS[details.planId];
      const now = new Date();
      const nextDate = new Date(now);
      if (details.planId === 'annual') {
        nextDate.setFullYear(nextDate.getFullYear() + 1);
      } else {
        nextDate.setMonth(nextDate.getMonth() + 1);
      }

      const digits = details.cardNumber.replace(/\D/g, '');
      const cardLast4 = digits.slice(-4) || '4242';

      const record: SubscriptionRecord = {
        planId: plan.id,
        planName: plan.name,
        price: plan.price,
        subscriberName: details.subscriberName,
        email: details.email,
        subscribedAt: now.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
        nextBillingDate: nextDate.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
        cardLast4,
      };

      setSubscription(record);
      setLastAddedBanner(`${plan.name} active — PDF downloads unlocked`);
      return record;
    },
    []
  );

  const cancelSubscription = useCallback(() => {
    setSubscription(null);
    setLastAddedBanner('Subscription cancelled');
  }, []);

  const addToCart = useCallback((bookId: string, formatName: FormatName, quantity = 1) => {
    const book = BOOKS.find((b) => b.id === bookId);
    if (!book) return;

    setLastOrder(null);
    setCart((prev) => {
      const existing = prev.find((item) => item.bookId === bookId && item.formatName === formatName);
      if (existing) {
        return prev.map((item) =>
          item.bookId === bookId && item.formatName === formatName
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { bookId, formatName, quantity }];
    });
    setLastAddedBanner(`Added "${book.title}" (${formatName}) to bag`);
  }, []);

  const updateQuantity = useCallback((bookId: string, formatName: FormatName, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) =>
        prev.filter((item) => !(item.bookId === bookId && item.formatName === formatName))
      );
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.bookId === bookId && item.formatName === formatName
          ? { ...item, quantity }
          : item
      )
    );
  }, []);

  const removeFromCart = useCallback((bookId: string, formatName: FormatName) => {
    setCart((prev) =>
      prev.filter((item) => !(item.bookId === bookId && item.formatName === formatName))
    );
  }, []);

  const moveToSavedForLater = useCallback((bookId: string, formatName: FormatName) => {
    const book = BOOKS.find((b) => b.id === bookId);
    setCart((prev) =>
      prev.filter((item) => !(item.bookId === bookId && item.formatName === formatName))
    );
    setWishlist((prev) => (prev.includes(bookId) ? prev : [...prev, bookId]));
    if (book) {
      setLastAddedBanner(`Saved "${book.title}" to your reading list`);
    }
  }, []);

  const moveWishlistBookToBag = useCallback(
    (bookId: string) => {
      const book = BOOKS.find((b) => b.id === bookId);
      if (!book) return;
      const fmt = book.formats.find((f) => f.inStock) ?? book.formats[0];
      if (!fmt.inStock) return;
      addToCart(bookId, fmt.name, 1);
    },
    [addToCart]
  );

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback((bookId: string) => {
    const book = BOOKS.find((b) => b.id === bookId);
    setWishlist((prev) => {
      const exists = prev.includes(bookId);
      if (book) {
        setLastAddedBanner(
          exists
            ? `Removed "${book.title}" from reading list`
            : `Bookmarked "${book.title}" to reading list`
        );
      }
      return exists ? prev.filter((id) => id !== bookId) : [...prev, bookId];
    });
  }, []);

  const isWishlisted = useCallback((bookId: string) => wishlist.includes(bookId), [wishlist]);

  const clearWishlist = useCallback(() => {
    setWishlist([]);
  }, []);

  const setReadingNote = useCallback((bookId: string, note: string) => {
    setReadingNotes((prev) => ({ ...prev, [bookId]: note }));
  }, []);

  const getShareableReadingListUrl = useCallback(() => {
    const url = new URL(window.location.href);
    url.search = '';
    if (wishlist.length > 0) {
      url.searchParams.set('list', wishlist.join(','));
      if (readingListTitle.trim()) {
        url.searchParams.set('title', readingListTitle.trim());
      }
    }
    return url.toString();
  }, [wishlist, readingListTitle]);

  const cleanUrlParams = () => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('list');
      url.searchParams.delete('title');
      window.history.replaceState({}, '', url.pathname + url.search + url.hash);
    } catch {
      // Ignore history errors
    }
  };

  const importSharedList = useCallback(() => {
    if (!sharedReadingList) return;
    setWishlist((prev) => Array.from(new Set([...prev, ...sharedReadingList.bookIds])));
    setLastAddedBanner(`Saved ${sharedReadingList.bookIds.length} shared titles to your reading list`);
    setSharedReadingList(null);
    cleanUrlParams();
  }, [sharedReadingList]);

  const dismissSharedList = useCallback(() => {
    setSharedReadingList(null);
    cleanUrlParams();
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const cartSubtotal = cart.reduce((sum, item) => {
    const book = BOOKS.find((b) => b.id === item.bookId);
    const fmt = book?.formats.find((f) => f.name === item.formatName) ?? book?.formats[0];
    return sum + (fmt ? fmt.price * item.quantity : 0);
  }, 0);

  const placeOrder = useCallback(
    (details: {
      customerName: string;
      email: string;
      address: string;
      paymentMethod: 'card' | 'cod';
    }): OrderConfirmation => {
      const orderItems = cart.map((item) => {
        const book = BOOKS.find((b) => b.id === item.bookId)!;
        const fmt = book.formats.find((f) => f.name === item.formatName) ?? book.formats[0];
        return {
          bookId: book.id,
          title: book.title,
          author: book.author,
          formatName: item.formatName,
          quantity: item.quantity,
          unitPrice: fmt.price,
        };
      });

      const subtotal = orderItems.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
      const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 8;
      const randomNum = Math.floor(1000 + Math.random() * 9000);

      if (details.paymentMethod === 'card') {
        const newlyPurchasedIds = orderItems.map((i) => i.bookId);
        setPurchasedPdfBookIds((prev) => Array.from(new Set([...prev, ...newlyPurchasedIds])));
      }

      const confirmation: OrderConfirmation = {
        orderNumber: `AF-${randomNum}`,
        customerName: details.customerName,
        email: details.email,
        address: details.address,
        paymentMethod: details.paymentMethod,
        items: orderItems,
        subtotal,
        shipping,
        total: subtotal + shipping,
        placedAt: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
      };

      setLastOrder(confirmation);
      setCart([]);
      return confirmation;
    },
    [cart]
  );

  const resetOrder = useCallback(() => {
    setLastOrder(null);
  }, []);

  return (
    <StoreContext.Provider
      value={{
        cart,
        wishlist,
        readingListTitle,
        setReadingListTitle,
        readingNotes,
        setReadingNote,
        isCartOpen,
        setIsCartOpen,
        isReadingListOpen,
        setIsReadingListOpen,
        isSubscribeOpen,
        setIsSubscribeOpen,
        subscription,
        purchasedPdfBookIds,
        hasPdfAccess,
        subscribePass,
        cancelSubscription,
        addToCart,
        updateQuantity,
        removeFromCart,
        moveToSavedForLater,
        moveWishlistBookToBag,
        clearCart,
        toggleWishlist,
        isWishlisted,
        clearWishlist,
        getShareableReadingListUrl,
        sharedReadingList,
        importSharedList,
        dismissSharedList,
        cartCount,
        cartSubtotal,
        freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
        lastAddedBanner,
        lastOrder,
        placeOrder,
        resetOrder,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return ctx;
}
