import 'dotenv/config';
import express from 'express';
import { z } from 'zod';
import { CITY_REGISTRY, getCityById, lookupPinAcrossCities } from '../src/data/cities.js';
import { STORE_PRODUCTS } from '../src/data/storeData.js';
import {
  isClerkBackendSecretConfigured,
  isClerkConfigured,
  optionalAuth,
  requireAuth,
  type AuthenticatedRequest,
} from './auth.js';
import { readDb, writeDb, type StoredOrder } from './db.js';

const app = express();
const PORT = Number(process.env.API_PORT || process.env.PORT || 5000);

app.use(express.json({ limit: '1mb' }));

// CORS for local development / separate frontend origin
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  if (req.method === 'OPTIONS') {
    res.sendStatus(204);
    return;
  }
  next();
});

// ── Health & Public Config ───────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'sunflora-api',
    version: '1.0.0',
    city: 'Mathura',
    productsCount: STORE_PRODUCTS.length,
    clerkConfigured: isClerkConfigured(),
    clerkBackendReady: isClerkBackendSecretConfigured(),
    geminiConfigured: Boolean(
      process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
    ),
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/config', (_req, res) => {
  const city = getCityById('mathura', CITY_REGISTRY);
  res.json({
    ok: true,
    appName: 'SUNFLORA — Flowers, Gifts & Happiness',
    defaultCity: {
      id: city.id,
      name: city.name,
      state: city.state,
      defaultPincode: city.defaultPincode,
      supportEmail: city.supportEmail,
      supportHours: city.supportHours,
    },
    freeDeliveryAbove: 999,
    clerkConfigured: isClerkConfigured(),
    apiVersion: '1.0.0',
  });
});

// ── Public Catalog & Delivery Zones ──────────────────────────────────
app.get('/api/products', (req, res) => {
  const section = String(req.query.section || 'all').trim().toLowerCase();
  const q = String(req.query.q || '').trim().toLowerCase();
  const stemType = String(req.query.stemType || 'all').trim().toLowerCase();
  const occasion = String(req.query.occasion || '').trim().toLowerCase();
  const sameDay = String(req.query.sameDay || '').toLowerCase() === 'true';

  const items = STORE_PRODUCTS.filter((p) => {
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
  const found = STORE_PRODUCTS.find((p) => p.id === req.params.id);
  if (!found) {
    res.status(404).json({ ok: false, error: 'Arrangement not found.' });
    return;
  }
  res.json({ ok: true, product: found });
});

app.get('/api/cities', (_req, res) => {
  res.json({
    ok: true,
    cities: CITY_REGISTRY,
  });
});

app.get('/api/pincode/:pin', (req, res) => {
  const pin = String(req.params.pin || '').replace(/\D/g, '');
  if (pin.length !== 6) {
    res.status(400).json({ ok: false, error: 'Enter a valid 6-digit Indian PIN code.' });
    return;
  }
  const match = lookupPinAcrossCities(pin, CITY_REGISTRY);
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
  if (!db.newsletter.some((n) => n.email === email)) {
    db.newsletter.push({ email, subscribedAt: new Date().toISOString() });
    writeDb(db);
  }
  res.json({
    ok: true,
    message: 'Welcome to Studio Dispatches — you are subscribed!',
    alreadySubscribed: false,
  });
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

// Orders
app.get('/api/orders', requireAuth, (req: AuthenticatedRequest, res) => {
  const db = readDb();
  res.json({ ok: true, orders: db.orders[req.authUserId!] ?? [] });
});

app.post('/api/orders', requireAuth, (req: AuthenticatedRequest, res) => {
  const order = req.body as StoredOrder | undefined;
  if (!order || !order.orderId || !Array.isArray(order.items)) {
    res.status(400).json({ ok: false, error: 'Valid order payload required.' });
    return;
  }
  const userId = req.authUserId!;
  const db = readDb();
  const list = db.orders[userId] ?? [];
  const cleanOrder: StoredOrder = {
    ...order,
    placedAt: order.placedAt || new Date().toISOString(),
    stageIndex: typeof order.stageIndex === 'number' ? order.stageIndex : 1,
    cancelled: Boolean(order.cancelled),
  };
  db.orders[userId] = [cleanOrder, ...list.filter((o) => o.orderId !== cleanOrder.orderId)].slice(
    0,
    50
  );
  writeDb(db);
  res.status(201).json({ ok: true, order: cleanOrder, orders: db.orders[userId] });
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
  list[idx] = { ...list[idx], cancelled: true };
  db.orders[userId] = list;
  writeDb(db);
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

app.listen(PORT, '0.0.0.0', () => {
  console.log(
    `[sunflora-api] Running on http://localhost:${PORT} (clerk=${isClerkConfigured()}, secret=${isClerkBackendSecretConfigured()})`
  );
});
