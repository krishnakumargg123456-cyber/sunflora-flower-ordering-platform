import { CITY_REGISTRY } from '../src/data/cities.js';
import { FLOWER_MENU_SECTIONS, STORE_PRODUCTS } from '../src/data/storeData.js';
import type {
  StoredBanner,
  StoredCategory,
  StoredCoupon,
  StoredDeliverySlot,
  StoredDeliveryStaff,
  StoredHomepageConfig,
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
    slug: p.id,
    name: p.name,
    flowerName: p.flowerName ?? p.name,
    category: p.category,
    menuSection: p.menuSection,
    price: p.price,
    mrp: p.mrp ?? null,
    image: p.image,
    galleryImages: [p.image],
    description: p.description,
    shortDescription: p.description.slice(0, 110),
    stemType: p.stemType ?? '',
    flowerType: p.category,
    flowerColor: p.tags?.[0] ?? 'Mixed',
    stemCount: p.sizeLabel ?? '',
    bouquetSize: p.sizeLabel ?? 'Standard',
    variants: [],
    freshnessInfo: p.vaseLife ? `Lasts ${p.vaseLife} with daily cool water` : 'Morning-cut at 5 AM, hydrated upright',
    status: 'published',
    isFeatured: ['single-crimson-rose', 'double-blush-cream-peonies', 'velvet-rose-korean-bouquet', 'rose-chocolate-combo'].includes(p.id),
    isBestseller: p.rating >= 4.9,
    isNewArrival: Boolean(p.isSeasonal),
    sourceLabel: p.sourceLabel,
    occasions: p.occasions,
    tags: p.tags,
    rating: p.rating,
    isSeasonal: Boolean(p.isSeasonal),
    available: p.cityAvailability?.mathura?.available ?? true,
    sameDayEligible: p.cityAvailability?.mathura?.sameDayEligible ?? true,
    seoTitle: `${p.name} | SUNFLORA Mathura`,
    seoDescription: p.description.slice(0, 155),
    isCustom: false,
    updatedAt: now,
  }));
}

export function buildSeedCategories(): StoredCategory[] {
  const now = new Date().toISOString();
  return FLOWER_MENU_SECTIONS.map((s, idx) => ({
    id: s.id,
    slug: s.id,
    title: s.label,
    subtitle: s.note,
    eyebrow: s.eyebrow,
    image: s.previewImage,
    seoTitle: `${s.label} — Fresh Flowers in Mathura | SUNFLORA`,
    seoDescription: s.note,
    order: idx + 1,
    active: true,
    productCount: STORE_PRODUCTS.filter((p) => p.menuSection === s.id).length,
    updatedAt: now,
  }));
}

export function buildSeedHomepage(): StoredHomepageConfig {
  const now = new Date().toISOString();
  return {
    announcementBar: 'Fresh Flowers, Thoughtful Gifts — Now Launching in Mathura.',
    heroBadge: 'Morning-Cut Daily · Mathura Atelier',
    heroHeading: 'Flowers say what words can’t.',
    heroSubtitle:
      'Hand-tied heirloom roses, golden sunflowers, sacred lotus, and artisan gift hampers wrapped in breathable cotton-linen paper with complimentary handwritten note cards.',
    heroCtaText: 'Explore Flower Shop',
    heroCtaTarget: 'all',
    heroImage: '/src/assets/images/sunflora_editorial_hero_1798115308305.jpg',
    featuredProductIds: [
      'single-crimson-rose',
      'double-blush-cream-peonies',
      'velvet-rose-korean-bouquet',
      'rose-chocolate-combo',
    ],
    sections: [
      { id: 'sec-story', key: 'story', title: 'Our Story & Philosophy', visible: true, order: 1 },
      { id: 'sec-collections', key: 'collections', title: 'Shop by Collection', visible: true, order: 2 },
      { id: 'sec-edit', key: 'featured-edit', title: 'The Sunflora Edit', visible: true, order: 3 },
      { id: 'sec-lookbook', key: 'lookbook', title: 'The Sunflower Muse Lookbook', visible: true, order: 4 },
      { id: 'sec-occasions', key: 'occasions', title: 'Gifts for Every Moment', visible: true, order: 5 },
      { id: 'sec-bespoke', key: 'bespoke', title: 'Bespoke Bouquet Studio', visible: true, order: 6 },
      { id: 'sec-pairings', key: 'pairings', title: 'Flowers Paired with Gifts', visible: true, order: 7 },
      { id: 'sec-plants', key: 'plants', title: 'Living Greens & Vases', visible: true, order: 8 },
      { id: 'sec-delivery', key: 'delivery', title: 'Mathura PIN Delivery', visible: true, order: 9 },
      { id: 'sec-journal', key: 'journal', title: 'Flower Care Journal', visible: true, order: 10 },
      { id: 'sec-reviews', key: 'reviews', title: 'Guest Notes & Reviews', visible: true, order: 11 },
      { id: 'sec-faqs', key: 'faqs', title: 'Common Questions', visible: true, order: 12 },
    ],
    updatedAt: now,
  };
}

export function buildSeedBanners(): StoredBanner[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'bnr-first-order',
      title: 'Welcome to SUNFLORA Mathura',
      subtitle: 'Use code SUNFLORA10 for 10% off your first bouquet · Free delivery above ₹999.',
      image: '/src/assets/images/velvet_rose_korean_1798126023498.jpg',
      ctaText: 'Shop Signature Bouquets',
      ctaTarget: 'signature-bouquets',
      active: true,
      order: 1,
      updatedAt: now,
    },
  ];
}

export function buildSeedDeliveryStaff(): StoredDeliveryStaff[] {
  return [
    { id: 'staff-arjun', name: 'Arjun Sharma', phone: '9876501122', activeZones: ['281001', '281003', '281004'], active: true },
    { id: 'staff-rohit', name: 'Rohit Verma', phone: '9876503344', activeZones: ['281121', '281006', '281201'], active: true },
  ];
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
