import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request } from 'express';
import { z } from 'zod';
import { CITY_REGISTRY, getCityById, lookupPinAcrossCities } from '../src/data/cities.js';
import {
  BLOG_ARTICLES,
  FAQS_LIST,
  FLOWER_MENU_SECTIONS,
  OCCASIONS_LIST,
  ORDER_STAGES,
  SAMPLE_REVIEWS,
  STORE_PRODUCTS,
} from '../src/data/storeData.js';
import { registerAdminRoutes } from './adminRoutes.js';
import {
  handleAdminLogin,
  handleAdminLogout,
  handleAdminMe,
  isAdminAuthConfigured,
  requirePrivateAdmin,
} from './adminAuth.js';
import {
  isClerkBackendSecretConfigured,
  isClerkConfigured,
  optionalAuth,
  requireAuth,
  type AuthenticatedRequest,
} from './auth.js';
import {
  closeDb,
  getStorageStatus,
  initDb,
  readDb,
  writeDb,
  type OrderStatus,
  type PaymentMethod,
  type StoredNotification,
  type StoredOrder,
  type StoredPayment,
  type SunfloraDatabase,
} from './db.js';
import { buildPaymentFromOrder } from './seedData.js';
import { UPLOADS_DIR, sendStudioEmail, verifySvixWebhook } from './integrations.js';

function getEffectiveProducts(db: SunfloraDatabase) {
  const baseMap = new Map(STORE_PRODUCTS.map((p) => [p.id, p]));
  const result = db.products.map((doc) => {
    const base = baseMap.get(doc.id);
    const ov = db.catalogOverrides[doc.id];
    const inv = db.inventory[doc.id];
    const price = ov?.price ?? doc.price;
    const mrpVal = ov?.mrp !== undefined ? (ov.mrp === null ? undefined : ov.mrp) : (doc.mrp ?? undefined);
    const available =
      (doc.status ?? 'published') === 'published' &&
      (ov?.available ?? doc.available) &&
      (!inv || inv.stockQty > 0);
    const sameDayEligible = ov?.sameDayEligible ?? doc.sameDayEligible;
    const isSeasonal = ov?.isSeasonal ?? doc.isSeasonal;

    if (base) {
      const mathuraAvail = base.cityAvailability?.mathura;
      return {
        ...base,
        name: doc.name || base.name,
        flowerName: doc.flowerName || base.flowerName,
        description: doc.description || base.description,
        category: doc.category || base.category,
        menuSection: (doc.menuSection || base.menuSection) as typeof base.menuSection,
        image: doc.image || base.image,
        price,
        mrp: mrpVal,
        galleryImages: doc.galleryImages?.length ? doc.galleryImages : undefined,
        variants: doc.variants?.length ? doc.variants : undefined,
        isSeasonal,
        occasions: doc.occasions?.length ? doc.occasions : base.occasions,
        tags: doc.tags?.length ? doc.tags : base.tags,
        cityAvailability: {
          ...base.cityAvailability,
          mathura: {
            ...(mathuraAvail ?? {
              available: true,
              sameDayEligible: true,
              nextDayEligible: true,
              deliveryNote: 'Mathura studio delivery',
            }),
            available,
            sameDayEligible,
          },
        },
      };
    }

    // Custom flower/product added from Admin Dashboard!
    return {
      id: doc.id,
      name: doc.name,
      flowerName: doc.flowerName || doc.name,
      menuSection: (doc.menuSection || 'signature-bouquets') as (typeof STORE_PRODUCTS)[number]['menuSection'],
      stemType: (doc.stemType || 'bouquet') as (typeof STORE_PRODUCTS)[number]['stemType'],
      sourceLabel: doc.sourceLabel || 'Sunflora Studio Mathura',
      image: doc.image,
      galleryImages: doc.galleryImages?.length ? doc.galleryImages : undefined,
      variants: doc.variants?.length ? doc.variants : undefined,
      imageAlt: doc.name,
      description: doc.description,
      price,
      mrp: mrpVal,
      category: doc.category,
      occasions: doc.occasions?.length ? doc.occasions : ['Birthday', 'Just Because'],
      tags: doc.tags ?? [],
      rating: doc.rating ?? 4.9,
      reviewCount: 0,
      isSeasonal,
      sizeLabel: doc.bouquetSize || doc.stemCount || 'Hand-tied bouquet',
      deliveryText: sameDayEligible ? 'Same-day in Mathura · 90–120 mins' : 'Scheduled next-day in Mathura',
      vaseLife: doc.freshnessInfo || '5–7 days',
      cityAvailability: {
        mathura: {
          available,
          sameDayEligible,
          nextDayEligible: true,
          sellerId: 'sunflora-mathura',
          deliveryNote: sameDayEligible ? 'Same-day in eligible Mathura PINs' : 'Scheduled next-day in Mathura',
        },
      },
    } as (typeof STORE_PRODUCTS)[number];
  });
  return result;
}

function getEffectiveCities(db: SunfloraDatabase) {
  const topAnnouncement = db.announcementOverride || db.homepage?.announcementBar || '';
  return CITY_REGISTRY.map((c) => ({
    ...c,
    supportEmail: db.storeSettings?.supportEmail || c.supportEmail,
    supportHours: db.storeSettings?.supportHours || c.supportHours,
    announcements: topAnnouncement
      ? [topAnnouncement, ...c.announcements.slice(1)]
      : c.announcements,
    deliveryZones: c.deliveryZones.map((z) => {
      const ov = db.zoneOverrides[z.pincode];
      const syncedFreeAbove = db.storeSettings?.freeDeliveryAbove ?? z.freeAbove;
      if (!ov) {
        return { ...z, freeAbove: syncedFreeAbove };
      }
      return {
        ...z,
        freeAbove: syncedFreeAbove,
        ...(ov.sameDay !== undefined ? { sameDay: ov.sameDay } : {}),
        ...(ov.deliveryFee !== undefined ? { deliveryFee: ov.deliveryFee } : {}),
        ...(ov.cutoff !== undefined ? { cutoff: ov.cutoff } : {}),
      };
    }),
  }));
}

function stageIndexToStatus(stageIndex: number, cancelled?: boolean): OrderStatus {
  if (cancelled) return 'cancelled';
  if (stageIndex >= 6) return 'delivered';
  if (stageIndex >= 5) return 'out_for_delivery';
  if (stageIndex >= 4) return 'ready';
  if (stageIndex >= 3) return 'preparing';
  if (stageIndex >= 1) return 'confirmed';
  return 'placed';
}

