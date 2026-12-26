import { CITY_REGISTRY } from '../src/data/cities.js';
import { FLOWER_MENU_SECTIONS, STORE_PRODUCTS } from '../src/data/storeData.js';
import type {
  StoredCategory,
  StoredCoupon,
  StoredDeliverySlot,
  StoredInventoryItem,
  StoredOrder,
  StoredPayment,
  StoredProductDoc,
  StoreSettingsDoc,
  UserRole,
} from './db.js';

export const DEFAULT_STORE_SETTINGS: StoreSettingsDoc = {
  storeName: 'SUNFLORA — Flowers, Gifts & Happiness',
  tagline: 'Every Bloom Has a Story. Every Gift Carries a Feeling.',
  city: 'Mathura',
  state: 'Uttar Pradesh',
  country: 'India',
  defaultPincode: '281001',
  currency: 'INR',
  freeDeliveryAbove: 999,
  codEnabled: true,
  codMaxAmount: 15000,
  supportEmail: 'care@sunflora.in',
  supportHours: '8 AM – 8 PM IST',
  updatedAt: new Date().toISOString(),
};

const SLOT_WINDOWS = [
  { key: 'morning', label: 'Morning', timeWindow: 'Morning (8 AM – 12 PM)', maxCapacity: 25 },
  { key: 'afternoon', label: 'Afternoon', timeWindow: 'Afternoon (12 PM – 4 PM)', maxCapacity: 25 },
  { key: 'evening', label: 'Evening', timeWindow: 'Evening (4 PM – 8 PM)', maxCapacity: 30 },
] as const;

export function buildSeedProducts(): StoredProductDoc[] {
  const now = new Date().toISOString();
  return STORE_PRODUCTS.map((p) => ({
    id: p.id,
    name: p.name,
    flowerName: p.flowerName ?? p.name,
    category: p.category,
    menuSection: p.menuSection,
    price: p.price,
    mrp: p.mrp ?? null,
    image: p.image,
    description: p.description,
    stemType: p.stemType ?? '',
    occasions: p.occasions,
    tags: p.tags,
    rating: p.rating,
    isSeasonal: Boolean(p.isSeasonal),
    available: p.cityAvailability?.mathura?.available ?? true,
    sameDayEligible: p.cityAvailability?.mathura?.sameDayEligible ?? true,
    updatedAt: now,
  }));
}

export function buildSeedCategories(): StoredCategory[] {
  const now = new Date().toISOString();
  return FLOWER_MENU_SECTIONS.map((s, idx) => ({
    id: s.id,
    title: s.label,
    subtitle: s.note,
    eyebrow: s.eyebrow,
    order: idx + 1,
    active: true,
    productCount: STORE_PRODUCTS.filter((p) => p.menuSection === s.id).length,
    updatedAt: now,
  }));
}

export function buildSeedInventory(): StoredInventoryItem[] {
  const now = new Date().toISOString();
  return STORE_PRODUCTS.map((p) => ({
    productId: p.id,
    sku: `SF-${p.id.slice(0, 12).toUpperCase().replace(/[^A-Z0-9]/g, '')}`,
    name: p.name,
    stockQty: 25,
    reservedQty: 0,
    lowStockThreshold: 5,
    inStock: p.cityAvailability?.mathura?.available ?? true,
    lastRestockedAt: now,
    updatedAt: now,
    history: [
      {
        delta: 25,
        reason: 'initial_seed',
        at: now,
      },
    ],
  }));
}

export function buildSeedCoupons(): StoredCoupon[] {
  const now = new Date().toISOString();
  return [
    {
      code: 'SUNFLORA10',
      type: 'percent',
      value: 10,
      minOrder: 0,
      maxDiscount: 500,
      active: true,
      description: 'First order 10% off (up to ₹500).',
      usedCount: 0,
      createdAt: now,
      updatedAt: now,
    },
    {
      code: 'BRAJ100',
      type: 'flat',
      value: 100,
      minOrder: 1199,
      maxDiscount: 100,
      active: true,
      description: 'Flat ₹100 off on bouquets & combos above ₹1,199.',
      usedCount: 0,
      createdAt: now,
      updatedAt: now,
    },
  ];
}

export function buildSeedDeliverySlots(): StoredDeliverySlot[] {
  const now = new Date().toISOString();
  const city = CITY_REGISTRY[0];
  const slots: StoredDeliverySlot[] = [];
  for (const zone of city.deliveryZones) {
    for (const w of SLOT_WINDOWS) {
      slots.push({
        slotId: `${zone.pincode}-${w.key}`,
        pincode: zone.pincode,
        area: zone.area,
        label: w.label,
        timeWindow: w.timeWindow,
        sameDay: zone.sameDay,
        deliveryFee: zone.deliveryFee,
        freeAbove: zone.freeAbove,
        cutoff: zone.cutoff,
        maxCapacity: w.maxCapacity,
        bookedCount: 0,
        active: true,
        updatedAt: now,
      });
    }
  }
  return slots;
}

export function buildPaymentFromOrder(order: StoredOrder, userId?: string): StoredPayment {
  const now = order.placedAt || new Date().toISOString();
  return {
    paymentId: `PAY-${order.orderId}`,
    orderId: order.orderId,
    userId: userId && userId !== 'guest' ? userId : order.userId,
    provider: order.paymentProvider ?? 'cod',
    method: order.paymentMethod ?? 'cod',
    amount: order.total,
    currency: 'INR',
    status: order.paymentStatus ?? 'cod_pending',
    razorpayOrderId: order.razorpayOrderId,
    razorpayPaymentId: order.razorpayPaymentId,
    webhookVerified: false,
    failureReason: order.failureReason,
    paidAt: order.paidAt,
    createdAt: now,
    updatedAt: now,
  };
}

export function resolveUserRole(userId: string, email?: string): UserRole {
  const adminIds = (process.env.ADMIN_USER_IDS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const managerIds = (process.env.MANAGER_USER_IDS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const adminEmails = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  if (adminIds.includes(userId)) return 'admin';
  if (email && adminEmails.includes(email.trim().toLowerCase())) return 'admin';
  if (managerIds.includes(userId)) return 'manager';
  return 'customer';
}
