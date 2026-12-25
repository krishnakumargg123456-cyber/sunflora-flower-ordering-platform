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

export interface StoredOrder {
  orderId: string;
  placedAt: string;
  city: string;
  pincode: string;
  area: string;
  deliveryDate: string;
  deliverySlot: string;
  recipientName: string;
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
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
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

export interface SunfloraDatabase {
  profiles: Record<string, StoredProfile>;
  addresses: Record<string, StoredAddress[]>;
  reminders: Record<string, StoredReminder[]>;
  wishlist: Record<string, string[]>;
  orders: Record<string, StoredOrder[]>;
  diary: Record<string, StoredDiaryNote[]>;
  newsletter: Array<{ email: string; subscribedAt: string }>;
  customBouquets: StoredCustomBouquet[];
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
    const raw = fs.readFileSync(DB_FILE, 'utf8');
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