function recordNotification(
  db: SunfloraDatabase,
  input: Omit<StoredNotification, 'notificationId' | 'read' | 'createdAt'>
): void {
  const notif: StoredNotification = {
    ...input,
    notificationId: `NTF-${Date.now()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
    read: false,
    createdAt: new Date().toISOString(),
  };
  db.notifications = [notif, ...(db.notifications ?? [])].slice(0, 500);
}

function upsertPayment(
  db: SunfloraDatabase,
  order: StoredOrder,
  extra: Partial<StoredPayment> = {}
): void {
  const now = new Date().toISOString();
  const idx = db.payments.findIndex((p) => p.orderId === order.orderId);
  if (idx >= 0) {
    db.payments[idx] = {
      ...db.payments[idx],
      status: order.paymentStatus,
      amount: order.total,
      method: order.paymentMethod,
      provider: order.paymentProvider,
      razorpayOrderId: order.razorpayOrderId ?? db.payments[idx].razorpayOrderId,
      razorpayPaymentId: order.razorpayPaymentId ?? db.payments[idx].razorpayPaymentId,
      failureReason: order.failureReason ?? db.payments[idx].failureReason,
      paidAt: order.paidAt ?? db.payments[idx].paidAt,
      ...extra,
      updatedAt: now,
    };
  } else {
    db.payments = [
      { ...buildPaymentFromOrder(order, order.userId), ...extra, updatedAt: now },
      ...db.payments,
    ].slice(0, 1000);
  }
}

function adjustInventoryForOrder(
  db: SunfloraDatabase,
  order: StoredOrder,
  mode: 'deduct' | 'restore'
): void {
  const now = new Date().toISOString();
  for (const item of order.items) {
    const inv = db.inventory[item.productId];
    if (!inv) continue;
    const delta = mode === 'deduct' ? -item.quantity : item.quantity;
    const nextQty = Math.max(0, inv.stockQty + delta);
    inv.stockQty = nextQty;
    inv.inStock = nextQty > 0;
    inv.updatedAt = now;
    inv.history = [
      { delta, reason: mode === 'deduct' ? 'order_confirmed' : 'order_cancelled', orderId: order.orderId, at: now },
      ...(inv.history ?? []),
    ].slice(0, 50);
  }
}

function findMatchingDeliverySlot(db: SunfloraDatabase, pincode: string, deliverySlotLabel: string) {
  const normalized = deliverySlotLabel.trim().toLowerCase();
  return (
    db.deliverySlots.find(
      (s) =>
        s.pincode === pincode &&
        (s.timeWindow.toLowerCase() === normalized ||
          normalized.includes(s.label.toLowerCase()) ||
          s.slotId.toLowerCase() === normalized)
    ) ?? null
  );
}

function adjustSlotBooking(
  db: SunfloraDatabase,
  pincode: string,
  deliverySlotLabel: string,
  delta: number
): string | undefined {
  const slot = findMatchingDeliverySlot(db, pincode, deliverySlotLabel);
  if (!slot) return undefined;
  slot.bookedCount = Math.max(0, slot.bookedCount + delta);
  slot.updatedAt = new Date().toISOString();
  return slot.slotId;
}

/**
 * Strict Owner-Only Admin Middleware:
 * ONLY allows a signed HTTP-only private admin session cookie issued by
 * POST /api/admin/auth/login (fixed ADMIN_EMAIL + ADMIN_PASSWORD in .env).
 * Customer Clerk logins are explicitly ignored and denied.
 */
const requireAdminAccess = requirePrivateAdmin;

interface RawBodyRequest extends Request {
  rawBody?: string;
}

const app = express();
app.set('trust proxy', 1);
const PORT = Number(process.env.API_PORT || process.env.PORT || 5000);

function getRazorpayKeys() {
  const keyId = (process.env.RAZORPAY_KEY_ID || '').trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  const webhookSecret = (process.env.RAZORPAY_WEBHOOK_SECRET || '').trim();
  const configured = Boolean(
    keyId &&
      keySecret &&
      /^rzp_(test|live)_/.test(keyId)
  );
  const mode: 'live' | 'test' | 'unconfigured' = !configured
    ? 'unconfigured'
    : keyId.startsWith('rzp_live_')
      ? 'live'
      : 'test';
  return { keyId, keySecret, webhookSecret, configured, mode };
}

function timingSafeHexEqual(a: string, b: string): boolean {
  try {
    const bufA = Buffer.from(a, 'utf8');
    const bufB = Buffer.from(b, 'utf8');
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  } catch {
    return false;
  }
}

app.use(
  express.json({
    limit: '8mb',
    verify: (req, _res, buf) => {
      (req as RawBodyRequest).rawBody = buf.toString('utf8');
    },
  })
);
app.use('/uploads', express.static(UPLOADS_DIR));

// Baseline HTTP security headers
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

// CORS for local development / separate frontend origin
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Razorpay-Signature, X-Admin-Token, svix-id, svix-timestamp, svix-signature');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  if (req.method === 'OPTIONS') {
    res.sendStatus(204);
    return;
  }
  next();
});

// ── Health & Public Config ───────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  const rzp = getRazorpayKeys();
  res.json({
    ok: true,
    service: 'sunflora-api',
    version: '1.1.0',
    city: 'Mathura',
    productsCount: STORE_PRODUCTS.length,
    clerkConfigured: isClerkConfigured(),
    clerkBackendReady: isClerkBackendSecretConfigured(),
    adminConfigured: isAdminAuthConfigured(),
    razorpayConfigured: rzp.configured,
    razorpayMode: rzp.mode,
    geminiConfigured: Boolean(
      process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
    ),
    storage: getStorageStatus(),
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/config', (_req, res) => {
  const db = readDb();
  const city = getEffectiveCities(db)[0] ?? getCityById('mathura', CITY_REGISTRY);
  res.json({
    ok: true,
    appName: db.storeSettings?.storeName || 'SUNFLORA — Flowers, Gifts & Happiness',
    defaultCity: {
      id: city.id,
      name: city.name,
      state: city.state,
      defaultPincode: db.storeSettings?.defaultPincode || city.defaultPincode,
      supportEmail: db.storeSettings?.supportEmail || city.supportEmail,
      supportHours: db.storeSettings?.supportHours || city.supportHours,
    },
    freeDeliveryAbove: db.storeSettings?.freeDeliveryAbove ?? 999,
    codEnabled: db.storeSettings?.codEnabled ?? true,
    codMaxAmount: db.storeSettings?.codMaxAmount ?? 15000,
    clerkConfigured: isClerkConfigured(),
    apiVersion: '1.2.0',
  });
});

// ── Public Catalog & Delivery Zones ──────────────────────────────────
app.get('/api/products', (req, res) => {
  const db = readDb();
  const products = getEffectiveProducts(db);
  const section = String(req.query.section || 'all').trim().toLowerCase();
  const q = String(req.query.q || '').trim().toLowerCase();
  const stemType = String(req.query.stemType || 'all').trim().toLowerCase();
  const occasion = String(req.query.occasion || '').trim().toLowerCase();
  const sameDay = String(req.query.sameDay || '').toLowerCase() === 'true';
  const includeHidden = String(req.query.includeHidden || '').toLowerCase() === 'true';

  const items = products.filter((p) => {
    if (!includeHidden && p.cityAvailability?.mathura && !p.cityAvailability.mathura.available) {
      return false;
    }
    if (section !== 'all' && p.menuSection.toLowerCase() !== section) return false;
    if (stemType !== 'all' && (p.stemType || '').toLowerCase() !== stemType) return false;
    if (occasion && !p.occasions.some((o) => o.toLowerCase() === occasion)) return false;
    if (sameDay && !p.cityAvailability?.mathura?.sameDayEligible) return false;
    if (q) {
      const hay = [
        p.name,
        p.flowerName ?? '',
        p.description,
        p.category,
        ...p.occasions,
        ...p.tags,
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  res.json({
    ok: true,
    total: items.length,
    products: items,
  });
});

app.get('/api/products/:id', (req, res) => {
  const db = readDb();
  const found = getEffectiveProducts(db).find((p) => p.id === req.params.id);
  if (!found) {
    res.status(404).json({ ok: false, error: 'Arrangement not found.' });
    return;
  }
  res.json({ ok: true, product: found });
});

app.get('/api/categories', (_req, res) => {
  const db = readDb();
  const products = getEffectiveProducts(db);
  const categories = db.categories
    .filter((c) => c.active)
    .sort((a, b) => a.order - b.order)
    .map((sec) => {
      const items = products.filter((p) => p.menuSection === sec.id && p.cityAvailability?.mathura?.available !== false);
      const minPrice = items.length ? Math.min(...items.map((x) => x.price)) : null;
      return {
        id: sec.id,
        label: sec.title,
        shortLabel: sec.title,
        note: sec.subtitle,
        eyebrow: sec.eyebrow,
        previewImage: sec.image || '/src/assets/images/natural_bouquet_roses_1798103517664.jpg',
        count: items.length,
        minPrice,
      };
    });
  res.json({ ok: true, total: categories.length, categories });
});

app.get('/api/occasions', (_req, res) => {
  const db = readDb();
  const products = getEffectiveProducts(db);
  const occasions = OCCASIONS_LIST.map((occ) => {
    const items = products.filter((p) =>
      p.occasions.some((o) => o.toLowerCase() === occ.label.toLowerCase())
    );
    const minPrice = items.length ? Math.min(...items.map((x) => x.price)) : null;
    return {
      ...occ,
      count: items.length,
      minPrice,
    };
  });
  res.json({ ok: true, total: occasions.length, occasions });
});

app.get('/api/faqs', (_req, res) => {
  res.json({ ok: true, total: FAQS_LIST.length, faqs: FAQS_LIST });
});

app.get('/api/journal', (_req, res) => {
  res.json({ ok: true, total: BLOG_ARTICLES.length, articles: BLOG_ARTICLES });
});

app.get('/api/journal/:id', (req, res) => {
  const found = BLOG_ARTICLES.find((a) => a.id === req.params.id);
  if (!found) {
    res.status(404).json({ ok: false, error: 'Article not found.' });
    return;
  }
  res.json({ ok: true, article: found });
});

app.get('/api/cities', (_req, res) => {
  const db = readDb();
  res.json({
    ok: true,
    cities: getEffectiveCities(db),
  });
});

app.get('/api/pincode/:pin', (req, res) => {
  const pin = String(req.params.pin || '').replace(/\D/g, '');
  if (pin.length !== 6) {
    res.status(400).json({ ok: false, error: 'Enter a valid 6-digit Indian PIN code.' });
    return;
  }
  const db = readDb();
  const cities = getEffectiveCities(db);
  const match = lookupPinAcrossCities(pin, cities);
  if (!match) {
    res.status(404).json({
      ok: false,
      serviceable: false,
      error: `PIN ${pin} is not yet in our active Mathura delivery zones.`,
    });
    return;
  }
  res.json({
    ok: true,
    serviceable: true,
    city: {
      id: match.city.id,
      name: match.city.name,
      state: match.city.state,
    },
    zone: match.zone,
  });
});

// ── Public Interactive Endpoints ─────────────────────────────────────
const newsletterSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
});

app.post('/api/newsletter', (req, res) => {
  const parsed = newsletterSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid email.' });
    return;
  }
  const db = readDb();
  const email = parsed.data.email.toLowerCase();
  const alreadySubscribed = db.newsletter.some((n) => n.email === email);
  if (!alreadySubscribed) {
    db.newsletter.push({ email, subscribedAt: new Date().toISOString() });
    writeDb(db);
  }
  res.json({
    ok: true,
    message: alreadySubscribed
      ? 'You are already subscribed to Studio Dispatches.'
      : 'Welcome to Studio Dispatches — you are subscribed!',
    alreadySubscribed,
  });
});

app.get('/api/newsletter/status', (req, res) => {
  const email = String(req.query.email || '').trim().toLowerCase();
  if (!email) {
    res.status(400).json({ ok: false, error: 'email query parameter is required.' });
    return;
  }
  const db = readDb();
  res.json({
    ok: true,
    subscribed: db.newsletter.some((n) => n.email === email),
  });
});

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name.').max(80),
  email: z.string().trim().email('Enter a valid email address.'),
  phone: z.string().trim().max(20).optional().default(''),
  topic: z.string().trim().max(60).optional().default('General Inquiry'),
  message: z.string().trim().min(8, 'Please share a few words about how we can help.').max(1200),
});

app.post('/api/contact', (req, res) => {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid inquiry.' });
    return;
  }
  const db = readDb();
  const ticket = {
    ticketId: `SUP-${Date.now().toString().slice(-6)}-${crypto.randomBytes(1).toString('hex').toUpperCase()}`,
    ...parsed.data,
    status: 'open' as const,
    createdAt: new Date().toISOString(),
  };
  db.contacts = [ticket, ...db.contacts].slice(0, 200);
  writeDb(db);
  res.status(201).json({
    ok: true,
    ticketId: ticket.ticketId,
    message: `Thank you, ${ticket.name}. Your message has been logged (${ticket.ticketId}).`,
    ticket,
  });
});

app.get('/api/reviews', (_req, res) => {
  const db = readDb();
  const combined = [
    ...db.reviews
      .filter((r) => (r.status ?? 'published') !== 'hidden')
      .map((r) => ({
        id: r.id,
        name: r.name,
        area: r.area,
        product: r.product,
        rating: r.rating,
        text: r.text,
        adminReply: r.adminReply ?? null,
        date: new Date(r.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }),
        verified: r.verified,
      })),
    ...SAMPLE_REVIEWS.map((s) => ({ ...s, adminReply: null, verified: false })),
  ];
  res.json({ ok: true, total: combined.length, reviews: combined });
});

const reviewSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name.').max(60),
  area: z.string().trim().min(2, 'Enter your area or city.').max(80),
  product: z.string().trim().max(80).optional().default('SUNFLORA Bouquet'),
  rating: z.number().int().min(1).max(5).default(5),
  text: z.string().trim().min(10, 'Write at least 10 characters for your review.').max(500),
});

app.post('/api/reviews', optionalAuth, (req: AuthenticatedRequest, res) => {
  const parsed = reviewSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid review.' });
    return;
  }
  const db = readDb();
  const created = {
    id: `rev-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    ...parsed.data,
    verified: Boolean(req.authUserId),
    createdAt: new Date().toISOString(),
  };
  db.reviews = [created, ...db.reviews].slice(0, 200);
  writeDb(db);
  res.status(201).json({ ok: true, review: created });
});

