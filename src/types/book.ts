export type BookCategory =
  | 'Architecture'
  | 'Fiction'
  | 'Design & Type'
  | 'Botany & Nature'
  | 'Essays'
  | 'Photography';

export type FormatName = 'Hardcover' | 'Paperback' | 'Signed Edition';

export interface BookFormat {
  name: FormatName;
  price: number;
  inStock: boolean;
  isbn: string;
}

export interface BespokeCoverConfig {
  bg: string;
  ink: string;
  accent: string;
  motif: 'arch' | 'waves' | 'prism' | 'grid';
  editionLabel: string;
}

export interface Book {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  author: string;
  category: BookCategory;
  year: number;
  pages: number;
  publisher: string;
  dimensions: string;
  featuredTag?: string;
  isStaffPick?: boolean;
  coverImage?: string;
  bespokeCover?: BespokeCoverConfig;
  description: string;
  excerpt: string[];
  tableOfContents: string[];
  formats: BookFormat[];
}

export interface CartItem {
  bookId: string;
  formatName: FormatName;
  quantity: number;
}

export interface OrderConfirmation {
  orderNumber: string;
  customerName: string;
  email: string;
  address: string;
  paymentMethod: 'card' | 'cod';
  items: Array<{
    bookId: string;
    title: string;
    author: string;
    formatName: FormatName;
    quantity: number;
    unitPrice: number;
  }>;
  subtotal: number;
  shipping: number;
  total: number;
  placedAt: string;
}

export type EventCategory = 'Author Talk' | 'Workshop' | 'Book Club';

export interface BookshopEvent {
  id: string;
  title: string;
  category: EventCategory;
  dateLabel: string;
  timeLabel: string;
  formatLabel: string;
  isVirtual: boolean;
  speaker: string;
  description: string;
  relatedBookId?: string;
  seatsTotal: number;
  seatsTaken: number;
}

export type SubscriptionPlanId = 'monthly' | 'annual';

export interface SubscriptionRecord {
  planId: SubscriptionPlanId;
  planName: string;
  price: number;
  subscriberName: string;
  email: string;
  subscribedAt: string;
  nextBillingDate: string;
  cardLast4: string;
}
