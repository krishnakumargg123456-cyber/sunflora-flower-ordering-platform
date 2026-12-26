import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MongoClient, type Db, type AnyBulkWriteOperation, type Document } from 'mongodb';
import {
  buildPaymentFromOrder,
  buildSeedBanners,
  buildSeedCategories,
  buildSeedCoupons,
  buildSeedDeliverySlots,
  buildSeedDeliveryStaff,
  buildSeedHomepage,
  buildSeedInventory,
  buildSeedProducts,
  DEFAULT_STORE_SETTINGS,
  resolveUserRole,
} from './seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

export const DEFAULT_DB_NAME = 'sunflora_db';

export type UserRole = 'customer' | 'admin' | 'manager';

export interface StoredProfile {
  userId: string;
  clerkId?: string;
  role?: UserRole;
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

export interface ProductVariant {
  id: string;
  label: string;
  price: number;
  mrp?: number | null;
  stock?: number;
}

export interface StoredProductDoc {
  id: string;
  slug?: string;
  name: string;
  flowerName: string;
  category: string;
  menuSection: string;
  price: number;
  mrp: number | null;
  image: string;
  galleryImages?: string[];
  description: string;
  shortDescription?: string;
  stemType: string;
  flowerType?: string;
  flowerColor?: string;
  stemCount?: string;
  bouquetSize?: string;
  variants?: ProductVariant[];
  freshnessInfo?: string;
  status?: 'published' | 'draft' | 'archived';
  isFeatured?: boolean;
  isBestseller?: boolean;
  isNewArrival?: boolean;
  sourceLabel?: string;
  seoTitle?: string;
  seoDescription?: string;
  isCustom?: boolean;
  occasions: string[];
  tags: string[];
  rating: number;
  isSeasonal: boolean;
  available: boolean;
  sameDayEligible: boolean;
  updatedAt: string;
}

export interface StoredPriceHistory {
  id: string;
  productId: string;
  productName: string;
  oldPrice: number;
  newPrice: number;
  oldMrp: number | null;
  newMrp: number | null;
  reason: string;
  adminEmail: string;
  changedAt: string;
}

export interface StoredActivityLog {
  id: string;
  adminEmail: string;
  action: string;
  module: string;
  recordId: string;
  summary: string;
  timestamp: string;
}

export interface StoredBanner {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  ctaText: string;
  ctaTarget: string;
  active: boolean;
  order: number;
  updatedAt: string;
}

export interface HomepageSectionConfig {
  id: string;
  key: string;
  title: string;
  visible: boolean;
  order: number;
}

export interface StoredHomepageConfig {
  announcementBar: string;
  heroBadge: string;
  heroHeading: string;
  heroSubtitle: string;
  heroCtaText: string;
  heroCtaTarget: string;
  heroImage: string;
  featuredProductIds: string[];
  sections: HomepageSectionConfig[];
  updatedAt: string;
}

export interface StoredCustomOrder {
  id: string;
  name: string;
  phone: string;
  email: string;
  eventType: string;
  eventDate: string;
  budget: number;
  palette: string;
  notes: string;
  quoteAmount?: number | null;
  status: 'pending' | 'quoted' | 'accepted' | 'rejected' | 'converted';
  linkedOrderId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StoredDeliveryStaff {
  id: string;
  name: string;
  phone: string;
  activeZones: string[];
  active: boolean;
}

export interface StoredDeliveryRecord {
  orderId: string;
  staffId?: string;
  staffName: string;
  staffPhone: string;
  status: 'unassigned' | 'assigned' | 'picked_up' | 'out_for_delivery' | 'delivered' | 'failed';
  note?: string;
  assignedAt: string;
  updatedAt: string;
}

export interface StoredRefund {
  id: string;
  orderId: string;
  paymentId?: string;
  amount: number;
  reason: string;
  status: 'requested' | 'processed' | 'rejected';
  createdAt: string;
  updatedAt: string;
}

export interface StoredCategory {
  id: string;
  slug?: string;
  title: string;
  subtitle: string;
  eyebrow: string;
  image?: string;
  seoTitle?: string;
  seoDescription?: string;
  order: number;
  active: boolean;
  productCount: number;
  updatedAt: string;
}

export interface StoredInventoryEvent {
  delta: number;
  reason: string;
  orderId?: string;
  at: string;
}

export interface StoredInventoryItem {
  productId: string;
  sku: string;
  name: string;
  stockQty: number;
  reservedQty: number;
  lowStockThreshold: number;
  inStock: boolean;
  freshnessStatus?: 'fresh' | 'monitor' | 'expiring';
  expiryDate?: string | null;
  wastageCount?: number;
  lastRestockedAt: string;
  updatedAt: string;
  history: StoredInventoryEvent[];
}

export interface StoredCoupon {
  code: string;
  type: 'percent' | 'flat';
  value: number;
  minOrder: number;
  maxDiscount: number;
  usageLimit?: number | null;
  perCustomerLimit?: number | null;
  firstOrderOnly?: boolean;
  startDate?: string | null;
  active: boolean;
  description: string;
  usedCount: number;
  expiresAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface StoredDeliverySlot {
  slotId: string;
  pincode: string;
  area: string;
  label: string;
  timeWindow: string;
  sameDay: boolean;
  deliveryFee: number;
  freeAbove: number;
  cutoff: string;
  maxCapacity: number;
  bookedCount: number;
  active: boolean;
  updatedAt: string;
}

export interface StoredPayment {
  paymentId: string;
  orderId: string;
  userId?: string;
  provider: 'cod' | 'razorpay';
  method: PaymentMethod;
  amount: number;
  currency: 'INR';
  status: PaymentStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  webhookVerified?: boolean;
  failureReason?: string;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StoredNotification {
  notificationId: string;
  userId?: string;
  orderId?: string;
  type: 'order_placed' | 'payment_confirmed' | 'payment_failed' | 'stage_update' | 'order_cancelled' | 'announcement';
  channel: 'in_app' | 'email';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface StoreSettingsDoc {
  storeName: string;
  tagline: string;
  city: string;
  state: string;
  country: string;
  defaultPincode: string;
  currency: 'INR';
  freeDeliveryAbove: number;
  codEnabled: boolean;
  codMaxAmount: number;
  supportEmail: string;
  supportHours: string;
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
  deliverySlotId?: string;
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
  adminReply?: string;
  repliedAt?: string;
}

export interface StoredReview {
  id: string;
  name: string;
  area: string;
  product: string;
  rating: number;
  text: string;
  verified: boolean;
  userId?: string;
  status?: 'published' | 'hidden' | 'pending';
  adminReply?: string;
  repliedAt?: string;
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
  // 12 core collections of sunflora_db
  profiles: Record<string, StoredProfile>; // stored in `users` collection
  products: StoredProductDoc[];
  categories: StoredCategory[];
  orders: Record<string, StoredOrder[]>;
  payments: StoredPayment[];
  inventory: Record<string, StoredInventoryItem>;
  addresses: Record<string, StoredAddress[]>;
  coupons: StoredCoupon[];
  reviews: StoredReview[];
  deliverySlots: StoredDeliverySlot[];
  storeSettings: StoreSettingsDoc;
  notifications: StoredNotification[];
  // Supporting app collections & overrides
  priceHistory: StoredPriceHistory[];
  activityLogs: StoredActivityLog[];
  homepage: StoredHomepageConfig;
  banners: StoredBanner[];
  customOrders: StoredCustomOrder[];
  deliveryStaff: StoredDeliveryStaff[];
  deliveries: Record<string, StoredDeliveryRecord>;
  refunds: StoredRefund[];
  reminders: Record<string, StoredReminder[]>;
  wishlist: Record<string, string[]>;
  diary: Record<string, StoredDiaryNote[]>;
  newsletter: Array<{ email: string; subscribedAt: string }>;
  customBouquets: StoredCustomBouquet[];
  contacts: StoredContactMessage[];
  catalogOverrides: Record<string, ProductOverride>;
  zoneOverrides: Record<string, ZoneOverride>;
  announcementOverride: string | null;
}

export interface StorageStatus {
  mode: 'mongodb-atlas' | 'local-json' | 'json-fallback';
  mongoConfigured: boolean;
  mongoConnected: boolean;
  dbName: string;
  lastSyncedAt: string | null;
  migratedOrders: number;
  collections: {
    users: number;
    products: number;
    categories: number;
    orders: number;
    payments: number;
    inventory: number;
    addresses: number;
    coupons: number;
    reviews: number;
    deliverySlots: number;
    settings: number;
    notifications: number;
    priceHistory?: number;
    activityLogs?: number;
    banners?: number;
    customOrders?: number;
    refunds?: number;
  };
  error: string | null;
}

/** Exact collection names matching the SUNFLORA MongoDB Atlas architecture */
export const COLLECTIONS = {
  users: 'users',
  products: 'products',
  categories: 'categories',
  orders: 'orders',
  payments: 'payments',
  inventory: 'inventory',
  addresses: 'addresses',
  coupons: 'coupons',
  reviews: 'reviews',
  deliverySlots: 'deliverySlots',
  settings: 'settings',
  notifications: 'notifications',
  // Extended connected Admin Control Center collections
  priceHistory: 'priceHistory',
  activityLogs: 'activityLogs',
  banners: 'banners',
  customOrders: 'customOrders',
  deliveryStaff: 'deliveryStaff',
  deliveries: 'deliveries',
  refunds: 'refunds',
  // Additional collections used by Studio & Account features
  reminders: 'reminders',
  wishlist: 'wishlist',
  diary: 'diary',
  newsletter: 'newsletter',
  customBouquets: 'custom_bouquets',
  contacts: 'contacts',
} as const;

function createSeededEmptyDb(): SunfloraDatabase {
  const inventoryList = buildSeedInventory();
  const inventoryMap: Record<string, StoredInventoryItem> = {};
  for (const item of inventoryList) {
    inventoryMap[item.productId] = item;
  }
  return {
    profiles: {},
    products: buildSeedProducts(),
    categories: buildSeedCategories(),
    orders: {},
    payments: [],
    inventory: inventoryMap,
    addresses: {},
    coupons: buildSeedCoupons(),
    reviews: [],
    deliverySlots: buildSeedDeliverySlots(),
    storeSettings: { ...DEFAULT_STORE_SETTINGS },
    notifications: [],
    priceHistory: [],
    activityLogs: [],
    homepage: buildSeedHomepage(),
    banners: buildSeedBanners(),
    customOrders: [],
    deliveryStaff: buildSeedDeliveryStaff(),
    deliveries: {},
    refunds: [],
    reminders: {},
    wishlist: {},
    diary: {},
    newsletter: [],
    customBouquets: [],
    contacts: [],
    catalogOverrides: {},
    zoneOverrides: {},
    announcementOverride: null,
  };
}

let mongoClient: MongoClient | null = null;
let mongoDb: Db | null = null;
let storageMode: StorageStatus['mode'] = 'local-json';
let activeDbName = DEFAULT_DB_NAME;
let lastError: string | null = null;
let lastSyncedAt: string | null = null;
let migratedOrdersCount = 0;
let cachedDb: SunfloraDatabase | null = null;
let lastSyncedSnapshot: SunfloraDatabase | null = null;
let syncChain: Promise<void> = Promise.resolve();

function cloneDb(db: SunfloraDatabase): SunfloraDatabase {
  return structuredClone(db);
}

function countOrders(db: SunfloraDatabase): number {
  return Object.values(db.orders).reduce((sum, list) => sum + list.length, 0);
}

function countAddresses(db: SunfloraDatabase): number {
  return Object.values(db.addresses).reduce((sum, list) => sum + list.length, 0);
}

function ensureSeeds(db: SunfloraDatabase): SunfloraDatabase {
  if (!Array.isArray(db.products) || db.products.length === 0) {
    db.products = buildSeedProducts();
  }
  if (!Array.isArray(db.categories) || db.categories.length === 0) {
    db.categories = buildSeedCategories();
  }
  if (!db.inventory || Object.keys(db.inventory).length === 0) {
    db.inventory = {};
    for (const item of buildSeedInventory()) {
      db.inventory[item.productId] = item;
    }
  } else {
    for (const seed of buildSeedInventory()) {
      if (!db.inventory[seed.productId]) db.inventory[seed.productId] = seed;
    }
  }
  if (!Array.isArray(db.coupons) || db.coupons.length === 0) {
    db.coupons = buildSeedCoupons();
  }
  if (!Array.isArray(db.deliverySlots) || db.deliverySlots.length === 0) {
    db.deliverySlots = buildSeedDeliverySlots();
  }
  if (!db.storeSettings) {
    db.storeSettings = { ...DEFAULT_STORE_SETTINGS };
  }
  if (!Array.isArray(db.payments)) {
    db.payments = [];
  }
  if (!Array.isArray(db.notifications)) {
    db.notifications = [];
  }
  if (!Array.isArray(db.priceHistory)) db.priceHistory = [];
  if (!Array.isArray(db.activityLogs)) db.activityLogs = [];
  if (!db.homepage || !db.homepage.heroHeading) db.homepage = buildSeedHomepage();
  if (!Array.isArray(db.banners) || db.banners.length === 0) db.banners = buildSeedBanners();
  if (!Array.isArray(db.customOrders)) db.customOrders = [];
  if (!Array.isArray(db.deliveryStaff) || db.deliveryStaff.length === 0) db.deliveryStaff = buildSeedDeliveryStaff();
  if (!db.deliveries || typeof db.deliveries !== 'object') db.deliveries = {};
  if (!Array.isArray(db.refunds)) db.refunds = [];
  for (const p of db.products) {
    if (!p.slug) p.slug = p.id;
    if (!p.status) p.status = 'published';
    if (!Array.isArray(p.galleryImages) || p.galleryImages.length === 0) p.galleryImages = [p.image];
    if (!Array.isArray(p.variants)) p.variants = [];
  }
  // Ensure every existing user profile carries clerkId & role
  for (const [uid, profile] of Object.entries(db.profiles)) {
    if (!profile.clerkId) profile.clerkId = uid;
    if (!profile.role) profile.role = resolveUserRole(uid, profile.email);
  }
  // Backfill payment records for legacy orders that didn't have a separate payment doc yet
  const existingPayOrders = new Set(db.payments.map((p) => p.orderId));
  for (const [ownerKey, list] of Object.entries(db.orders)) {
    for (const order of list) {
      if (!existingPayOrders.has(order.orderId)) {
        db.payments.push(buildPaymentFromOrder(order, ownerKey));
        existingPayOrders.add(order.orderId);
      }
    }
  }
  return db;
}

function normalizeDb(parsed: Partial<SunfloraDatabase>): SunfloraDatabase {
  const base = createSeededEmptyDb();
  const merged: SunfloraDatabase = {
    profiles: parsed.profiles ?? {},
    products: Array.isArray(parsed.products) && parsed.products.length > 0 ? parsed.products : base.products,
    categories: Array.isArray(parsed.categories) && parsed.categories.length > 0 ? parsed.categories : base.categories,
    orders: parsed.orders ?? {},
    payments: Array.isArray(parsed.payments) ? parsed.payments : [],
    inventory: parsed.inventory && Object.keys(parsed.inventory).length > 0 ? parsed.inventory : base.inventory,
    addresses: parsed.addresses ?? {},
    coupons: Array.isArray(parsed.coupons) && parsed.coupons.length > 0 ? parsed.coupons : base.coupons,
    reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
    deliverySlots:
      Array.isArray(parsed.deliverySlots) && parsed.deliverySlots.length > 0
        ? parsed.deliverySlots
        : base.deliverySlots,
    storeSettings: parsed.storeSettings ?? base.storeSettings,
    notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
    priceHistory: Array.isArray(parsed.priceHistory) ? parsed.priceHistory : [],
    activityLogs: Array.isArray(parsed.activityLogs) ? parsed.activityLogs : [],
    homepage: parsed.homepage ?? base.homepage,
    banners: Array.isArray(parsed.banners) ? parsed.banners : base.banners,
    customOrders: Array.isArray(parsed.customOrders) ? parsed.customOrders : [],
    deliveryStaff: Array.isArray(parsed.deliveryStaff) ? parsed.deliveryStaff : base.deliveryStaff,
    deliveries: parsed.deliveries ?? {},
    refunds: Array.isArray(parsed.refunds) ? parsed.refunds : [],
    reminders: parsed.reminders ?? {},
    wishlist: parsed.wishlist ?? {},
    diary: parsed.diary ?? {},
    newsletter: Array.isArray(parsed.newsletter) ? parsed.newsletter : [],
    customBouquets: Array.isArray(parsed.customBouquets) ? parsed.customBouquets : [],
    contacts: Array.isArray(parsed.contacts) ? parsed.contacts : [],
    catalogOverrides: parsed.catalogOverrides ?? {},
    zoneOverrides: parsed.zoneOverrides ?? {},
    announcementOverride:
      typeof parsed.announcementOverride === 'string' ? parsed.announcementOverride : null,
  };
  return ensureSeeds(merged);
}

function sanitizeError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  return msg.replace(/mongodb(\+srv)?:\/\/[^@\s]+@/gi, 'mongodb$1://***:***@');
}

function resolveDbName(uri: string): string {
  const envName = process.env.MONGODB_DB_NAME?.trim();
  if (envName) return envName;
  try {
    const parsed = new URL(
      uri.replace(/^mongodb\+srv:\/\//i, 'https://').replace(/^mongodb:\/\//i, 'http://')
    );
    const pathName = parsed.pathname.replace(/^\/+/, '').trim();
    if (pathName) return pathName;
  } catch {
    // Ignore URL parsing errors and use DEFAULT_DB_NAME.
  }
  return DEFAULT_DB_NAME;
}

function ensureDbFile(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(createSeededEmptyDb(), null, 2), 'utf8');
  }
}

export function readLocalJsonDb(): SunfloraDatabase {
  ensureDbFile();
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8').replace(/^\uFEFF/, '');
    return normalizeDb(JSON.parse(raw) as Partial<SunfloraDatabase>);
  } catch {
    return createSeededEmptyDb();
  }
}

function writeLocalJsonDb(db: SunfloraDatabase): void {
  ensureDbFile();
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpFile, DB_FILE);
}

function stripMongoId<T extends Document>(doc: T): Omit<T, '_id'> {
  const { _id: _ignored, ...rest } = doc;
  return rest;
}

async function ensureIndexes(db: Db): Promise<void> {
  await Promise.all([
    db.collection(COLLECTIONS.users).createIndex({ userId: 1 }, { unique: true }),
    db.collection(COLLECTIONS.users).createIndex({ clerkId: 1 }, { unique: true }),
    db.collection(COLLECTIONS.products).createIndex({ id: 1 }, { unique: true }),
    db.collection(COLLECTIONS.products).createIndex({ menuSection: 1 }),
    db.collection(COLLECTIONS.categories).createIndex({ id: 1 }, { unique: true }),
    db.collection(COLLECTIONS.orders).createIndex({ orderId: 1 }, { unique: true }),
    db.collection(COLLECTIONS.orders).createIndex({ ownerKey: 1, placedAt: -1 }),
    db.collection(COLLECTIONS.payments).createIndex({ paymentId: 1 }, { unique: true }),
    db.collection(COLLECTIONS.payments).createIndex({ orderId: 1 }),
    db.collection(COLLECTIONS.inventory).createIndex({ productId: 1 }, { unique: true }),
    db.collection(COLLECTIONS.addresses).createIndex({ id: 1 }, { unique: true }),
    db.collection(COLLECTIONS.addresses).createIndex({ userId: 1 }),
    db.collection(COLLECTIONS.coupons).createIndex({ code: 1 }, { unique: true }),
    db.collection(COLLECTIONS.reviews).createIndex({ id: 1 }, { unique: true }),
    db.collection(COLLECTIONS.deliverySlots).createIndex({ slotId: 1 }, { unique: true }),
    db.collection(COLLECTIONS.deliverySlots).createIndex({ pincode: 1 }),
    db.collection(COLLECTIONS.notifications).createIndex({ notificationId: 1 }, { unique: true }),
    db.collection(COLLECTIONS.notifications).createIndex({ userId: 1, createdAt: -1 }),
    // Supporting collections
    db.collection(COLLECTIONS.reminders).createIndex({ userId: 1 }, { unique: true }),
    db.collection(COLLECTIONS.wishlist).createIndex({ userId: 1 }, { unique: true }),
    db.collection(COLLECTIONS.diary).createIndex({ userId: 1 }, { unique: true }),
    db.collection(COLLECTIONS.newsletter).createIndex({ email: 1 }, { unique: true }),
    db.collection(COLLECTIONS.customBouquets).createIndex({ id: 1 }, { unique: true }),
    db.collection(COLLECTIONS.contacts).createIndex({ ticketId: 1 }, { unique: true }),
    db.collection(COLLECTIONS.priceHistory).createIndex({ id: 1 }, { unique: true }),
    db.collection(COLLECTIONS.priceHistory).createIndex({ productId: 1, changedAt: -1 }),
    db.collection(COLLECTIONS.activityLogs).createIndex({ id: 1 }, { unique: true }),
    db.collection(COLLECTIONS.banners).createIndex({ id: 1 }, { unique: true }),
    db.collection(COLLECTIONS.customOrders).createIndex({ id: 1 }, { unique: true }),
    db.collection(COLLECTIONS.deliveryStaff).createIndex({ id: 1 }, { unique: true }),
    db.collection(COLLECTIONS.deliveries).createIndex({ orderId: 1 }, { unique: true }),
    db.collection(COLLECTIONS.refunds).createIndex({ id: 1 }, { unique: true }),
  ]);
}

async function loadFromMongo(db: Db): Promise<SunfloraDatabase> {
  const [
    userDocs,
    productDocs,
    categoryDocs,
    orderDocs,
    paymentDocs,
    inventoryDocs,
    addressDocs,
    couponDocs,
    reviewDocs,
    slotDocs,
    settingDocs,
    notificationDocs,
    reminderDocs,
    wishlistDocs,
    diaryDocs,
    newsletterDocs,
    bouquetDocs,
    contactDocs,
  ] = await Promise.all([
    db.collection(COLLECTIONS.users).find({}).toArray(),
    db.collection(COLLECTIONS.products).find({}).toArray(),
    db.collection(COLLECTIONS.categories).find({}).sort({ order: 1 }).toArray(),
    db.collection(COLLECTIONS.orders).find({}).sort({ placedAt: -1 }).toArray(),
    db.collection(COLLECTIONS.payments).find({}).sort({ createdAt: -1 }).toArray(),
    db.collection(COLLECTIONS.inventory).find({}).toArray(),
    db.collection(COLLECTIONS.addresses).find({}).toArray(),
    db.collection(COLLECTIONS.coupons).find({}).toArray(),
    db.collection(COLLECTIONS.reviews).find({}).sort({ createdAt: -1 }).toArray(),
    db.collection(COLLECTIONS.deliverySlots).find({}).toArray(),
    db.collection(COLLECTIONS.settings).find({}).toArray(),
    db.collection(COLLECTIONS.notifications).find({}).sort({ createdAt: -1 }).toArray(),
    db.collection(COLLECTIONS.reminders).find({}).toArray(),
    db.collection(COLLECTIONS.wishlist).find({}).toArray(),
    db.collection(COLLECTIONS.diary).find({}).toArray(),
    db.collection(COLLECTIONS.newsletter).find({}).sort({ subscribedAt: -1 }).toArray(),
    db.collection(COLLECTIONS.customBouquets).find({}).sort({ createdAt: -1 }).toArray(),
    db.collection(COLLECTIONS.contacts).find({}).sort({ createdAt: -1 }).toArray(),
  ]);

  const out: Partial<SunfloraDatabase> = {
    profiles: {},
    products: productDocs.map((d) => stripMongoId(d) as unknown as StoredProductDoc),
    categories: categoryDocs.map((d) => stripMongoId(d) as unknown as StoredCategory),
    orders: {},
    payments: paymentDocs.map((d) => stripMongoId(d) as unknown as StoredPayment),
    inventory: {},
    addresses: {},
    coupons: couponDocs.map((d) => stripMongoId(d) as unknown as StoredCoupon),
    reviews: reviewDocs.map((d) => stripMongoId(d) as unknown as StoredReview),
    deliverySlots: slotDocs.map((d) => stripMongoId(d) as unknown as StoredDeliverySlot),
    notifications: notificationDocs.map((d) => stripMongoId(d) as unknown as StoredNotification),
    reminders: {},
    wishlist: {},
    diary: {},
    newsletter: newsletterDocs.map(
      (d) => stripMongoId(d) as { email: string; subscribedAt: string }
    ),
    customBouquets: bouquetDocs.map((d) => stripMongoId(d) as unknown as StoredCustomBouquet),
    contacts: contactDocs.map((d) => stripMongoId(d) as unknown as StoredContactMessage),
    catalogOverrides: {},
    zoneOverrides: {},
    announcementOverride: null,
  };

  for (const raw of userDocs) {
    const clean = stripMongoId(raw) as unknown as StoredProfile;
    if (clean.userId) out.profiles![clean.userId] = clean;
  }

  for (const raw of orderDocs) {
    const ownerKey = typeof raw.ownerKey === 'string' && raw.ownerKey ? raw.ownerKey : 'guest';
    const { ownerKey: _owner, ...clean } = stripMongoId(raw);
    if (!out.orders![ownerKey]) out.orders![ownerKey] = [];
    out.orders![ownerKey].push(clean as unknown as StoredOrder);
  }

  for (const raw of inventoryDocs) {
    const clean = stripMongoId(raw) as unknown as StoredInventoryItem;
    if (clean.productId) out.inventory![clean.productId] = clean;
  }

  for (const raw of addressDocs) {
    const userId = typeof raw.userId === 'string' ? raw.userId : '';
    if (!userId) continue;
    if (Array.isArray(raw.items)) {
      // Backward compatibility if older array-style doc exists
      out.addresses![userId] = raw.items as StoredAddress[];
    } else {
      const { userId: _uid, ...addr } = stripMongoId(raw);
      if (!out.addresses![userId]) out.addresses![userId] = [];
      out.addresses![userId].push(addr as unknown as StoredAddress);
    }
  }

  for (const raw of reminderDocs) {
    if (typeof raw.userId === 'string') {
      out.reminders![raw.userId] = Array.isArray(raw.items) ? (raw.items as StoredReminder[]) : [];
    }
  }

  for (const raw of wishlistDocs) {
    if (typeof raw.userId === 'string') {
      out.wishlist![raw.userId] = Array.isArray(raw.items) ? (raw.items as string[]) : [];
    }
  }

  for (const raw of diaryDocs) {
    if (typeof raw.userId === 'string') {
      out.diary![raw.userId] = Array.isArray(raw.items) ? (raw.items as StoredDiaryNote[]) : [];
    }
  }

  for (const doc of settingDocs) {
    const key = String(doc._id);
    if (key === 'homepageConfig' && doc.value && typeof doc.value === 'object') {
      out.homepage = doc.value as StoredHomepageConfig;
    } else if (key === 'storeConfig' && doc.value && typeof doc.value === 'object') {
      out.storeSettings = doc.value as StoreSettingsDoc;
    } else if (key === 'catalogOverrides' && doc.value && typeof doc.value === 'object') {
      out.catalogOverrides = doc.value as Record<string, ProductOverride>;
    } else if (key === 'zoneOverrides' && doc.value && typeof doc.value === 'object') {
      out.zoneOverrides = doc.value as Record<string, ZoneOverride>;
    } else if (key === 'announcementOverride') {
      out.announcementOverride = typeof doc.value === 'string' ? doc.value : null;
    }
  }

  const [
    priceHistoryDocs,
    activityLogDocs,
    bannerDocs,
    customOrderDocs,
    staffDocs,
    deliveryDocs,
    refundDocs,
  ] = await Promise.all([
    db.collection(COLLECTIONS.priceHistory).find({}).sort({ changedAt: -1 }).toArray(),
    db.collection(COLLECTIONS.activityLogs).find({}).sort({ timestamp: -1 }).toArray(),
    db.collection(COLLECTIONS.banners).find({}).sort({ order: 1 }).toArray(),
    db.collection(COLLECTIONS.customOrders).find({}).sort({ createdAt: -1 }).toArray(),
    db.collection(COLLECTIONS.deliveryStaff).find({}).toArray(),
    db.collection(COLLECTIONS.deliveries).find({}).toArray(),
    db.collection(COLLECTIONS.refunds).find({}).sort({ createdAt: -1 }).toArray(),
  ]);
  out.priceHistory = priceHistoryDocs.map((d) => stripMongoId(d) as unknown as StoredPriceHistory);
  out.activityLogs = activityLogDocs.map((d) => stripMongoId(d) as unknown as StoredActivityLog);
  out.banners = bannerDocs.map((d) => stripMongoId(d) as unknown as StoredBanner);
  out.customOrders = customOrderDocs.map((d) => stripMongoId(d) as unknown as StoredCustomOrder);
  out.deliveryStaff = staffDocs.map((d) => stripMongoId(d) as unknown as StoredDeliveryStaff);
  out.deliveries = {};
  for (const raw of deliveryDocs) {
    const clean = stripMongoId(raw) as unknown as StoredDeliveryRecord;
    if (clean.orderId) out.deliveries[clean.orderId] = clean;
  }
  out.refunds = refundDocs.map((d) => stripMongoId(d) as unknown as StoredRefund);

  return normalizeDb(out);
}

async function replaceCollectionDocs<T extends Document>(
  db: Db,
  collectionName: string,
  keyField: string,
  docs: T[],
  pruneMissing = true
): Promise<void> {
  const coll = db.collection(collectionName);
  const ops: AnyBulkWriteOperation<Document>[] = docs.map((doc) => ({
    replaceOne: {
      filter: { [keyField]: doc[keyField] },
      replacement: doc,
      upsert: true,
    },
  }));
  if (ops.length > 0) {
    await coll.bulkWrite(ops, { ordered: false });
  }
  if (!pruneMissing) return;
  const keepKeys = docs.map((d) => d[keyField]);
  if (keepKeys.length > 0) {
    await coll.deleteMany({ [keyField]: { $nin: keepKeys } });
  } else {
    await coll.deleteMany({});
  }
}

async function syncDiffToMongo(
  db: Db,
  next: SunfloraDatabase,
  prev: SunfloraDatabase | null,
  pruneMissing = true
): Promise<void> {
  const changed = <T>(a: T, b: T | undefined) => !prev || JSON.stringify(a) !== JSON.stringify(b);
  const tasks: Promise<unknown>[] = [];

  if (changed(next.profiles, prev?.profiles)) {
    const userDocs = Object.values(next.profiles).map((p) => ({
      ...p,
      clerkId: p.clerkId || p.userId,
      role: p.role || resolveUserRole(p.userId, p.email),
    }));
    tasks.push(replaceCollectionDocs(db, COLLECTIONS.users, 'userId', userDocs, pruneMissing));
  }

  if (changed(next.products, prev?.products)) {
    tasks.push(replaceCollectionDocs(db, COLLECTIONS.products, 'id', next.products, pruneMissing));
  }

  if (changed(next.categories, prev?.categories)) {
    tasks.push(
      replaceCollectionDocs(db, COLLECTIONS.categories, 'id', next.categories, pruneMissing)
    );
  }

  if (changed(next.orders, prev?.orders)) {
    const orderDocs = Object.entries(next.orders).flatMap(([ownerKey, list]) =>
      list.map((order) => ({ ...order, ownerKey }))
    );
    tasks.push(replaceCollectionDocs(db, COLLECTIONS.orders, 'orderId', orderDocs, pruneMissing));
  }

  if (changed(next.payments, prev?.payments)) {
    tasks.push(
      replaceCollectionDocs(db, COLLECTIONS.payments, 'paymentId', next.payments, pruneMissing)
    );
  }

  if (changed(next.inventory, prev?.inventory)) {
    tasks.push(
      replaceCollectionDocs(
        db,
        COLLECTIONS.inventory,
        'productId',
        Object.values(next.inventory),
        pruneMissing
      )
    );
  }

  if (changed(next.addresses, prev?.addresses)) {
    const addressDocs = Object.entries(next.addresses).flatMap(([userId, list]) =>
      list.map((addr) => ({ ...addr, userId }))
    );
    tasks.push(replaceCollectionDocs(db, COLLECTIONS.addresses, 'id', addressDocs, pruneMissing));
  }

  if (changed(next.coupons, prev?.coupons)) {
    tasks.push(replaceCollectionDocs(db, COLLECTIONS.coupons, 'code', next.coupons, pruneMissing));
  }

  if (changed(next.reviews, prev?.reviews)) {
    tasks.push(replaceCollectionDocs(db, COLLECTIONS.reviews, 'id', next.reviews, pruneMissing));
  }

  if (changed(next.deliverySlots, prev?.deliverySlots)) {
    tasks.push(
      replaceCollectionDocs(
        db,
        COLLECTIONS.deliverySlots,
        'slotId',
        next.deliverySlots,
        pruneMissing
      )
    );
  }

  if (changed(next.notifications, prev?.notifications)) {
    tasks.push(
      replaceCollectionDocs(
        db,
        COLLECTIONS.notifications,
        'notificationId',
        next.notifications,
        pruneMissing
      )
    );
  }

  if (changed(next.reminders, prev?.reminders)) {
    tasks.push(
      replaceCollectionDocs(
        db,
        COLLECTIONS.reminders,
        'userId',
        Object.entries(next.reminders).map(([userId, items]) => ({ userId, items })),
        pruneMissing
      )
    );
  }

  if (changed(next.wishlist, prev?.wishlist)) {
    tasks.push(
      replaceCollectionDocs(
        db,
        COLLECTIONS.wishlist,
        'userId',
        Object.entries(next.wishlist).map(([userId, items]) => ({ userId, items })),
        pruneMissing
      )
    );
  }

  if (changed(next.diary, prev?.diary)) {
    tasks.push(
      replaceCollectionDocs(
        db,
        COLLECTIONS.diary,
        'userId',
        Object.entries(next.diary).map(([userId, items]) => ({ userId, items })),
        pruneMissing
      )
    );
  }

  if (changed(next.newsletter, prev?.newsletter)) {
    tasks.push(
      replaceCollectionDocs(db, COLLECTIONS.newsletter, 'email', next.newsletter, pruneMissing)
    );
  }

  if (changed(next.customBouquets, prev?.customBouquets)) {
    tasks.push(
      replaceCollectionDocs(
        db,
        COLLECTIONS.customBouquets,
        'id',
        next.customBouquets,
        pruneMissing
      )
    );
  }

  if (changed(next.contacts, prev?.contacts)) {
    tasks.push(
      replaceCollectionDocs(db, COLLECTIONS.contacts, 'ticketId', next.contacts, pruneMissing)
    );
  }

  if (changed(next.priceHistory, prev?.priceHistory)) {
    tasks.push(
      replaceCollectionDocs(db, COLLECTIONS.priceHistory, 'id', next.priceHistory, pruneMissing)
    );
  }

  if (changed(next.activityLogs, prev?.activityLogs)) {
    tasks.push(
      replaceCollectionDocs(db, COLLECTIONS.activityLogs, 'id', next.activityLogs, pruneMissing)
    );
  }

  if (changed(next.banners, prev?.banners)) {
    tasks.push(
      replaceCollectionDocs(db, COLLECTIONS.banners, 'id', next.banners, pruneMissing)
    );
  }

  if (changed(next.customOrders, prev?.customOrders)) {
    tasks.push(
      replaceCollectionDocs(db, COLLECTIONS.customOrders, 'id', next.customOrders, pruneMissing)
    );
  }

  if (changed(next.deliveryStaff, prev?.deliveryStaff)) {
    tasks.push(
      replaceCollectionDocs(db, COLLECTIONS.deliveryStaff, 'id', next.deliveryStaff, pruneMissing)
    );
  }

  if (changed(next.deliveries, prev?.deliveries)) {
    tasks.push(
      replaceCollectionDocs(db, COLLECTIONS.deliveries, 'orderId', Object.values(next.deliveries), pruneMissing)
    );
  }

  if (changed(next.refunds, prev?.refunds)) {
    tasks.push(
      replaceCollectionDocs(db, COLLECTIONS.refunds, 'id', next.refunds, pruneMissing)
    );
  }

  if (
    changed(next.homepage, prev?.homepage) ||
    changed(next.storeSettings, prev?.storeSettings) ||
    changed(next.catalogOverrides, prev?.catalogOverrides) ||
    changed(next.zoneOverrides, prev?.zoneOverrides) ||
    changed(next.announcementOverride, prev?.announcementOverride)
  ) {
    tasks.push(
      db.collection<{ _id: string; value: unknown }>(COLLECTIONS.settings).bulkWrite(
        [
          {
            replaceOne: {
              filter: { _id: 'homepageConfig' },
              replacement: { value: next.homepage },
              upsert: true,
            },
          },
          {
            replaceOne: {
              filter: { _id: 'storeConfig' },
              replacement: { value: next.storeSettings },
              upsert: true,
            },
          },
          {
            replaceOne: {
              filter: { _id: 'catalogOverrides' },
              replacement: { value: next.catalogOverrides },
              upsert: true,
            },
          },
          {
            replaceOne: {
              filter: { _id: 'zoneOverrides' },
              replacement: { value: next.zoneOverrides },
              upsert: true,
            },
          },
          {
            replaceOne: {
              filter: { _id: 'announcementOverride' },
              replacement: { value: next.announcementOverride },
              upsert: true,
            },
          },
        ],
        { ordered: false }
      )
    );
  }

  if (tasks.length > 0) {
    await Promise.all(tasks);
    lastSyncedAt = new Date().toISOString();
  }
}

export async function initDb(): Promise<StorageStatus> {
  const uri = process.env.MONGODB_URI?.trim() || '';
  if (!uri) {
    storageMode = 'local-json';
    activeDbName = process.env.MONGODB_DB_NAME?.trim() || DEFAULT_DB_NAME;
    lastError = null;
    cachedDb = readLocalJsonDb();
    lastSyncedSnapshot = cloneDb(cachedDb);
    return getStorageStatus();
  }

  activeDbName = resolveDbName(uri);
  try {
    const client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 8000,
    });
    await client.connect();
    await client.db(activeDbName).command({ ping: 1 });
    const db = client.db(activeDbName);
    await ensureIndexes(db);