const giftFinderSchema = z.object({
  occasion: z.string().optional().default('Birthday'),
  recipient: z.string().optional().default('Partner'),
  budgetId: z.string().optional().default('any'),
  colorId: z.string().optional().default('any'),
  giftType: z.string().optional().default('any'),
});

app.post('/api/gift-finder', (req, res) => {
  const parsed = giftFinderSchema.safeParse(req.body ?? {});
  const data = parsed.success ? parsed.data : giftFinderSchema.parse({});
  const maxPrice =
    data.budgetId === 'under-700' ? 700 : data.budgetId === 'under-1100' ? 1100 : 99999;

  const matches = STORE_PRODUCTS.filter((p) => {
    if (p.price > maxPrice) return false;
    if (data.giftType === 'flowers' && p.category !== 'flowers') {
      return false;
    }
    if (data.giftType === 'gifts' && p.category !== 'gifts') return false;
    if (data.giftType === 'combos' && p.category !== 'combos') return false;
    if (
      data.giftType === 'plants' &&
      p.category !== 'plants' &&
      p.menuSection !== 'lilies-orchids' &&
      p.menuSection !== 'plants-vases'
    ) {
      return false;
    }
    if (data.colorId !== 'any') {
      const hasColor = p.colors?.includes(
        data.colorId as 'red-pink' | 'yellow' | 'white' | 'lavender-blue'
      );
      if (p.colors && p.colors.length > 0) {
        if (!hasColor) return false;
      } else {
        const hay = `${p.name} ${p.description} ${p.flowerName}`.toLowerCase();
        if (data.colorId === 'red-pink' && !/(red|crimson|ruby|rose|pink|blush|peony)/.test(hay)) {
          return false;
        }
        if (data.colorId === 'yellow' && !/(sunflower|yellow|golden|marigold|daisy)/.test(hay)) {
          return false;
        }
        if (data.colorId === 'white' && !/(white|ivory|pearl|lily|lilies|jasmine)/.test(hay)) {
          return false;
        }
        if (data.colorId === 'lavender-blue' && !/(lavender|blue|violet|hydrangea|orchid)/.test(hay)) {
          return false;
        }
      }
    }
    return true;
  })
    .sort((a, b) => {
      const aOcc = a.occasions.some((o) => o.toLowerCase() === data.occasion.toLowerCase()) ? 1 : 0;
      const bOcc = b.occasions.some((o) => o.toLowerCase() === data.occasion.toLowerCase()) ? 1 : 0;
      if (aOcc !== bOcc) return bOcc - aOcc;
      return b.rating - a.rating;
    })
    .slice(0, 8);

  res.json({
    ok: true,
    total: matches.length,
    products: matches,
  });
});

const customBouquetSchema = z.object({
  title: z.string().trim().max(60).optional().default('Custom Bouquet'),
  stems: z
    .array(
      z.object({
        flowerId: z.string(),
        colorId: z.string(),
        count: z.number().int().min(1).max(40),
      })
    )
    .min(1),
  estimatedTotal: z.number().positive(),
});

app.get('/api/bouquets/custom', optionalAuth, (req: AuthenticatedRequest, res) => {
  const db = readDb();
  const list = req.authUserId
    ? db.customBouquets.filter((b) => b.userId === req.authUserId)
    : db.customBouquets.slice(0, 10);
  res.json({ ok: true, bouquets: list });
});

app.post('/api/bouquets/custom', optionalAuth, (req: AuthenticatedRequest, res) => {
  const parsed = customBouquetSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ ok: false, error: 'Please include at least one stem in your bouquet.' });
    return;
  }
  const db = readDb();
  const totalStems = parsed.data.stems.reduce((s, x) => s + x.count, 0);
  const record = {
    id: `bq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    userId: req.authUserId,
    title: parsed.data.title,
    stems: parsed.data.stems,
    totalStems,
    estimatedTotal: parsed.data.estimatedTotal,
    createdAt: new Date().toISOString(),
  };
  db.customBouquets.unshift(record);
  db.customBouquets = db.customBouquets.slice(0, 100);
  writeDb(db);
  res.status(201).json({ ok: true, bouquet: record });
});

// ── Authenticated Personal Dashboard APIs ────────────────────────────
app.get('/api/me', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.authUserId!;
  const db = readDb();
  const profile = db.profiles[userId] ?? null;
  const addresses = db.addresses[userId] ?? [];
  const reminders = db.reminders[userId] ?? [];
  const wishlist = db.wishlist[userId] ?? [];
  const orders = db.orders[userId] ?? [];
  const diary = db.diary[userId] ?? [];

  res.json({
    ok: true,
    userId,
    profile,
    addresses,
    reminders,
    wishlist,
    orders,
    diary,
    stats: {
      ordersCount: orders.length,
      activeOrdersCount: orders.filter((o) => !o.cancelled && o.stageIndex < 6).length,
      wishlistCount: wishlist.length,
      addressesCount: addresses.length,
      remindersCount: reminders.length,
      diaryCount: diary.length,
    },
  });
});

// Profile
const profileSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  email: z.string().trim().email().optional().default(''),
  phone: z.string().trim().max(24).optional().default(''),
  photoUrl: z.string().trim().max(600).optional().default(''),
  dateOfBirth: z.string().trim().max(20).optional().default(''),
  anniversaryDate: z.string().trim().max(20).optional().default(''),
  city: z.string().trim().max(60).optional().default('Mathura'),
  pincode: z.string().trim().max(10).optional().default('281001'),
  bio: z.string().trim().max(240).optional().default(''),
  favoriteFlower: z.string().trim().max(60).optional().default('Garden Roses'),
  defaultDeliveryNote: z.string().trim().max(180).optional().default(''),
  prefs: z
    .object({
      orderUpdates: z.boolean(),
      seasonalOffers: z.boolean(),
      giftReminders: z.boolean(),
    })
    .optional(),
});

app.get('/api/profile', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = readDb();
  res.json({ ok: true, profile: db.profiles[req.authUserId!] ?? null });
});

app.put('/api/profile', requireAuth, (req: AuthenticatedRequest, res) => {
  const parsed = profileSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid profile.' });
    return;
  }
  const userId = req.authUserId!;
  const db = readDb();
  const prev = db.profiles[userId];
  const next = {
    userId,
    fullName: parsed.data.fullName,
    email: parsed.data.email || req.authEmail || prev?.email || '',
    phone: parsed.data.phone,
    photoUrl: parsed.data.photoUrl || prev?.photoUrl || '',
    dateOfBirth: parsed.data.dateOfBirth,
    anniversaryDate: parsed.data.anniversaryDate,
    city: parsed.data.city || 'Mathura',
    pincode: parsed.data.pincode || '281001',
    bio: parsed.data.bio,
    favoriteFlower: parsed.data.favoriteFlower || 'Garden Roses',
    defaultDeliveryNote: parsed.data.defaultDeliveryNote,
    prefs: parsed.data.prefs ??
      prev?.prefs ?? {
        orderUpdates: true,
        seasonalOffers: true,
        giftReminders: false,
      },
    updatedAt: new Date().toISOString(),
  };
  db.profiles[userId] = next;
  writeDb(db);
  res.json({ ok: true, profile: next, message: 'Profile synced to SUNFLORA server.' });
});

// Addresses
const addressSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  mobile: z.string().trim().min(8).max(20),
  pincode: z.string().trim().regex(/^\d{6}$/, 'Enter a valid 6-digit PIN code.'),
  flat: z.string().trim().min(2).max(120),
  street: z.string().trim().min(2).max(140),
  landmark: z.string().trim().max(120).optional().default(''),
  city: z.string().trim().min(2).max(60),
  state: z.string().trim().min(2).max(60),
  type: z.enum(['Home', 'Work', 'Other']),
  isDefault: z.boolean().optional().default(false),
});

app.get('/api/addresses', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = readDb();
  res.json({ ok: true, addresses: db.addresses[req.authUserId!] ?? [] });
});

app.post('/api/addresses', requireAuth, (req: AuthenticatedRequest, res) => {
  const parsed = addressSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid address.' });
    return;
  }
  const userId = req.authUserId!;
  const db = readDb();
  const list = db.addresses[userId] ?? [];
  const isDefault = list.length === 0 ? true : parsed.data.isDefault;
  const base = isDefault ? list.map((a) => ({ ...a, isDefault: false })) : list;
  const created = {
    ...parsed.data,
    id: `addr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    isDefault,
  };
  db.addresses[userId] = [created, ...base];
  writeDb(db);
  res.status(201).json({ ok: true, address: created, addresses: db.addresses[userId] });
});

app.put('/api/addresses/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const parsed = addressSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid address.' });
    return;
  }
  const userId = req.authUserId!;
  const db = readDb();
  const list = db.addresses[userId] ?? [];
  const idx = list.findIndex((a) => a.id === req.params.id);
  if (idx < 0) {
    res.status(404).json({ ok: false, error: 'Address not found.' });
    return;
  }
  db.addresses[userId] = list.map((a) => {
    if (a.id === req.params.id) return { ...parsed.data, id: a.id };
    if (parsed.data.isDefault) return { ...a, isDefault: false };
    return a;
  });
  writeDb(db);
  res.json({ ok: true, addresses: db.addresses[userId] });
});

app.delete('/api/addresses/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.authUserId!;
  const db = readDb();
  const list = (db.addresses[userId] ?? []).filter((a) => a.id !== req.params.id);
  if (list.length > 0 && !list.some((a) => a.isDefault)) {
    list[0] = { ...list[0], isDefault: true };
  }
  db.addresses[userId] = list;
  writeDb(db);
  res.json({ ok: true, addresses: list });
});

// Reminders
const reminderSchema = z.object({
  title: z.string().trim().min(2).max(60),
  occasion: z.enum(['Birthday', 'Anniversary', 'Wedding', 'Other']),
  date: z.string().trim().min(1),
  recipientName: z.string().trim().max(60).optional().default(''),
  notes: z.string().trim().max(240).optional().default(''),
  channel: z.enum(['Email', 'SMS', 'In-app']),
});

app.get('/api/reminders', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = readDb();
  res.json({ ok: true, reminders: db.reminders[req.authUserId!] ?? [] });
});

