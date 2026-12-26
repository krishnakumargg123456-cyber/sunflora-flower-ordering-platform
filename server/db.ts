import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

export interface StoredProfile {
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  photoUrl?: string;
  dateOfBirth?: string;
  anniversaryDate?: string;
  city?: string;
  pincode?: string;
  bio?: string;
  favoriteFlower?: string;
  defaultDeliveryNote?: string;
  prefs: {
    orderUpdates: boolean;
    seasonalOffers: boolean;
    giftReminders: boolean;
  };
  updatedAt: string;
}

export interface StoredAddress {
  id: string;
  fullName: string;
  mobile: string;
  pincode: string;
  flat: string;
  street: string;
  landmark: string;
  city: string;
  state: string;
  type: 'Home' | 'Work' | 'Other';
  isDefault: boolean;
}

export interface StoredReminder {
  id: string;
  title: string;
  occasion: 'Birthday' | 'Anniversary' | 'Wedding' | 'Other';
  date: string;
  recipientName?: string;
  notes?: string;
  channel: 'Email' | 'SMS' | 'In-app';
}

export interface StoredDiaryNote {
  id: string;
  bouquetTitle: string;
  recipientName?: string;
  senderName?: string;
  occasionTag: string;
  message: string;
  createdAt: string;
}

export type PaymentMethod = 'cod' | 'upi' | 'card' | 'netbanking' | 'razorpay';
export type PaymentStatus = 'cod_pending' | 'pending' | 'paid' | 'failed' | 'refunded';
export type OrderStatus =
  | 'placed'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export interface StoredShippingAddress {
  fullName: string;
  phone: string;
  email?: string;
  flat: string;
  street: string;
  landmark?: string;
  area: string;
  city: string;
  state: string;
  pincode: string;
  addressType?: 'Home' | 'Work' | 'Other';
}

export interface StoredOrder {
  orderId: string;
  userId?: string;
  placedAt: string;
  city: string;
  pincode: string;
  area: string;
  deliveryDate: string;
  deliverySlot: string;
  recipientName: string;
  customerPhone?: string;
  customerEmail?: string;
  shippingAddress?: StoredShippingAddress;
  items: Array<{
    id: string;
    productId: string;
    name: string;
    subtitle: string;
    image: string;
    unitPrice: number;
    quantity: number;
    note?: string;
  }>;
  couponCode?: string;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentProvider: 'cod' | 'razorpay';
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  paidAt?: string;
  failureReason?: string;
  stageIndex: number;
  cancelled?: boolean;
}

export interface StoredCustomBouquet {
  id: string;
  userId?: string;
  title: string;
  stems: Array<{ flowerId: string; colorId: string; count: number }>;
  totalStems: number;
  estimatedTotal: number;
  createdAt: string;
}

export interface StoredContactMessage {
  ticketId: string;
  name: string;
  email: string;
  phone?: string;
  topic: string;
  message: string;
  createdAt: string;
  status: 'open' | 'replied' | 'resolved';
}

export interface StoredReview {
  id: string;
  name: string;
  area: string;
  product: string;
  rating: number;
  text: string;
  verified: boolean;
  createdAt: string;
}

export interface ProductOverride {
  price?: number;
  mrp?: number | null;
  available?: boolean;
  sameDayEligible?: boolean;
  isSeasonal?: boolean;
}

export interface ZoneOverride {
  sameDay?: boolean;
  deliveryFee?: number;
  cutoff?: string;
}

export interface SunfloraDatabase {
  profiles: Record<string, StoredProfile>;
  addresses: Record<string, StoredAddress[]>;
  reminders: Record<string, StoredReminder[]>;
  wishlist: Record<string, string[]>;
  orders: Record<string, StoredOrder[]>;
  diary: Record<string, StoredDiaryNote[]>;
  newsletter: Array<{ email: string; subscribedAt: string }>;
  customBouquets: StoredCustomBouquet[];
  contacts: StoredContactMessage[];
  reviews: StoredReview[];
  catalogOverrides: Record<string, ProductOverride>;
  zoneOverrides: Record<string, ZoneOverride>;
  announcementOverride: string | null;
}

const EMPTY_DB: SunfloraDatabase = {
  profiles: {},
  addresses: {},
  reminders: {},
  wishlist: {},
  orders: {},
  diary: {},
  newsletter: [],
  customBouquets: [],
  contacts: [],
  reviews: [],
  catalogOverrides: {},
  zoneOverrides: {},
  announcementOverride: null,
};

function ensureDbFile(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(EMPTY_DB, null, 2), 'utf8');
  }
}

export function readDb(): SunfloraDatabase {
  ensureDbFile();
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8').replace(/^\uFEFF/, '');
    const parsed = JSON.parse(raw) as Partial<SunfloraDatabase>;
    return {
      profiles: parsed.profiles ?? {},
      addresses: parsed.addresses ?? {},
      reminders: parsed.reminders ?? {},
      wishlist: parsed.wishlist ?? {},
      orders: parsed.orders ?? {},
      diary: parsed.diary ?? {},
      newsletter: Array.isArray(parsed.newsletter) ? parsed.newsletter : [],
      customBouquets: Array.isArray(parsed.customBouquets) ? parsed.customBouquets : [],
      contacts: Array.isArray(parsed.contacts) ? parsed.contacts : [],
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
      catalogOverrides: parsed.catalogOverrides ?? {},
      zoneOverrides: parsed.zoneOverrides ?? {},
      announcementOverride:
        typeof parsed.announcementOverride === 'string' ? parsed.announcementOverride : null,
    };
  } catch {
    return { ...EMPTY_DB };
  }
}

export function writeDb(db: SunfloraDatabase): void {
  ensureDbFile();
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpFile, DB_FILE);
}