    const existingCount =
      (await db.collection(COLLECTIONS.orders).estimatedDocumentCount()) +
      (await db.collection(COLLECTIONS.users).estimatedDocumentCount()) +
      (await db.collection(COLLECTIONS.products).estimatedDocumentCount()) +
      (await db.collection(COLLECTIONS.contacts).estimatedDocumentCount());

    let loaded: SunfloraDatabase;
    if (existingCount === 0) {
      const local = readLocalJsonDb();
      await syncDiffToMongo(db, local, null, false);
      migratedOrdersCount = countOrders(local);
      loaded = local;
      console.log(
        `[sunflora-db] Initialized & seeded MongoDB Atlas "${activeDbName}" (12 core collections): products=${local.products.length}, categories=${local.categories.length}, orders=${migratedOrdersCount}, payments=${local.payments.length}, inventory=${Object.keys(local.inventory).length}, coupons=${local.coupons.length}, deliverySlots=${local.deliverySlots.length}`
      );
    } else {
      loaded = await loadFromMongo(db);
      // Ensure any newly added seed collections (e.g. coupons/deliverySlots/inventory/products) exist
      await syncDiffToMongo(db, loaded, null, false);
    }

    mongoClient = client;
    mongoDb = db;
    storageMode = 'mongodb-atlas';
    lastError = null;
    lastSyncedAt = new Date().toISOString();
    cachedDb = cloneDb(loaded);
    lastSyncedSnapshot = cloneDb(loaded);
    console.log(
      `[sunflora-db] Connected to MongoDB Atlas "${activeDbName}": orders=${countOrders(loaded)}, products=${loaded.products.length}, users=${Object.keys(loaded.profiles).length}`
    );
  } catch (err) {
    lastError = sanitizeError(err);
    storageMode = 'json-fallback';
    mongoClient = null;
    mongoDb = null;
    cachedDb = readLocalJsonDb();
    lastSyncedSnapshot = cloneDb(cachedDb);
    console.error(
      `[sunflora-db] MongoDB Atlas connection failed (${lastError}). Using local JSON fallback.`
    );
  }

  return getStorageStatus();
}