app.post('/api/reminders', requireAuth, (req: AuthenticatedRequest, res) => {
  const parsed = reminderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid reminder.' });
    return;
  }
  const userId = req.authUserId!;
  const db = readDb();
  const created = {
    ...parsed.data,
    id: `rem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  };
  db.reminders[userId] = [created, ...(db.reminders[userId] ?? [])];
  writeDb(db);
  res.status(201).json({ ok: true, reminder: created, reminders: db.reminders[userId] });
});

app.put('/api/reminders/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const parsed = reminderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid reminder.' });
    return;
  }
  const userId = req.authUserId!;
  const db = readDb();
  const list = db.reminders[userId] ?? [];
  db.reminders[userId] = list.map((r) => (r.id === req.params.id ? { ...parsed.data, id: r.id } : r));
  writeDb(db);
  res.json({ ok: true, reminders: db.reminders[userId] });
});

app.delete('/api/reminders/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.authUserId!;
  const db = readDb();
  db.reminders[userId] = (db.reminders[userId] ?? []).filter((r) => r.id !== req.params.id);
  writeDb(db);
  res.json({ ok: true, reminders: db.reminders[userId] });
});

// Wishlist
app.get('/api/wishlist', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = readDb();
  res.json({ ok: true, wishlist: db.wishlist[req.authUserId!] ?? [] });
});

app.post('/api/wishlist/toggle', requireAuth, (req: AuthenticatedRequest, res) => {
  const productId = String(req.body?.productId || '').trim();
  if (!productId) {
    res.status(400).json({ ok: false, error: 'productId is required.' });
    return;
  }
  const userId = req.authUserId!;
  const db = readDb();
  const current = db.wishlist[userId] ?? [];
  const exists = current.includes(productId);
  const next = exists ? current.filter((id) => id !== productId) : [productId, ...current];
  db.wishlist[userId] = next;
  writeDb(db);
  res.json({ ok: true, added: !exists, wishlist: next });
});

// ── Real Payments, Pricing Engine & Order Fulfillment ────────────────
const checkoutItemSchema = z.object({
  id: z.string().min(1).max(160),
  productId: z.string().min(1).max(120),
  name: z.string().trim().min(1).max(160),
  subtitle: z.string().trim().max(200).optional().default(''),
  image: z.string().trim().max(600).optional().default(''),
  unitPrice: z.number().nonnegative().optional(),
  quantity: z.number().int().min(1).max(25),
  note: z.string().trim().max(200).optional(),
  variantId: z.string().trim().max(80).optional(),
  variantLabel: z.string().trim().max(80).optional(),
});

const shippingAddressSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter recipient or buyer full name.').max(80),
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/\D/g, '').slice(-10))
    .refine((v) => /^[6-9]\d{9}$/.test(v), 'Enter a valid 10-digit Indian mobile number.'),
  email: z
    .string()
    .trim()
    .email('Enter a valid email address.')
    .or(z.literal(''))
    .optional()
    .default(''),
  flat: z.string().trim().min(2, 'Enter house / flat / building details.').max(140),
  street: z.string().trim().min(2, 'Enter street / colony / locality.').max(160),
  landmark: z.string().trim().max(120).optional().default(''),
  city: z.string().trim().min(2).max(60).optional().default('Mathura'),
  state: z.string().trim().min(2).max(60).optional().default('Uttar Pradesh'),
  pincode: z
    .string()
    .trim()
    .transform((v) => v.replace(/\D/g, ''))
    .refine((v) => /^\d{6}$/.test(v), 'Enter a valid 6-digit Indian PIN code.'),
  addressType: z.enum(['Home', 'Work', 'Other']).optional().default('Home'),
});

const quoteRequestSchema = z.object({
  items: z.array(checkoutItemSchema).min(1, 'Your bag is empty.'),
  pincode: z.string().trim().min(6).max(10),
  couponCode: z.string().trim().max(40).optional().default(''),
});

const checkoutOrderSchema = z.object({
  items: z.array(checkoutItemSchema).min(1, 'Your bag is empty.'),
  shippingAddress: shippingAddressSchema,
  recipientName: z.string().trim().max(80).optional().default(''),
  deliveryDate: z.string().trim().min(1).max(40),
  deliverySlot: z.string().trim().min(1).max(60),
  couponCode: z.string().trim().max(40).optional().default(''),
  preferredMethod: z.enum(['cod', 'upi', 'card', 'netbanking', 'razorpay']).optional().default('upi'),
});

function computeVerifiedOrderTotals(
  rawItems: z.infer<typeof checkoutItemSchema>[],
  rawPin: string,
  rawCoupon: string,
  db: SunfloraDatabase
) {
  const effectiveCities = getEffectiveCities(db);
  const effectiveProducts = getEffectiveProducts(db);
  const cleanedPin = rawPin.replace(/\D/g, '');
  const pinMatch = lookupPinAcrossCities(cleanedPin, effectiveCities);
  if (!pinMatch) {
    return {
      ok: false as const,
      error: `PIN ${cleanedPin || rawPin} is outside our active delivery zones (${effectiveCities[0].deliveryZones.map((z) => z.pincode).join(', ')}).`,
    };
  }

  const verifiedItems: StoredOrder['items'] = [];
  let subtotal = 0;

  for (const item of rawItems) {
    const product = effectiveProducts.find((p) => p.id === item.productId);
    if (product) {
      if (product.cityAvailability?.mathura && !product.cityAvailability.mathura.available) {
        return {
          ok: false as const,
          error: `"${product.name}" is currently unavailable or unpublished.`,
        };
      }
      const selectedVariant =
        item.variantId && Array.isArray(product.variants)
          ? product.variants.find((v) => v.id === item.variantId)
          : undefined;
      const unitPrice = selectedVariant ? selectedVariant.price : product.price;
      const displayName = selectedVariant
        ? `${product.name} (${selectedVariant.label})`
        : product.name;
      subtotal += unitPrice * item.quantity;
      verifiedItems.push({
        id: item.id,
        productId: product.id,
        name: displayName,
        subtitle: item.subtitle || product.sourceLabel,
        image: product.image,
        unitPrice,
        quantity: item.quantity,
        note: item.note,
      });
      continue;
    }

    // Support bespoke custom bouquets stored on backend or passed from builder
    if (item.productId.startsWith('custom-') || item.productId.startsWith('bq-')) {
      const saved = db.customBouquets.find((b) => b.id === item.productId);
      const unitPrice = saved
        ? Math.max(99, Math.round(saved.estimatedTotal))
        : Math.max(199, Math.round(item.unitPrice ?? 0));
      if (!unitPrice || unitPrice > 50000) {
        return { ok: false as const, error: `Invalid price for custom item "${item.name}".` };
      }
      subtotal += unitPrice * item.quantity;
      verifiedItems.push({
        id: item.id,
        productId: item.productId,
        name: item.name,
        subtitle: item.subtitle || 'Bespoke Studio Bouquet',
        image: item.image || '/src/assets/images/sunflora_editorial_hero_1798115308305.jpg',
        unitPrice,
        quantity: item.quantity,
        note: item.note,
      });
      continue;
    }

    return { ok: false as const, error: `Product "${item.name}" is no longer available.` };
  }

  // Validate stock from the `inventory` collection for catalog products
  for (const item of verifiedItems) {
    const inv = db.inventory[item.productId];
    if (inv && (!inv.inStock || inv.stockQty < item.quantity)) {
      return {
        ok: false as const,
        error: `"${item.name}" currently has only ${inv.stockQty} left in stock.`,
      };
    }
  }

  // Validate coupon against the `coupons` collection
  const normalizedCoupon = (rawCoupon || '').trim().toUpperCase();
  let discount = 0;
  let appliedCoupon: string | undefined;
  let couponMessage: string | undefined;
  if (normalizedCoupon.length > 0) {
    const coupon = db.coupons.find((c) => c.code.toUpperCase() === normalizedCoupon);
    const expired = coupon?.expiresAt ? new Date(coupon.expiresAt).getTime() < Date.now() : false;
    if (!coupon || !coupon.active || expired) {
      couponMessage = `Promo code "${normalizedCoupon}" is invalid or expired.`;
    } else if (subtotal < coupon.minOrder) {
      couponMessage = `${coupon.code} requires a minimum bag total of ₹${coupon.minOrder}.`;
    } else {
      const rawDiscount =
        coupon.type === 'percent' ? Math.round((subtotal * coupon.value) / 100) : coupon.value;
      discount = Math.min(rawDiscount, coupon.maxDiscount > 0 ? coupon.maxDiscount : rawDiscount);
      appliedCoupon = coupon.code;
      couponMessage = `${coupon.code} applied — ₹${discount} saved.`;
    }
  }

  const freeAbove = pinMatch.zone.freeAbove || db.storeSettings.freeDeliveryAbove;
  const deliveryFee = subtotal >= freeAbove ? 0 : pinMatch.zone.deliveryFee;
  const total = Math.max(0, subtotal - discount + deliveryFee);

  return {
    ok: true as const,
    pinMatch,
    verifiedItems,
    subtotal,
    discount,
    appliedCoupon,
    couponMessage,
    deliveryFee,
    freeAbove,
    total,
    amountPaise: total * 100,
  };
}

function generateOrderId(): string {
  const stamp = Date.now().toString().slice(-6);
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `SF-${stamp}-${rand}`;
}

function findOrderAcrossUsers(
  db: SunfloraDatabase,
  orderId: string
): { userKey: string; index: number; order: StoredOrder } | null {
  for (const [userKey, list] of Object.entries(db.orders)) {
    const idx = list.findIndex((o) => o.orderId === orderId);
    if (idx >= 0) {
      return { userKey, index: idx, order: list[idx] };
    }
  }
  return null;
}

app.get('/api/payments/config', (_req, res) => {
  const db = readDb();
  const rzp = getRazorpayKeys();
  res.json({
    ok: true,
    currency: 'INR',
    codEnabled: db.storeSettings?.codEnabled ?? true,
    codMaxAmount: db.storeSettings?.codMaxAmount ?? 15000,
    razorpayConfigured: rzp.configured,
    mode: rzp.mode,
    keyId: rzp.configured ? rzp.keyId : null,
    webhookConfigured: Boolean(rzp.webhookSecret),
    supportedMethods: (db.storeSettings?.codEnabled ?? true)
      ? ['upi', 'card', 'netbanking', 'cod']
      : ['upi', 'card', 'netbanking'],
    freeDeliveryAbove: db.storeSettings?.freeDeliveryAbove ?? 999,
  });
});

app.post('/api/orders/quote', (req, res) => {
  const parsed = quoteRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid quote request.' });
    return;
  }
  const db = readDb();
  const quote = computeVerifiedOrderTotals(
    parsed.data.items,
    parsed.data.pincode,
    parsed.data.couponCode,
    db
  );
  if (!quote.ok) {
    res.status(400).json({ ok: false, error: quote.error });
    return;
  }
  res.json({
    ok: true,
    subtotal: quote.subtotal,
    discount: quote.discount,
    appliedCoupon: quote.appliedCoupon ?? null,
    couponMessage: quote.couponMessage ?? null,
    deliveryFee: quote.deliveryFee,
    freeAbove: quote.freeAbove,
    total: quote.total,
    amountPaise: quote.amountPaise,
    zone: quote.pinMatch.zone,
    city: {
      id: quote.pinMatch.city.id,
      name: quote.pinMatch.city.name,
      state: quote.pinMatch.city.state,
    },
  });
});

app.post('/api/orders/cod', optionalAuth, (req: AuthenticatedRequest, res) => {
  const parsed = checkoutOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid order details.' });
    return;
  }

  const db = readDb();
  const quote = computeVerifiedOrderTotals(
    parsed.data.items,
    parsed.data.shippingAddress.pincode,
    parsed.data.couponCode,
    db
  );
  if (!quote.ok) {
    res.status(400).json({ ok: false, error: quote.error });
    return;
  }
  if (!(db.storeSettings?.codEnabled ?? true)) {
    res.status(400).json({
      ok: false,
      error: 'Cash on Delivery is currently disabled by the studio. Please pay online.',
    });
    return;
  }
  const codLimit = db.storeSettings?.codMaxAmount ?? 15000;
  if (quote.total > codLimit) {
    res.status(400).json({
      ok: false,
      error: `Cash on Delivery is available up to ₹${codLimit.toLocaleString('en-IN')}. Please pay online for larger orders.`,
    });
    return;
  }

  const matchingSlot = findMatchingDeliverySlot(db, quote.pinMatch.zone.pincode, parsed.data.deliverySlot);
  if (matchingSlot && (!matchingSlot.active || matchingSlot.bookedCount >= matchingSlot.maxCapacity)) {
    res.status(400).json({
      ok: false,
      error: `The "${matchingSlot.timeWindow}" slot for ${quote.pinMatch.zone.pincode} is full. Please choose another window.`,
    });
    return;
  }

  const userKey = req.authUserId ?? 'guest';
  const orderId = generateOrderId();
  const area = quote.pinMatch.zone.area.split('/')[0].trim();
  const order: StoredOrder = {
    orderId,
    userId: req.authUserId,
    placedAt: new Date().toISOString(),
    city: quote.pinMatch.city.name,
    pincode: quote.pinMatch.zone.pincode,
    area,
    deliveryDate: parsed.data.deliveryDate,
    deliverySlot: parsed.data.deliverySlot,
    deliverySlotId: matchingSlot?.slotId,
    recipientName: parsed.data.recipientName || parsed.data.shippingAddress.fullName,
    customerPhone: parsed.data.shippingAddress.phone,
    customerEmail: parsed.data.shippingAddress.email || req.authEmail || '',
    shippingAddress: {
      fullName: parsed.data.shippingAddress.fullName,
      phone: parsed.data.shippingAddress.phone,
      email: parsed.data.shippingAddress.email || req.authEmail || '',
      flat: parsed.data.shippingAddress.flat,
      street: parsed.data.shippingAddress.street,
      landmark: parsed.data.shippingAddress.landmark,
      area,
      city: quote.pinMatch.city.name,
      state: quote.pinMatch.city.state,
      pincode: quote.pinMatch.zone.pincode,
      addressType: parsed.data.shippingAddress.addressType,
    },
    items: quote.verifiedItems,
    couponCode: quote.appliedCoupon,
    subtotal: quote.subtotal,
    discount: quote.discount,
    deliveryFee: quote.deliveryFee,
    total: quote.total,
    paymentMethod: 'cod',
    paymentProvider: 'cod',
    paymentStatus: 'cod_pending',
    orderStatus: 'confirmed',
    stageIndex: 1,
    cancelled: false,
  };

  db.orders[userKey] = [order, ...(db.orders[userKey] ?? [])].slice(0, 100);
  upsertPayment(db, order);
  adjustInventoryForOrder(db, order, 'deduct');
  adjustSlotBooking(db, order.pincode, order.deliverySlot, 1);
  if (quote.appliedCoupon) {
    const c = db.coupons.find((x) => x.code === quote.appliedCoupon);
    if (c) {
      c.usedCount += 1;
      c.updatedAt = new Date().toISOString();
    }
  }
  recordNotification(db, {
    userId: req.authUserId,
    orderId,
    type: 'order_placed',
    channel: 'in_app',
    title: `Order ${orderId} confirmed (COD)`,
    message: `Your bouquet for ${order.area}, ${order.city} (${order.deliverySlot}) is scheduled. Total payable on delivery: ₹${order.total}.`,
  });
  writeDb(db);
  if (order.customerEmail) {
    void sendStudioEmail({
      to: order.customerEmail,
      subject: `SUNFLORA Order Confirmed · ${orderId}`,
      text: `Namaste ${order.recipientName},\n\nThank you for ordering from SUNFLORA!\nOrder ID: ${orderId}\nPayment: Cash on Delivery (₹${order.total.toLocaleString('en-IN')})\nDelivery: ${order.deliveryDate} (${order.deliverySlot}) · ${order.area}, ${order.city}\n\nWarm regards,\nSUNFLORA Mathura`,
    });
  }
  res.status(201).json({ ok: true, order });
});

app.post('/api/payments/razorpay/create-order', optionalAuth, async (req: AuthenticatedRequest, res) => {
  const parsed = checkoutOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid checkout details.' });
    return;
  }

  const rzp = getRazorpayKeys();
  if (!rzp.configured) {
    res.status(503).json({
      ok: false,
      code: 'GATEWAY_NOT_CONFIGURED',
      error:
        'Live online gateway keys are not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to .env to enable real UPI, Card & Netbanking payments, or place your order using Cash on Delivery.',
    });
    return;
  }

  const db = readDb();
  const quote = computeVerifiedOrderTotals(
    parsed.data.items,
    parsed.data.shippingAddress.pincode,
    parsed.data.couponCode,
    db
  );
  if (!quote.ok) {
    res.status(400).json({ ok: false, error: quote.error });
    return;
  }

  const orderId = generateOrderId();
  const basicAuth = Buffer.from(`${rzp.keyId}:${rzp.keySecret}`).toString('base64');

  let rzpOrder: { id: string; amount: number; currency: string; status: string };
  try {
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${basicAuth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: quote.amountPaise,
        currency: 'INR',
        receipt: orderId,
        notes: {
          orderId,
          city: quote.pinMatch.city.name,
          pincode: quote.pinMatch.zone.pincode,
          method: parsed.data.preferredMethod,
        },
      }),
    });
    const payload = (await rzpRes.json()) as {
      id?: string;
      amount?: number;
      currency?: string;
      status?: string;
      error?: { description?: string };
    };
    if (!rzpRes.ok || !payload.id) {
      res.status(502).json({
        ok: false,
        error: payload.error?.description ?? `Razorpay rejected order creation (${rzpRes.status}).`,
      });
      return;
    }
    rzpOrder = {
      id: payload.id,
      amount: payload.amount ?? quote.amountPaise,
      currency: payload.currency ?? 'INR',
      status: payload.status ?? 'created',
    };
  } catch (err) {
    res.status(502).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to reach Razorpay API.',
    });
    return;
  }

  const userKey = req.authUserId ?? 'guest';
  const area = quote.pinMatch.zone.area.split('/')[0].trim();
  const preferredMethod: PaymentMethod = parsed.data.preferredMethod === 'cod' ? 'razorpay' : parsed.data.preferredMethod;

  const order: StoredOrder = {
    orderId,
    userId: req.authUserId,
    placedAt: new Date().toISOString(),
    city: quote.pinMatch.city.name,
    pincode: quote.pinMatch.zone.pincode,
    area,
    deliveryDate: parsed.data.deliveryDate,
    deliverySlot: parsed.data.deliverySlot,
    recipientName: parsed.data.recipientName || parsed.data.shippingAddress.fullName,
    customerPhone: parsed.data.shippingAddress.phone,
    customerEmail: parsed.data.shippingAddress.email || req.authEmail || '',
    shippingAddress: {
      fullName: parsed.data.shippingAddress.fullName,
      phone: parsed.data.shippingAddress.phone,
      email: parsed.data.shippingAddress.email || req.authEmail || '',
      flat: parsed.data.shippingAddress.flat,
      street: parsed.data.shippingAddress.street,
      landmark: parsed.data.shippingAddress.landmark,
      area,
      city: quote.pinMatch.city.name,
      state: quote.pinMatch.city.state,
      pincode: quote.pinMatch.zone.pincode,
      addressType: parsed.data.shippingAddress.addressType,
    },
    items: quote.verifiedItems,
    couponCode: quote.appliedCoupon,
    subtotal: quote.subtotal,
    discount: quote.discount,
    deliveryFee: quote.deliveryFee,
    total: quote.total,
    paymentMethod: preferredMethod,
    paymentProvider: 'razorpay',
    paymentStatus: 'pending',
    orderStatus: 'placed',
    razorpayOrderId: rzpOrder.id,
    stageIndex: 0,
    cancelled: false,
  };

  db.orders[userKey] = [order, ...(db.orders[userKey] ?? [])].slice(0, 100);
  upsertPayment(db, order);
  writeDb(db);

  res.status(201).json({
    ok: true,
    keyId: rzp.keyId,
    mode: rzp.mode,
    razorpayOrderId: rzpOrder.id,
    amount: rzpOrder.amount,
    currency: rzpOrder.currency,
    orderId,
    order,
  });
});

const verifyPaymentSchema = z.object({
  orderId: z.string().trim().min(1),
  razorpay_order_id: z.string().trim().min(1),
  razorpay_payment_id: z.string().trim().min(1),
  razorpay_signature: z.string().trim().min(1),
});

app.post('/api/payments/razorpay/verify', optionalAuth, (req: AuthenticatedRequest, res) => {
  const parsed = verifyPaymentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ ok: false, error: 'Missing payment verification fields.' });
    return;
  }

  const rzp = getRazorpayKeys();
  if (!rzp.configured) {
    res.status(503).json({ ok: false, error: 'Razorpay gateway is not configured on the server.' });
    return;
  }

  const db = readDb();
  const match = findOrderAcrossUsers(db, parsed.data.orderId);
  if (!match) {
    res.status(404).json({ ok: false, error: 'Order not found for verification.' });
    return;
  }
  if (match.order.razorpayOrderId !== parsed.data.razorpay_order_id) {
    res.status(400).json({ ok: false, error: 'Payment order ID mismatch.' });
    return;
  }

  const expected = crypto
    .createHmac('sha256', rzp.keySecret)
    .update(`${parsed.data.razorpay_order_id}|${parsed.data.razorpay_payment_id}`)
    .digest('hex');

  if (!timingSafeHexEqual(expected, parsed.data.razorpay_signature)) {
    const failedOrder: StoredOrder = {
      ...match.order,
      paymentStatus: 'failed',
      failureReason: 'Invalid cryptographic payment signature.',
    };
    db.orders[match.userKey][match.index] = failedOrder;
    upsertPayment(db, failedOrder);
    recordNotification(db, {
      userId: failedOrder.userId,
      orderId: failedOrder.orderId,
      type: 'payment_failed',
      channel: 'in_app',
      title: `Payment verification failed`,
      message: `Order ${failedOrder.orderId} could not be verified. Please retry payment or switch to Cash on Delivery.`,
    });
    writeDb(db);
    res.status(400).json({ ok: false, error: 'Payment signature verification failed.' });
    return;
  }

  const wasAlreadyPaid = match.order.paymentStatus === 'paid';
  const verifiedOrder: StoredOrder = {
    ...match.order,
    paymentStatus: 'paid',
    orderStatus: 'confirmed',
    razorpayPaymentId: parsed.data.razorpay_payment_id,
    paidAt: new Date().toISOString(),
    stageIndex: Math.max(match.order.stageIndex, 2),
  };
  db.orders[match.userKey][match.index] = verifiedOrder;
  upsertPayment(db, verifiedOrder);
  if (!wasAlreadyPaid) {
    adjustInventoryForOrder(db, verifiedOrder, 'deduct');
    adjustSlotBooking(db, verifiedOrder.pincode, verifiedOrder.deliverySlot, 1);
    if (verifiedOrder.couponCode) {
      const c = db.coupons.find((x) => x.code === verifiedOrder.couponCode);
      if (c) {
        c.usedCount += 1;
        c.updatedAt = new Date().toISOString();
      }
    }
    recordNotification(db, {
      userId: verifiedOrder.userId,
      orderId: verifiedOrder.orderId,
      type: 'payment_confirmed',
      channel: 'in_app',
      title: `Payment confirmed for ${verifiedOrder.orderId}`,
      message: `₹${verifiedOrder.total} received via ${verifiedOrder.paymentMethod.toUpperCase()}. Our florists are preparing your arrangement.`,
    });
  }
  writeDb(db);
  if (!wasAlreadyPaid && verifiedOrder.customerEmail) {
    void sendStudioEmail({
      to: verifiedOrder.customerEmail,
      subject: `SUNFLORA Payment Confirmed · ${verifiedOrder.orderId}`,
      text: `Namaste ${verifiedOrder.recipientName},\n\nWe have received ₹${verifiedOrder.total.toLocaleString('en-IN')} for order ${verifiedOrder.orderId} (${verifiedOrder.paymentMethod.toUpperCase()}).\nDelivery: ${verifiedOrder.deliveryDate} (${verifiedOrder.deliverySlot}) · ${verifiedOrder.area}, ${verifiedOrder.city}\n\nOur florists are preparing your arrangement.\nSUNFLORA Mathura`,
    });
  }

  res.json({ ok: true, verified: true, order: verifiedOrder });
});

app.post('/api/payments/razorpay/fail', optionalAuth, (req: AuthenticatedRequest, res) => {
  const orderId = String(req.body?.orderId || '').trim().toUpperCase();
  const reason = String(req.body?.reason || 'Payment was declined or cancelled.').slice(0, 240);
  if (!orderId) {
    res.status(400).json({ ok: false, error: 'orderId is required.' });
    return;
  }
  const db = readDb();
  const match = findOrderAcrossUsers(db, orderId);
  if (!match) {
    res.status(404).json({ ok: false, error: 'Order not found.' });
    return;
  }
  const updatedFail: StoredOrder = {
    ...match.order,
    paymentStatus: match.order.paymentStatus === 'paid' ? 'paid' : 'failed',
    failureReason: reason,
  };
  db.orders[match.userKey][match.index] = updatedFail;
  upsertPayment(db, updatedFail);
  if (updatedFail.paymentStatus === 'failed') {
    recordNotification(db, {
      userId: updatedFail.userId,
      orderId: updatedFail.orderId,
      type: 'payment_failed',
      channel: 'in_app',
      title: `Payment failed for ${updatedFail.orderId}`,
      message: reason,
    });
  }
  writeDb(db);
  res.json({ ok: true, order: updatedFail });
});

app.get('/api/orders/:orderId/invoice', (req, res) => {
  const targetId = String(req.params.orderId || '').trim().toUpperCase();
  const db = readDb();
  const match = findOrderAcrossUsers(db, targetId);
  if (!match) {
    res.status(404).json({ ok: false, error: `Order ${targetId} not found.` });
    return;
  }
  const o = match.order;
  res.json({
    ok: true,
    invoice: {
      invoiceNumber: `INV-${o.orderId}`,
      issuedAt: o.placedAt,
      seller: {
        name: 'SUNFLORA — Flowers, Gifts & Happiness',
        city: 'Mathura, Uttar Pradesh, India',
        email: 'care@sunflora.in',
        hours: '8 AM – 8 PM IST',
      },
      orderId: o.orderId,
      recipientName: o.recipientName,
      area: o.area,
      city: o.city,
      pincode: o.pincode,
      deliveryDate: o.deliveryDate,
      deliverySlot: o.deliverySlot,
      paymentMethod: o.paymentMethod,
      paymentStatus: o.paymentStatus,
      razorpayPaymentId: o.razorpayPaymentId ?? null,
      items: o.items,
      subtotal: o.subtotal,
      discount: o.discount,
      deliveryFee: o.deliveryFee,
      total: o.total,
      currency: 'INR',
    },
  });
});

app.patch('/api/orders/:orderId/status', requireAdminAccess, (req, res) => {
  const targetId = String(req.params.orderId || '').trim().toUpperCase();
  const stageIndex = Number(req.body?.stageIndex);
  if (!Number.isInteger(stageIndex) || stageIndex < 0 || stageIndex >= ORDER_STAGES.length) {
    res.status(400).json({ ok: false, error: 'Valid stageIndex (0-6) is required.' });
    return;
  }
  const db = readDb();
  const match = findOrderAcrossUsers(db, targetId);
  if (!match) {
    res.status(404).json({ ok: false, error: 'Order not found.' });
    return;
  }
  const updated: StoredOrder = {
    ...match.order,
    stageIndex,
    cancelled: false,
    orderStatus: stageIndexToStatus(stageIndex, false),
  };
  db.orders[match.userKey][match.index] = updated;
  recordNotification(db, {
    userId: updated.userId,
    orderId: updated.orderId,
    type: 'stage_update',
    channel: 'in_app',
    title: `Order ${updated.orderId}: ${ORDER_STAGES[stageIndex] ?? updated.orderStatus}`,
    message: `Your bouquet for ${updated.area}, ${updated.city} moved to "${ORDER_STAGES[stageIndex] ?? updated.orderStatus}".`,
  });
  writeDb(db);
  if (updated.customerEmail) {
    const stageName = ORDER_STAGES[stageIndex] ?? updated.orderStatus;
    void sendStudioEmail({
      to: updated.customerEmail,
      subject: `SUNFLORA Order Update · ${updated.orderId} — ${stageName}`,
      text: `Namaste ${updated.recipientName},\n\nYour SUNFLORA order ${updated.orderId} has moved to: ${stageName}.\nDelivery Window: ${updated.deliveryDate} (${updated.deliverySlot}) · ${updated.area}, ${updated.city}\n\nWarm regards,\nSUNFLORA Mathura`,
    });
  }
  res.json({ ok: true, order: updated });
});

// ── New sunflora_db Collection APIs ──────────────────────────────────
app.get('/api/inventory', (_req, res) => {
  const db = readDb();
  res.json({ ok: true, inventory: Object.values(db.inventory) });
});

app.get('/api/coupons', (_req, res) => {
  const db = readDb();
  res.json({ ok: true, coupons: db.coupons.filter((c) => c.active) });
});

app.get('/api/delivery-slots', (req, res) => {
  const db = readDb();
  const pincode = String(req.query.pincode || '').replace(/\D/g, '');
  const slots = pincode
    ? db.deliverySlots.filter((s) => s.pincode === pincode)
    : db.deliverySlots;
  res.json({ ok: true, slots });
});

app.get('/api/payments', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = readDb();
  const uid = req.authUserId!;
  res.json({ ok: true, payments: db.payments.filter((p) => p.userId === uid) });
});

app.get('/api/notifications', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = readDb();
  const uid = req.authUserId!;
  const items = db.notifications.filter((n) => !n.userId || n.userId === uid);
  res.json({ ok: true, notifications: items });
});

app.post('/api/notifications/:id/read', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = readDb();
  const idx = db.notifications.findIndex((n) => n.notificationId === req.params.id);
  if (idx < 0) {
    res.status(404).json({ ok: false, error: 'Notification not found.' });
    return;
  }
  db.notifications[idx] = { ...db.notifications[idx], read: true };
  writeDb(db);
  res.json({ ok: true, notification: db.notifications[idx] });
});

// ── Private Owner-Only Admin Authentication (NO Google, NO Sign Up, NO Clerk) ─
app.get('/api/admin/auth/me', handleAdminMe);
app.post('/api/admin/auth/login', handleAdminLogin);
app.post('/api/admin/auth/logout', handleAdminLogout);
registerAdminRoutes(app);

// ── Server-Backed Studio Admin Console APIs ──────────────────────────
app.get('/api/admin/overview', requireAdminAccess, (_req, res) => {
  const db = readDb();
  const products = getEffectiveProducts(db);
  const cities = getEffectiveCities(db);
  const allOrders = Object.values(db.orders)
    .flat()
    .sort((a, b) => new Date(b.placedAt).getTime() - new Date(a.placedAt).getTime());
  const revenue = allOrders
    .filter((o) => !o.cancelled)
    .reduce((s, o) => s + o.total, 0);

  res.json({
    ok: true,
    stats: {
      productsCount: products.length,
      ordersCount: allOrders.length,
      activeOrdersCount: allOrders.filter((o) => !o.cancelled && o.stageIndex < 6).length,
      codOrdersCount: allOrders.filter((o) => o.paymentMethod === 'cod').length,
      paidOnlineCount: allOrders.filter((o) => o.paymentStatus === 'paid').length,
      totalOrderValue: revenue,
      newsletterCount: db.newsletter.length,
      contactsCount: db.contacts.length,
      reviewsCount: db.reviews.length,
    },
    products,
    cities,
    orders: allOrders.slice(0, 100),
    contacts: db.contacts.slice(0, 50),
    payments: db.payments.slice(0, 100),
    coupons: db.coupons,
    deliverySlots: db.deliverySlots,
    inventory: Object.values(db.inventory),
    users: Object.values(db.profiles),
    notifications: db.notifications.slice(0, 50),
    storage: getStorageStatus(),
  });
});

app.get('/api/admin/users', requireAdminAccess, (_req, res) => {
  const db = readDb();
  res.json({ ok: true, users: Object.values(db.profiles) });
});

app.get('/api/admin/payments', requireAdminAccess, (_req, res) => {
  const db = readDb();
  res.json({ ok: true, payments: db.payments });
});

app.patch('/api/admin/inventory/:productId', requireAdminAccess, (req, res) => {
  const parsed = z.object({
    stockQty: z.number().int().min(0).max(10000).optional(),
    reason: z.string().trim().max(80).optional().default('admin_restock'),
    freshnessStatus: z.enum(['fresh', 'monitor', 'expiring']).optional(),
    expiryDate: z.string().trim().max(40).nullable().optional(),
    wastageDelta: z.number().int().min(0).max(1000).optional(),
  }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid stock update.' });
    return;
  }
  const db = readDb();
  const inv = db.inventory[req.params.productId];
  if (!inv) {
    res.status(404).json({ ok: false, error: 'Inventory record not found.' });
    return;
  }
  const now = new Date().toISOString();
  if (parsed.data.wastageDelta && parsed.data.wastageDelta > 0) {
    const deducted = Math.min(inv.stockQty, parsed.data.wastageDelta);
    inv.stockQty = Math.max(0, inv.stockQty - deducted);
    inv.wastageCount = (inv.wastageCount ?? 0) + deducted;
    inv.history = [{ delta: -deducted, reason: `wastage: ${parsed.data.reason}`, at: now }, ...(inv.history ?? [])].slice(0, 50);
  } else if (parsed.data.stockQty !== undefined) {
    const delta = parsed.data.stockQty - inv.stockQty;
    inv.stockQty = parsed.data.stockQty;
    if (delta > 0) inv.lastRestockedAt = now;
    inv.history = [{ delta, reason: parsed.data.reason, at: now }, ...(inv.history ?? [])].slice(0, 50);
  }
  if (parsed.data.freshnessStatus) inv.freshnessStatus = parsed.data.freshnessStatus;
  if (parsed.data.expiryDate !== undefined) inv.expiryDate = parsed.data.expiryDate;
  inv.inStock = inv.stockQty > 0;
  inv.updatedAt = now;
  const prod = db.products.find((p) => p.id === req.params.productId);
  if (prod) {
    prod.available = inv.stockQty > 0;
    db.catalogOverrides[prod.id] = { ...(db.catalogOverrides[prod.id] ?? {}), available: inv.stockQty > 0 };
  }
  writeDb(db);
  res.json({ ok: true, item: inv });
});

const couponUpsertSchema = z.object({
  code: z.string().trim().min(3).max(24).transform((s) => s.toUpperCase()),
  type: z.enum(['percent', 'flat']),
  value: z.number().min(1).max(10000),
  minOrder: z.number().min(0).max(100000).optional().default(0),
  maxDiscount: z.number().min(0).max(50000).optional().default(500),
  active: z.boolean().optional().default(true),
  description: z.string().trim().max(160).optional().default('Studio promo code'),
});

app.post('/api/admin/coupons', requireAdminAccess, (req, res) => {
  const parsed = couponUpsertSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid coupon.' });
    return;
  }
  const db = readDb();
  const now = new Date().toISOString();
  const idx = db.coupons.findIndex((c) => c.code === parsed.data.code);
  if (idx >= 0) {
    db.coupons[idx] = { ...db.coupons[idx], ...parsed.data, updatedAt: now };
  } else {
    db.coupons.push({ ...parsed.data, usedCount: 0, createdAt: now, updatedAt: now });
  }
  writeDb(db);
  res.json({ ok: true, coupons: db.coupons });
});

// Product PATCH handled by registerAdminRoutes(app) with PriceHistory + full CRUD support.

app.patch('/api/admin/zones/:pincode', requireAdminAccess, (req, res) => {
  const pin = String(req.params.pincode || '').replace(/\D/g, '');
  const baseCity = CITY_REGISTRY[0];
  const baseZone = baseCity.deliveryZones.find((z) => z.pincode === pin);
  if (!baseZone) {
    res.status(404).json({ ok: false, error: 'Zone not found.' });
    return;
  }
  const db = readDb();
  const prev = db.zoneOverrides[pin] ?? {};
  const nextSameDay =
    typeof req.body?.sameDay === 'boolean'
      ? req.body.sameDay
      : prev.sameDay ?? baseZone.sameDay;
  const nextFee =
    typeof req.body?.deliveryFee === 'number' && Number.isFinite(req.body.deliveryFee) && req.body.deliveryFee >= 0 && req.body.deliveryFee <= 5000
      ? Math.round(req.body.deliveryFee)
      : prev.deliveryFee;
  const nextCutoff =
    typeof req.body?.cutoff === 'string' && req.body.cutoff.trim().length > 0
      ? req.body.cutoff.trim().slice(0, 40)
      : prev.cutoff;

  db.zoneOverrides[pin] = {
    ...prev,
    sameDay: nextSameDay,
    ...(nextFee !== undefined ? { deliveryFee: nextFee } : {}),
    ...(nextCutoff !== undefined ? { cutoff: nextCutoff } : {}),
  };
  writeDb(db);
  res.json({
    ok: true,
    pincode: pin,
    zone: {
      pincode: pin,
      areaLabel: baseZone.area,
      sameDay: nextSameDay,
      deliveryFee: nextFee ?? baseZone.deliveryFee,
      cutoff: nextCutoff ?? baseZone.cutoff,
      freeAbove: db.storeSettings.freeDeliveryAbove,
    },
    cities: getEffectiveCities(db),
  });
});

// ── Clerk Webhook Sync (Svix HMAC-SHA256 verified when CLERK_WEBHOOK_SECRET is configured) ──
app.post('/api/webhooks/clerk', (req: RawBodyRequest, res) => {
  const secret = (process.env.CLERK_WEBHOOK_SECRET || '').trim();
  if (!secret) {
    res.status(503).json({
      ok: false,
      error: 'CLERK_WEBHOOK_SECRET is not configured. Set it in .env to enable automated Svix webhook sync.',
    });
    return;
  }
  const rawBody = req.rawBody ?? '';
  const valid = verifySvixWebhook(
    rawBody,
    {
      id: req.header('svix-id'),
      timestamp: req.header('svix-timestamp'),
      signature: req.header('svix-signature'),
    },
    secret
  );
  if (!valid) {
    res.status(401).json({ ok: false, error: 'Invalid Clerk webhook signature.' });
    return;
  }

  const event = req.body as {
    type?: string;
    data?: {
      id?: string;
      first_name?: string;
      last_name?: string;
      email_addresses?: Array<{ email_address?: string; id?: string }>;
      primary_email_address_id?: string;
      phone_numbers?: Array<{ phone_number?: string }>;
      image_url?: string;
    };
  };
  const db = readDb();
  const userId = event.data?.id;
  if (!userId) {
    res.json({ ok: true, ignored: true });
    return;
  }

  if (event.type === 'user.deleted') {
    delete db.profiles[userId];
    writeDb(db);
    res.json({ ok: true, handled: 'user.deleted' });
    return;
  }

  if (event.type === 'user.created' || event.type === 'user.updated') {
    const primaryEmail =
      event.data?.email_addresses?.find((e) => e.id === event.data?.primary_email_address_id)?.email_address ||
      event.data?.email_addresses?.[0]?.email_address ||
      '';
    const fullName = [event.data?.first_name, event.data?.last_name].filter(Boolean).join(' ').trim();
    const phone = event.data?.phone_numbers?.[0]?.phone_number || '';
    const existing = db.profiles[userId];
    db.profiles[userId] = {
      userId,
      clerkId: userId,
      role: existing?.role ?? 'customer',
      fullName: fullName || existing?.fullName || 'Customer',
      email: primaryEmail || existing?.email || '',
      phone: phone || existing?.phone || '',
      city: existing?.city || 'mathura',
      prefs: existing?.prefs ?? {
        orderUpdates: true,
        seasonalOffers: true,
        giftReminders: true,
      },
      updatedAt: new Date().toISOString(),
    };
    if (event.type === 'user.created') {
      recordNotification(db, {
        type: 'announcement',
        channel: 'in_app',
        title: 'New customer registered',
        message: `${db.profiles[userId].fullName} (${db.profiles[userId].email || 'Clerk user'}) joined SUNFLORA.`,
      });
    }
    writeDb(db);
    res.json({ ok: true, handled: event.type });
    return;
  }

  res.json({ ok: true, ignored: true, type: event.type });
});

app.patch('/api/admin/announcement', requireAdminAccess, (req, res) => {
  const text = String(req.body?.text || '').trim().slice(0, 200);
  if (!text) {
    res.status(400).json({ ok: false, error: 'Announcement text cannot be empty.' });
    return;
  }
  const db = readDb();
  db.announcementOverride = text;
  recordNotification(db, {
    type: 'announcement',
    channel: 'in_app',
    title: 'Studio Announcement',
    message: text,
  });
  writeDb(db);
  res.json({ ok: true, text, cities: getEffectiveCities(db) });
});

app.post('/api/admin/reset', requireAdminAccess, (_req, res) => {
  const db = readDb();
  db.catalogOverrides = {};
  db.zoneOverrides = {};
  db.announcementOverride = null;
  writeDb(db);
  res.json({
    ok: true,
    products: getEffectiveProducts(db),
    cities: getEffectiveCities(db),
  });
});

app.post('/api/payments/razorpay/webhook', (req: RawBodyRequest, res) => {
  const rzp = getRazorpayKeys();
  const sig = String(req.headers['x-razorpay-signature'] || '');
  if (!rzp.webhookSecret || !req.rawBody || !sig) {
    res.status(400).json({ ok: false, error: 'Webhook verification unavailable.' });
    return;
  }
  const expected = crypto
    .createHmac('sha256', rzp.webhookSecret)
    .update(req.rawBody)
    .digest('hex');
  if (!timingSafeHexEqual(expected, sig)) {
    res.status(401).json({ ok: false, error: 'Invalid webhook signature.' });
    return;
  }

  const event = req.body as {
    event?: string;
    payload?: {
      payment?: {
        entity?: {
          id?: string;
          order_id?: string;
          error_description?: string;
        };
      };
    };
  };

  const rzpOrderId = event.payload?.payment?.entity?.order_id;
  const rzpPaymentId = event.payload?.payment?.entity?.id;
  if (rzpOrderId) {
    const db = readDb();
    let changed = false;
    for (const [userKey, list] of Object.entries(db.orders)) {
      const idx = list.findIndex((o) => o.razorpayOrderId === rzpOrderId);
      if (idx < 0) continue;
      if (event.event === 'payment.captured' || event.event === 'order.paid') {
        const wasPaid = list[idx].paymentStatus === 'paid';
        const paidOrder: StoredOrder = {
          ...list[idx],
          paymentStatus: 'paid',
          orderStatus: 'confirmed',
          razorpayPaymentId: rzpPaymentId || list[idx].razorpayPaymentId,
          paidAt: list[idx].paidAt || new Date().toISOString(),
          stageIndex: Math.max(list[idx].stageIndex, 2),
        };
        db.orders[userKey][idx] = paidOrder;
        upsertPayment(db, paidOrder, { webhookVerified: true });
        if (!wasPaid) {
          adjustInventoryForOrder(db, paidOrder, 'deduct');
          adjustSlotBooking(db, paidOrder.pincode, paidOrder.deliverySlot, 1);
          if (paidOrder.couponCode) {
            const c = db.coupons.find((x) => x.code === paidOrder.couponCode);
            if (c) {
              c.usedCount += 1;
              c.updatedAt = new Date().toISOString();
            }
          }
          recordNotification(db, {
            userId: paidOrder.userId,
            orderId: paidOrder.orderId,
            type: 'payment_confirmed',
            channel: 'in_app',
            title: `Webhook verified payment for ${paidOrder.orderId}`,
            message: `₹${paidOrder.total} captured via Razorpay webhook.`,
          });
        }
        changed = true;
      } else if (event.event === 'payment.failed') {
        const failedOrder: StoredOrder = {
          ...list[idx],
          paymentStatus: 'failed',
          failureReason: event.payload?.payment?.entity?.error_description || 'Payment failed.',
        };
        db.orders[userKey][idx] = failedOrder;
        upsertPayment(db, failedOrder, { webhookVerified: true });
        recordNotification(db, {
          userId: failedOrder.userId,
          orderId: failedOrder.orderId,
          type: 'payment_failed',
          channel: 'in_app',
          title: `Payment failed for ${failedOrder.orderId}`,
          message: failedOrder.failureReason || 'Payment failed.',
        });
        changed = true;
      } else if (event.event === 'refund.processed') {
        const refundedOrder: StoredOrder = {
          ...list[idx],
          paymentStatus: 'refunded',
        };
        db.orders[userKey][idx] = refundedOrder;
        upsertPayment(db, refundedOrder, { webhookVerified: true });
        recordNotification(db, {
          userId: refundedOrder.userId,
          orderId: refundedOrder.orderId,
          type: 'stage_update',
          channel: 'in_app',
          title: `Refund processed for ${refundedOrder.orderId}`,
          message: `₹${refundedOrder.total} refund has been processed by Razorpay.`,
        });
        changed = true;
      }
    }
    if (changed) writeDb(db);
  }

  res.json({ ok: true });
});

app.get('/api/orders/track/:orderId', (req, res) => {
  const targetId = String(req.params.orderId || '').trim().toUpperCase();
  if (!targetId) {
    res.status(400).json({ ok: false, error: 'Order ID is required.' });
    return;
  }
  const db = readDb();
  const match = findOrderAcrossUsers(db, targetId);
  if (!match) {
    res.status(404).json({ ok: false, error: `Order ${targetId} not found.` });
    return;
  }
  const o = match.order;
  // Return safe customer tracking view without exposing full street/private details publicly
  res.json({
    ok: true,
    order: {
      orderId: o.orderId,
      placedAt: o.placedAt,
      city: o.city,
      pincode: o.pincode,
      area: o.area,
      deliveryDate: o.deliveryDate,
      deliverySlot: o.deliverySlot,
      recipientName: o.recipientName,
      items: o.items,
      subtotal: o.subtotal,
      discount: o.discount,
      deliveryFee: o.deliveryFee,
      total: o.total,
      paymentMethod: o.paymentMethod,
      paymentProvider: o.paymentProvider,
      paymentStatus: o.paymentStatus,
      orderStatus: o.orderStatus,
      razorpayPaymentId: o.razorpayPaymentId,
      paidAt: o.paidAt,
      stageIndex: o.stageIndex,
      cancelled: o.cancelled,
    },
  });
});

// Orders (Authenticated History)
app.get('/api/orders', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = readDb();
  res.json({ ok: true, orders: db.orders[req.authUserId!] ?? [] });
});

app.post('/api/orders/:orderId/cancel', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.authUserId!;
  const db = readDb();
  const list = db.orders[userId] ?? [];
  const idx = list.findIndex((o) => o.orderId === req.params.orderId);
  if (idx < 0) {
    res.status(404).json({ ok: false, error: 'Order not found.' });
    return;
  }
  const prev = list[idx];
  const cancelledOrder: StoredOrder = {
    ...prev,
    cancelled: true,
    orderStatus: 'cancelled',
    paymentStatus: prev.paymentStatus === 'paid' ? 'refunded' : prev.paymentStatus === 'pending' ? 'failed' : prev.paymentStatus,
  };
  list[idx] = cancelledOrder;
  db.orders[userId] = list;
  upsertPayment(db, cancelledOrder);
  if (!prev.cancelled && prev.stageIndex >= 1) {
    adjustInventoryForOrder(db, cancelledOrder, 'restore');
    adjustSlotBooking(db, cancelledOrder.pincode, cancelledOrder.deliverySlot, -1);
  }
  recordNotification(db, {
    userId,
    orderId: cancelledOrder.orderId,
    type: 'order_cancelled',
    channel: 'in_app',
    title: `Order ${cancelledOrder.orderId} cancelled`,
    message:
      cancelledOrder.paymentStatus === 'refunded'
        ? `Your order was cancelled and a refund of ₹${cancelledOrder.total} has been triggered.`
        : `Your order was cancelled and reserved stock has been restored.`,
  });
  writeDb(db);
  if (cancelledOrder.customerEmail) {
    void sendStudioEmail({
      to: cancelledOrder.customerEmail,
      subject: `SUNFLORA Order Cancelled · ${cancelledOrder.orderId}`,
      text: `Namaste ${cancelledOrder.recipientName},\n\nYour order ${cancelledOrder.orderId} has been cancelled.${cancelledOrder.paymentStatus === 'refunded' ? ` A refund of ₹${cancelledOrder.total.toLocaleString('en-IN')} has been initiated.` : ''}\n\nNeed help? Contact ${db.storeSettings.supportEmail}.\nSUNFLORA Mathura`,
    });
  }
  res.json({ ok: true, order: list[idx], orders: list });
});

// Pocket Florist Diary Notes
const diarySchema = z.object({
  bouquetTitle: z.string().trim().max(60).optional().default('Personal Note'),
  recipientName: z.string().trim().max(50).optional().default(''),
  senderName: z.string().trim().max(50).optional().default(''),
  occasionTag: z.string().trim().max(30).optional().default('Just Because'),
  message: z.string().trim().min(1, 'Write a note before saving.').max(400),
});

app.get('/api/diary', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = readDb();
  res.json({ ok: true, diary: db.diary[req.authUserId!] ?? [] });
});

app.post('/api/diary', requireAuth, (req: AuthenticatedRequest, res) => {
  const parsed = diarySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid note.' });
    return;
  }
  const userId = req.authUserId!;
  const db = readDb();
  const created = {
    ...parsed.data,
    id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
  };
  db.diary[userId] = [created, ...(db.diary[userId] ?? [])].slice(0, 50);
  writeDb(db);
  res.status(201).json({ ok: true, note: created, diary: db.diary[userId] });
});

app.delete('/api/diary/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.authUserId!;
  const db = readDb();
  db.diary[userId] = (db.diary[userId] ?? []).filter((n) => n.id !== req.params.id);
  writeDb(db);
  res.json({ ok: true, diary: db.diary[userId] });
});

// 404 fallback for unknown /api routes
app.use('/api', (_req, res) => {
  res.status(404).json({ ok: false, error: 'API endpoint not found.' });
});

// Single-server production static serving for built Vite frontend (dist/)
const __serverDir = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__serverDir, '..', 'dist');
if (process.env.NODE_ENV === 'production' && fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      next();
      return;
    }
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

async function startServer() {
  const storage = await initDb();
  const server = app.listen(PORT, '0.0.0.0', () => {
    const rzp = getRazorpayKeys();
    console.log(
      `[sunflora-api] Running on http://localhost:${PORT} (clerk=${isClerkConfigured()}, secret=${isClerkBackendSecretConfigured()}, razorpay=${rzp.mode}, db=${storage.mode}:${storage.dbName})`
    );
  });

  const shutdown = (signal: string) => {
    console.log(`[sunflora-api] ${signal} received, flushing database and closing...`);
    server.close(() => {
      void closeDb().finally(() => process.exit(0));
    });
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

void startServer();