export async function migrateJsonToMongo(): Promise<{
  ok: boolean;
  dbName: string;
  migratedOrders: number;
  products: number;
  categories: number;
  payments: number;
  inventory: number;
  coupons: number;
  deliverySlots: number;
  contacts: number;
  reviews: number;
}> {
  const uri = process.env.MONGODB_URI?.trim() || '';
  if (!uri) {
    throw new Error('MONGODB_URI is not set in .env');
  }
  const dbName = resolveDbName(uri);
  const local = readLocalJsonDb();
  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000,
  });
  try {
    await client.connect();
    const db = client.db(dbName);
    await ensureIndexes(db);
    await syncDiffToMongo(db, local, null, false);
    return {
      ok: true,
      dbName,
      migratedOrders: countOrders(local),
      products: local.products.length,
      categories: local.categories.length,
      payments: local.payments.length,
      inventory: Object.keys(local.inventory).length,
      coupons: local.coupons.length,
      deliverySlots: local.deliverySlots.length,
      contacts: local.contacts.length,
      reviews: local.reviews.length,
    };
  } finally {
    await client.close();
  }
}

export function readDb(): SunfloraDatabase {
  if (storageMode === 'mongodb-atlas' && cachedDb) {
    return cloneDb(cachedDb);
  }
  const local = readLocalJsonDb();
  cachedDb = cloneDb(local);
  return local;
}

export function writeDb(db: SunfloraDatabase): void {
  const snapshot = cloneDb(db);
  cachedDb = cloneDb(snapshot);

  if (storageMode === 'mongodb-atlas' && mongoDb) {
    const activeDb = mongoDb;
    syncChain = syncChain
      .then(async () => {
        await syncDiffToMongo(activeDb, snapshot, lastSyncedSnapshot, true);
        lastSyncedSnapshot = cloneDb(snapshot);
        lastError = null;
      })
      .catch((err) => {
        lastError = sanitizeError(err);
        console.error(`[sunflora-db] MongoDB Atlas sync error: ${lastError}`);
      });
    return;
  }

  writeLocalJsonDb(snapshot);
  lastSyncedSnapshot = cloneDb(snapshot);
  lastSyncedAt = new Date().toISOString();
}

export async function flushDbWrites(): Promise<void> {
  await syncChain;
}

export function getStorageStatus(): StorageStatus {
  const db = cachedDb ?? createSeededEmptyDb();
  return {
    mode: storageMode,
    mongoConfigured: Boolean(process.env.MONGODB_URI?.trim()),
    mongoConnected: storageMode === 'mongodb-atlas' && mongoDb !== null,
    dbName: activeDbName,
    lastSyncedAt,
    migratedOrders: migratedOrdersCount,
    collections: {
      users: Object.keys(db.profiles).length,
      products: db.products.length,
      categories: db.categories.length,
      orders: countOrders(db),
      payments: db.payments.length,
      inventory: Object.keys(db.inventory).length,
      addresses: countAddresses(db),
      coupons: db.coupons.length,
      reviews: db.reviews.length,
      deliverySlots: db.deliverySlots.length,
      settings: 5,
      notifications: db.notifications.length,
      priceHistory: db.priceHistory.length,
      activityLogs: db.activityLogs.length,
      banners: db.banners.length,
      customOrders: db.customOrders.length,
      refunds: db.refunds.length,
    },
    error: lastError,
  };
}

export async function closeDb(): Promise<void> {
  await flushDbWrites();
  if (mongoClient) {
    await mongoClient.close();
    mongoClient = null;
    mongoDb = null;
  }
}
