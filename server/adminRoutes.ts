import crypto from 'node:crypto';
import type { Express, Request, Response } from 'express';
import { z } from 'zod';
import { CITY_REGISTRY } from '../src/data/cities.js';
import { requirePrivateAdmin, type AdminRequest } from './adminAuth.js';
import {
  getIntegrationsStatus,
  parseCsv,
  sendStudioEmail,
  toCsvCell,
  uploadImageAsset,
} from './integrations.js';
import {
  readDb,
  writeDb,
  type StoredActivityLog,
  type StoredBanner,
  type StoredCategory,
  type StoredCustomOrder,
  type StoredDeliveryRecord,
  type StoredNotification,
  type StoredOrder,
  type StoredPriceHistory,
  type StoredProductDoc,
  type StoredRefund,
  type SunfloraDatabase,
} from './db.js';
import { buildPaymentFromOrder } from './seedData.js';

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

export function logActivity(
  db: SunfloraDatabase,
  req: AdminRequest,
  action: string,
  module: string,
  recordId: string,
  summary: string
): void {
  const entry: StoredActivityLog = {
    id: makeId('ACT'),
    adminEmail: req.adminSession?.email || 'owner',
    action,
    module,
    recordId,
    summary,
    timestamp: new Date().toISOString(),
  };
  db.activityLogs = [entry, ...(db.activityLogs ?? [])].slice(0, 300);
}

function pushNotification(
  db: SunfloraDatabase,
  input: Omit<StoredNotification, 'notificationId' | 'read' | 'createdAt'>
): void {
  db.notifications = [
    {
      ...input,
      notificationId: makeId('NTF'),
      read: false,
      createdAt: new Date().toISOString(),
    },
    ...(db.notifications ?? []),
  ].slice(0, 500);
}

function findOrderEntry(db: SunfloraDatabase, orderId: string) {
  const target = orderId.trim().toUpperCase();
  for (const [ownerKey, list] of Object.entries(db.orders)) {
    const index = list.findIndex((o) => o.orderId === target);
    if (index >= 0) return { ownerKey, index, order: list[index] };
  }
  return null;
}

const variantSchema = z.object({
  id: z.string().trim().min(1).max(60),
  label: z.string().trim().min(1).max(80),
  price: z.number().min(1).max(500000),
  mrp: z.number().min(0).max(500000).nullable().optional(),
  stock: z.number().int().min(0).max(100000).optional(),
});

const createProductSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().max(120).optional(),
  flowerName: z.string().trim().max(120).optional(),
  category: z.string().trim().min(1).max(80).default('Custom Flowers'),
  menuSection: z.string().trim().min(1).max(80).default('signature-bouquets'),
  price: z.number().min(1).max(500000),
  mrp: z.number().min(0).max(500000).nullable().optional().default(null),
  image: z.string().trim().min(1).max(500).default('/src/assets/images/velvet_rose_korean_1798126023498.jpg'),
  galleryImages: z.array(z.string().trim().min(1).max(500)).optional(),
  description: z.string().trim().max(2000).default('Hand-tied morning-cut arrangement crafted in Mathura.'),
  shortDescription: z.string().trim().max(240).optional(),
  stemType: z.string().trim().max(40).optional().default('bouquet'),
  flowerType: z.string().trim().max(80).optional(),
  flowerColor: z.string().trim().max(60).optional(),
  stemCount: z.string().trim().max(60).optional(),
  bouquetSize: z.string().trim().max(60).optional(),
  variants: z.array(variantSchema).optional().default([]),
  freshnessInfo: z.string().trim().max(240).optional(),
  stockQty: z.number().int().min(0).max(100000).optional().default(20),
  lowStockThreshold: z.number().int().min(0).max(1000).optional().default(5),
  status: z.enum(['published', 'draft', 'archived']).optional().default('published'),
  isFeatured: z.boolean().optional().default(false),
  isBestseller: z.boolean().optional().default(false),
  isNewArrival: z.boolean().optional().default(true),
  isSeasonal: z.boolean().optional().default(false),
  available: z.boolean().optional().default(true),
  sameDayEligible: z.boolean().optional().default(true),
  occasions: z.array(z.string().trim()).optional().default(['Birthday', 'Just Because']),
  tags: z.array(z.string().trim()).optional().default([]),
  seoTitle: z.string().trim().max(160).optional(),
  seoDescription: z.string().trim().max(320).optional(),
  sourceLabel: z.string().trim().max(100).optional().default('Sunflora Studio Mathura'),
});

const patchProductSchema = createProductSchema.partial().extend({
  priceReason: z.string().trim().max(160).optional(),
});

const categorySchema = z.object({
  title: z.string().trim().min(2).max(80),
  slug: z.string().trim().max(80).optional(),
  subtitle: z.string().trim().max(200).optional().default('Freshly curated blooms'),
  eyebrow: z.string().trim().max(80).optional().default('Collection'),
  image: z.string().trim().max(500).optional().default('/src/assets/images/natural_bouquet_roses_1798103517664.jpg'),
  seoTitle: z.string().trim().max(160).optional(),
  seoDescription: z.string().trim().max(320).optional(),
  order: z.number().int().min(0).max(500).optional(),
  active: z.boolean().optional().default(true),
});

const bannerSchema = z.object({
  id: z.string().trim().optional(),
  title: z.string().trim().min(2).max(120),
  subtitle: z.string().trim().max(260).optional().default(''),
  image: z.string().trim().max(500).optional().default('/src/assets/images/velvet_rose_korean_1798126023498.jpg'),
  ctaText: z.string().trim().max(60).optional().default('Explore Collection'),
  ctaTarget: z.string().trim().max(80).optional().default('all'),
  active: z.boolean().optional().default(true),
  order: z.number().int().min(0).max(100).optional().default(1),
});

const homepagePatchSchema = z.object({
  announcementBar: z.string().trim().min(2).max(220).optional(),
  heroBadge: z.string().trim().max(120).optional(),
  heroHeading: z.string().trim().min(2).max(160).optional(),
  heroSubtitle: z.string().trim().max(420).optional(),
  heroCtaText: z.string().trim().max(60).optional(),
  heroCtaTarget: z.string().trim().max(80).optional(),
  heroImage: z.string().trim().max(500).optional(),
  featuredProductIds: z.array(z.string().trim()).optional(),
  sections: z
    .array(
      z.object({
        id: z.string(),
        key: z.string(),
        title: z.string(),
        visible: z.boolean(),
        order: z.number().int(),
      })
    )
    .optional(),
});

const customOrderCreateSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(8).max(20),
  email: z.string().trim().email().or(z.literal('')).optional().default(''),
  eventType: z.string().trim().min(2).max(60).default('Custom Bouquet'),
  eventDate: z.string().trim().max(40).optional().default('Flexible'),
  budget: z.number().min(0).max(5000000).optional().default(2500),
  palette: z.string().trim().max(120).optional().default('Blush & Ivory'),
  notes: z.string().trim().min(4).max(1000),
});

export function registerAdminRoutes(app: Express): void {
  // ── Public Synced Endpoints (Website reads live MongoDB state) ─────
  app.get('/api/homepage', (_req: Request, res: Response) => {
    const db = readDb();
    res.json({
      ok: true,
      homepage: db.homepage,
      banners: db.banners.filter((b) => b.active).sort((a, b) => a.order - b.order),
      storeSettings: db.storeSettings,
    });
  });

  app.post('/api/coupons/validate', (req: Request, res: Response) => {
    const code = String(req.body?.code || '').trim().toUpperCase();
    const subtotal = Math.max(0, Number(req.body?.subtotal) || 0);
    if (!code) {
      res.status(400).json({ ok: false, error: 'Enter a promo code.' });
      return;
    }
    const db = readDb();
    const c = db.coupons.find((x) => x.code.toUpperCase() === code);
    if (!c || !c.active) {
      res.status(404).json({ ok: false, error: `Promo code "${code}" is invalid or inactive.` });
      return;
    }
    if (c.startDate && new Date(c.startDate).getTime() > Date.now()) {
      res.status(400).json({ ok: false, error: `${c.code} has not started yet.` });
      return;
    }
    if (c.expiresAt && new Date(c.expiresAt).getTime() < Date.now()) {
      res.status(400).json({ ok: false, error: `${c.code} has expired.` });
      return;
    }
    if (c.usageLimit && c.usageLimit > 0 && c.usedCount >= c.usageLimit) {
      res.status(400).json({ ok: false, error: `${c.code} usage limit reached.` });
      return;
    }
    if (subtotal < c.minOrder) {
      res.status(400).json({ ok: false, error: `${c.code} requires a minimum bag total of ₹${c.minOrder}.` });
      return;
    }
    const rawDiscount = c.type === 'percent' ? Math.round((subtotal * c.value) / 100) : c.value;
    const discount = Math.min(rawDiscount, c.maxDiscount > 0 ? c.maxDiscount : rawDiscount);
    res.json({ ok: true, valid: true, coupon: c, discount });
  });

  app.post('/api/custom-orders', (req: Request, res: Response) => {
    const parsed = customOrderCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid enquiry details.' });
      return;
    }
    const db = readDb();
    const now = new Date().toISOString();
    const record: StoredCustomOrder = {
      id: makeId('CST'),
      ...parsed.data,
      quoteAmount: null,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    };
    db.customOrders = [record, ...db.customOrders].slice(0, 200);
    pushNotification(db, {
      type: 'announcement',
      channel: 'in_app',
      title: `New ${record.eventType} enquiry`,
      message: `${record.name} requested a bouquet/event quote (Budget ₹${record.budget.toLocaleString('en-IN')}).`,
    });
    writeDb(db);
    res.status(201).json({ ok: true, enquiry: record });
  });

  // ── Admin Dashboard Real Analytics (Recharts Ready) ────────────────
  app.get('/api/admin/dashboard', requirePrivateAdmin, (req: AdminRequest, res: Response) => {
    const days = Math.min(90, Math.max(7, Number(req.query.days) || 14));
    const db = readDb();
    const allOrders = Object.values(db.orders)
      .flat()
      .sort((a, b) => new Date(b.placedAt).getTime() - new Date(a.placedAt).getTime());

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

    const validOrders = allOrders.filter((o) => !o.cancelled);
    const totalRevenue = validOrders.reduce((s, o) => s + o.total, 0);
    const todayRevenue = validOrders
      .filter((o) => new Date(o.placedAt).getTime() >= startOfToday)
      .reduce((s, o) => s + o.total, 0);
    const monthlyRevenue = validOrders
      .filter((o) => new Date(o.placedAt).getTime() >= startOfMonth)
      .reduce((s, o) => s + o.total, 0);

    // Build real date-bucketed chart series
    const buckets: Array<{ date: string; label: string; revenue: number; orders: number }> = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
      buckets.push({ date: key, label, revenue: 0, orders: 0 });
    }
    const bucketMap = new Map(buckets.map((b) => [b.date, b]));
    for (const o of allOrders) {
      const d = new Date(o.placedAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const b = bucketMap.get(key);
      if (b) {
        b.orders += 1;
        if (!o.cancelled) b.revenue += o.total;
      }
    }

    // Bestselling flowers from real orders
    const productStats = new Map<string, { productId: string; name: string; image: string; qty: number; revenue: number }>();
    for (const o of validOrders) {
      for (const item of o.items) {
        const curr = productStats.get(item.productId) ?? {
          productId: item.productId,
          name: item.name,
          image: item.image,
          qty: 0,
          revenue: 0,
        };
        curr.qty += item.quantity;
        curr.revenue += item.unitPrice * item.quantity;
        productStats.set(item.productId, curr);
      }
    }
    const topProducts = [...productStats.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 6);

    const invList = Object.values(db.inventory);
    const lowStockList = invList
      .filter((i) => i.stockQty > 0 && i.stockQty <= i.lowStockThreshold)
      .sort((a, b) => a.stockQty - b.stockQty);
    const outOfStockCount = invList.filter((i) => i.stockQty <= 0).length;

    const users = Object.values(db.profiles);
    const newCustomers = users.filter((u) => new Date(u.updatedAt).getTime() >= startOfMonth).length;

    const codTotal = validOrders.filter((o) => o.paymentMethod === 'cod').reduce((s, o) => s + o.total, 0);
    const onlineTotal = validOrders.filter((o) => o.paymentStatus === 'paid').reduce((s, o) => s + o.total, 0);

    res.json({
      ok: true,
      kpis: {
        totalRevenue,
        todayRevenue,
        monthlyRevenue,
        totalOrders: allOrders.length,
        pendingOrders: allOrders.filter((o) => !o.cancelled && o.stageIndex < 6).length,
        completedOrders: allOrders.filter((o) => !o.cancelled && o.stageIndex >= 6).length,
        cancelledOrders: allOrders.filter((o) => Boolean(o.cancelled)).length,
        totalCustomers: users.length,
        newCustomers,
        totalProducts: db.products.length,
        activeProducts: db.products.filter((p) => p.available && (p.status ?? 'published') === 'published').length,
        lowStockProducts: lowStockList.length,
        outOfStockProducts: outOfStockCount,
        pendingCustomOrders: db.customOrders.filter((c) => c.status === 'pending').length,
        openTickets: db.contacts.filter((c) => c.status === 'open').length,
      },
      revenueSeries: buckets,
      topProducts,
      paymentSplit: [
        { name: 'Online Paid', value: onlineTotal, count: allOrders.filter((o) => o.paymentStatus === 'paid').length },
        { name: 'Cash on Delivery', value: codTotal, count: allOrders.filter((o) => o.paymentMethod === 'cod' && !o.cancelled).length },
        { name: 'Failed / Refund', value: allOrders.filter((o) => o.paymentStatus === 'failed' || o.paymentStatus === 'refunded').length, count: allOrders.filter((o) => o.paymentStatus === 'failed' || o.paymentStatus === 'refunded').length },
      ],
      recentOrders: allOrders.slice(0, 6),
      recentCustomers: users.slice(0, 5),
      lowStockList: lowStockList.slice(0, 8),
      activityLogs: db.activityLogs.slice(0, 12),
    });
  });

  // ── Full Product CRUD + CSV Bulk Import/Export + Price History ─────
  app.get('/api/admin/products', requirePrivateAdmin, (_req: AdminRequest, res: Response) => {
    const db = readDb();
    res.json({ ok: true, total: db.products.length, products: db.products });
  });

  app.get('/api/admin/products/export-csv', requirePrivateAdmin, (_req: AdminRequest, res: Response) => {
    const db = readDb();
    const header = [
      'id',
      'name',
      'category',
      'menuSection',
      'price',
      'mrp',
      'stockQty',
      'lowStockThreshold',
      'status',
      'sameDayEligible',
      'isSeasonal',
      'isFeatured',
      'image',
      'description',
    ].join(',');
    const lines = db.products.map((p) => {
      const inv = db.inventory[p.id];
      return [
        p.id,
        p.name,
        p.category,
        p.menuSection,
        p.price,
        p.mrp ?? '',
        inv?.stockQty ?? 20,
        inv?.lowStockThreshold ?? 5,
        p.status ?? 'published',
        p.sameDayEligible ? 'true' : 'false',
        p.isSeasonal ? 'true' : 'false',
        p.isFeatured ? 'true' : 'false',
        p.image,
        p.description,
      ]
        .map(toCsvCell)
        .join(',');
    });
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="sunflora-products-${new Date().toISOString().slice(0, 10)}.csv"`);
    res.send([header, ...lines].join('\n'));
  });

  app.post('/api/admin/products/bulk-csv', requirePrivateAdmin, (req: AdminRequest, res: Response) => {
    const csvText = String(req.body?.csvText || '').trim();
    if (!csvText) {
      res.status(400).json({ ok: false, error: 'CSV content is empty.' });
      return;
    }
    const rows = parseCsv(csvText);
    if (rows.length < 2) {
      res.status(400).json({ ok: false, error: 'CSV must include a header row and at least one product row.' });
      return;
    }
    const headers = rows[0].map((h) => h.trim().toLowerCase());
    const col = (r: string[], name: string) => {
      const idx = headers.indexOf(name.toLowerCase());
      return idx >= 0 ? (r[idx] ?? '').trim() : '';
    };
    const asBool = (v: string, fallback: boolean) => {
      if (!v) return fallback;
      return ['true', '1', 'yes', 'y'].includes(v.toLowerCase());
    };

    const db = readDb();
    const now = new Date().toISOString();
    let created = 0;
    let updated = 0;
    const errors: string[] = [];

    for (let i = 1; i < rows.length; i += 1) {
      const r = rows[i];
      const name = col(r, 'name');
      const priceNum = Number(col(r, 'price'));
      if (!name || !Number.isFinite(priceNum) || priceNum <= 0) {
        errors.push(`Row ${i + 1}: missing valid name or price`);
        continue;
      }
      const rawId = col(r, 'id');
      const slug = slugify(rawId || name) || `flower-${Date.now()}-${i}`;
      const existingIdx = db.products.findIndex((p) => p.id === rawId || p.id === slug);
      const mrpStr = col(r, 'mrp');
      const mrpVal = mrpStr ? Number(mrpStr) : null;
      const stockStr = col(r, 'stockQty');
      const stockQty = stockStr ? Math.max(0, Math.round(Number(stockStr) || 0)) : undefined;
      const lowStr = col(r, 'lowStockThreshold');
      const lowThreshold = lowStr ? Math.max(0, Math.round(Number(lowStr) || 5)) : undefined;
      const statusRaw = col(r, 'status').toLowerCase();
      const status = (['published', 'draft', 'archived'].includes(statusRaw) ? statusRaw : 'published') as StoredProductDoc['status'];
      const category = col(r, 'category') || 'Signature Bouquets';
      const menuSection = col(r, 'menuSection') || 'signature-bouquets';
      const image = col(r, 'image') || '/src/assets/images/velvet_rose_korean_1798126023498.jpg';
      const description = col(r, 'description') || 'Hand-tied fresh flower arrangement from SUNFLORA Mathura.';

      if (existingIdx >= 0) {
        const prev = db.products[existingIdx];
        if (prev.price !== priceNum) {
          db.priceHistory = [
            {
              id: makeId('PRC'),
              productId: prev.id,
              productName: name,
              oldPrice: prev.price,
              newPrice: priceNum,
              oldMrp: prev.mrp ?? null,
              newMrp: Number.isFinite(mrpVal) ? mrpVal : prev.mrp ?? null,
              reason: 'CSV bulk import',
              adminEmail: req.adminSession?.email || 'owner',
              changedAt: now,
            },
            ...db.priceHistory,
          ].slice(0, 500);
        }
        db.products[existingIdx] = {
          ...prev,
          name,
          flowerName: name,
          category,
          menuSection,
          price: priceNum,
          mrp: Number.isFinite(mrpVal) ? mrpVal : prev.mrp ?? null,
          status,
          available: status === 'published',
          sameDayEligible: asBool(col(r, 'sameDayEligible'), prev.sameDayEligible),
          isSeasonal: asBool(col(r, 'isSeasonal'), prev.isSeasonal),
          isFeatured: asBool(col(r, 'isFeatured'), Boolean(prev.isFeatured)),
          image,
          description,
          updatedAt: now,
        };
        if (stockQty !== undefined) {
          const invPrev = db.inventory[prev.id];
          db.inventory[prev.id] = {
            productId: prev.id,
            sku: invPrev?.sku ?? `SF-${prev.id.slice(0, 6).toUpperCase()}`,
            name,
            stockQty,
            reservedQty: invPrev?.reservedQty ?? 0,
            lowStockThreshold: lowThreshold ?? invPrev?.lowStockThreshold ?? 5,
            inStock: stockQty > 0,
            lastRestockedAt: stockQty > (invPrev?.stockQty ?? 0) ? now : (invPrev?.lastRestockedAt ?? now),
            updatedAt: now,
            history: [{ delta: stockQty - (invPrev?.stockQty ?? 0), reason: 'csv_import', at: now }, ...(invPrev?.history ?? [])].slice(0, 50),
          };
        }
        delete db.catalogOverrides[prev.id];
        updated += 1;
      } else {
        const newId = db.products.some((p) => p.id === slug) ? `${slug}-${Date.now().toString(36).slice(-3)}` : slug;
        const doc: StoredProductDoc = {
          id: newId,
          slug: newId,
          name,
          flowerName: name,
          category,
          menuSection,
          stemType: 'bouquet',
          price: priceNum,
          mrp: Number.isFinite(mrpVal) ? mrpVal : null,
          image,
          description,
          occasions: ['Birthday', 'Just Because'],
          tags: [category.toLowerCase(), 'mathura'],
          rating: 4.9,
          isSeasonal: asBool(col(r, 'isSeasonal'), false),
          isFeatured: asBool(col(r, 'isFeatured'), false),
          isCustom: true,
          available: status === 'published',
          sameDayEligible: asBool(col(r, 'sameDayEligible'), true),
          status,
          sourceLabel: 'Sunflora Studio Mathura',
          updatedAt: now,
        };
        db.products.unshift(doc);
        const qty = stockQty ?? 20;
        db.inventory[newId] = {
          productId: newId,
          sku: `SF-${newId.slice(0, 6).toUpperCase()}`,
          name,
          stockQty: qty,
          reservedQty: 0,
          lowStockThreshold: lowThreshold ?? 5,
          inStock: qty > 0,
          lastRestockedAt: now,
          updatedAt: now,
          history: [{ delta: qty, reason: 'csv_import', at: now }],
        };
        created += 1;
      }
    }

    logActivity(db, req, 'PRODUCTS_BULK_CSV', 'Products', 'bulk-csv', `CSV import: ${created} created, ${updated} updated, ${errors.length} skipped`);
    writeDb(db);
    res.json({ ok: true, created, updated, skipped: errors.length, errors: errors.slice(0, 20) });
  });

  // ── Media Upload (Cloudinary when configured, local public/uploads otherwise) ──
  app.post('/api/admin/upload', requirePrivateAdmin, async (req: AdminRequest, res: Response) => {
    const dataUrl = String(req.body?.dataUrl || '');
    const filename = typeof req.body?.filename === 'string' ? req.body.filename : 'bloom.jpg';
    const folder = typeof req.body?.folder === 'string' ? req.body.folder : 'sunflora';
    const result = await uploadImageAsset({ dataUrl, filename, folder });
    if (!result.ok) {
      res.status(400).json({ ok: false, error: result.error });
      return;
    }
    const db = readDb();
    logActivity(db, req, 'MEDIA_UPLOADED', 'Media', result.fileId, `Uploaded image via ${result.provider}: ${result.url}`);
    writeDb(db);
    res.json({ ok: true, url: result.url, provider: result.provider, fileId: result.fileId });
  });

  // ── Delivery Zones & Integrations Status ───────────────────────────
  app.get('/api/admin/zones', requirePrivateAdmin, (_req: AdminRequest, res: Response) => {
    const db = readDb();
    const baseCity = CITY_REGISTRY[0];
    const zones = baseCity.deliveryZones.map((z) => {
      const ov = db.zoneOverrides[z.pincode] ?? {};
      return {
        pincode: z.pincode,
        areaLabel: z.area,
        sameDay: ov.sameDay ?? z.sameDay,
        deliveryFee: ov.deliveryFee ?? z.deliveryFee,
        cutoff: ov.cutoff ?? z.cutoff,
        freeAbove: db.storeSettings.freeDeliveryAbove,
      };
    });
    res.json({ ok: true, city: baseCity.name, freeDeliveryAbove: db.storeSettings.freeDeliveryAbove, zones });
  });

  app.get('/api/admin/integrations-status', requirePrivateAdmin, (_req: AdminRequest, res: Response) => {
    const rzpKey = (process.env.RAZORPAY_KEY_ID || '').trim();
    const rzpSec = (process.env.RAZORPAY_KEY_SECRET || '').trim();
    const rzpMode: 'live' | 'test' | 'unconfigured' =
      !(rzpKey && rzpSec && /^rzp_(test|live)_/.test(rzpKey))
        ? 'unconfigured'
        : rzpKey.startsWith('rzp_live_')
          ? 'live'
          : 'test';
    const webhookSet = Boolean((process.env.RAZORPAY_WEBHOOK_SECRET || '').trim());
    res.json({ ok: true, integrations: getIntegrationsStatus(rzpMode, webhookSet) });
  });

  app.post('/api/admin/products', requirePrivateAdmin, (req: AdminRequest, res: Response) => {
    const parsed = createProductSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid product data.' });
      return;
    }
    const db = readDb();
    const baseSlug = slugify(parsed.data.slug || parsed.data.name) || `flower-${Date.now()}`;
    let id = baseSlug;
    let suffix = 2;
    while (db.products.some((p) => p.id === id)) {
      id = `${baseSlug}-${suffix++}`;
    }
    const now = new Date().toISOString();
    const doc: StoredProductDoc = {
      id,
      slug: id,
      name: parsed.data.name,
      flowerName: parsed.data.flowerName || parsed.data.name,
      category: parsed.data.category,
      menuSection: parsed.data.menuSection,
      price: parsed.data.price,
      mrp: parsed.data.mrp ?? null,
      image: parsed.data.image,
      galleryImages: parsed.data.galleryImages?.length ? parsed.data.galleryImages : [parsed.data.image],
      description: parsed.data.description,
      shortDescription: parsed.data.shortDescription || parsed.data.description.slice(0, 120),
      stemType: parsed.data.stemType || 'bouquet',
      flowerType: parsed.data.flowerType || parsed.data.category,
      flowerColor: parsed.data.flowerColor || 'Mixed',
      stemCount: parsed.data.stemCount || '',
      bouquetSize: parsed.data.bouquetSize || 'Standard',
      variants: parsed.data.variants ?? [],
      freshnessInfo: parsed.data.freshnessInfo || 'Morning-cut at 5 AM, hydrated upright',
      status: parsed.data.status,
      isFeatured: parsed.data.isFeatured,
      isBestseller: parsed.data.isBestseller,
      isNewArrival: parsed.data.isNewArrival,
      sourceLabel: parsed.data.sourceLabel || 'Sunflora Studio Mathura',
      occasions: parsed.data.occasions,
      tags: parsed.data.tags,
      rating: 4.9,
      isSeasonal: parsed.data.isSeasonal,
      available: parsed.data.stockQty > 0 ? parsed.data.available : false,
      sameDayEligible: parsed.data.sameDayEligible,
      seoTitle: parsed.data.seoTitle || `${parsed.data.name} | SUNFLORA Mathura`,
      seoDescription: parsed.data.seoDescription || parsed.data.description.slice(0, 155),
      isCustom: true,
      updatedAt: now,
    };
    db.products = [doc, ...db.products];
    db.inventory[id] = {
      productId: id,
      sku: `SF-${id.slice(0, 10).toUpperCase().replace(/[^A-Z0-9]/g, '')}`,
      name: doc.name,
      stockQty: parsed.data.stockQty,
      reservedQty: 0,
      lowStockThreshold: parsed.data.lowStockThreshold,
      inStock: parsed.data.stockQty > 0,
      freshnessStatus: 'fresh',
      expiryDate: null,
      wastageCount: 0,
      lastRestockedAt: now,
      updatedAt: now,
      history: [{ delta: parsed.data.stockQty, reason: 'product_created', at: now }],
    };
    const cat = db.categories.find((c) => c.id === doc.menuSection);
    if (cat) cat.productCount = db.products.filter((p) => p.menuSection === cat.id).length;

    logActivity(db, req, 'PRODUCT_CREATED', 'Products', id, `Added "${doc.name}" at ₹${doc.price} (stock ${parsed.data.stockQty})`);
    writeDb(db);
    res.status(201).json({ ok: true, product: doc });
  });

  app.post('/api/admin/products/:id/duplicate', requirePrivateAdmin, (req: AdminRequest, res: Response) => {
    const db = readDb();
    const orig = db.products.find((p) => p.id === req.params.id);
    if (!orig) {
      res.status(404).json({ ok: false, error: 'Product not found.' });
      return;
    }
    const now = new Date().toISOString();
    const newId = `${orig.id}-copy-${Date.now().toString().slice(-4)}`;
    const copy: StoredProductDoc = {
      ...structuredClone(orig),
      id: newId,
      slug: newId,
      name: `${orig.name} (Copy)`,
      status: 'draft',
      isCustom: true,
      updatedAt: now,
    };
    db.products = [copy, ...db.products];
    const origInv = db.inventory[orig.id];
    db.inventory[newId] = {
      productId: newId,
      sku: `SF-${newId.slice(0, 10).toUpperCase().replace(/[^A-Z0-9]/g, '')}`,
      name: copy.name,
      stockQty: origInv?.stockQty ?? 15,
      reservedQty: 0,
      lowStockThreshold: origInv?.lowStockThreshold ?? 5,
      inStock: (origInv?.stockQty ?? 15) > 0,
      freshnessStatus: 'fresh',
      lastRestockedAt: now,
      updatedAt: now,
      history: [{ delta: origInv?.stockQty ?? 15, reason: 'duplicated', at: now }],
    };
    logActivity(db, req, 'PRODUCT_DUPLICATED', 'Products', newId, `Duplicated "${orig.name}" as draft`);
    writeDb(db);
    res.status(201).json({ ok: true, product: copy });
  });

  app.delete('/api/admin/products/:id', requirePrivateAdmin, (req: AdminRequest, res: Response) => {
    const db = readDb();
    const existing = db.products.find((p) => p.id === req.params.id);
    if (!existing) {
      res.status(404).json({ ok: false, error: 'Product not found.' });
      return;
    }
    db.products = db.products.filter((p) => p.id !== req.params.id);
    delete db.inventory[req.params.id];
    delete db.catalogOverrides[req.params.id];
    logActivity(db, req, 'PRODUCT_DELETED', 'Products', existing.id, `Deleted "${existing.name}"`);
    writeDb(db);
    res.json({ ok: true, deletedId: existing.id });
  });

  app.patch('/api/admin/products/:id', requirePrivateAdmin, (req: AdminRequest, res: Response) => {
    const parsed = patchProductSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid product update.' });
      return;
    }
    const db = readDb();
    const idx = db.products.findIndex((p) => p.id === req.params.id);
    if (idx < 0) {
      res.status(404).json({ ok: false, error: 'Product not found.' });
      return;
    }
    const prev = db.products[idx];
    const now = new Date().toISOString();
    const { priceReason, stockQty, lowStockThreshold, ...fields } = parsed.data;
    const nextDoc: StoredProductDoc = {
      ...prev,
      ...fields,
      updatedAt: now,
    };
    db.products[idx] = nextDoc;

    // Mirror pricing/availability overrides for backward compatibility
    db.catalogOverrides[prev.id] = {
      ...(db.catalogOverrides[prev.id] ?? {}),
      ...(fields.price !== undefined ? { price: fields.price } : {}),
      ...(fields.mrp !== undefined ? { mrp: fields.mrp } : {}),
      ...(fields.available !== undefined ? { available: fields.available } : {}),
      ...(fields.sameDayEligible !== undefined ? { sameDayEligible: fields.sameDayEligible } : {}),
      ...(fields.isSeasonal !== undefined ? { isSeasonal: fields.isSeasonal } : {}),
    };

    // Record Price History if price or MRP changed
    if (
      (fields.price !== undefined && fields.price !== prev.price) ||
      (fields.mrp !== undefined && fields.mrp !== prev.mrp)
    ) {
      const ph: StoredPriceHistory = {
        id: makeId('PRC'),
        productId: prev.id,
        productName: nextDoc.name,
        oldPrice: prev.price,
        newPrice: nextDoc.price,
        oldMrp: prev.mrp,
        newMrp: nextDoc.mrp,
        reason: priceReason || 'Admin price update',
        adminEmail: req.adminSession?.email || 'owner',
        changedAt: now,
      };
      db.priceHistory = [ph, ...db.priceHistory].slice(0, 500);
      logActivity(db, req, 'PRICE_CHANGED', 'Pricing', prev.id, `${nextDoc.name}: ₹${prev.price} → ₹${nextDoc.price}`);
    } else {
      logActivity(db, req, 'PRODUCT_UPDATED', 'Products', prev.id, `Updated "${nextDoc.name}"`);
    }

    if (stockQty !== undefined || lowStockThreshold !== undefined) {
      const inv = db.inventory[prev.id];
      if (inv) {
        if (stockQty !== undefined) {
          const delta = stockQty - inv.stockQty;
          inv.stockQty = stockQty;
          inv.inStock = stockQty > 0;
          inv.history = [{ delta, reason: 'product_edit', at: now }, ...(inv.history ?? [])].slice(0, 50);
          if (stockQty === 0) nextDoc.available = false;
        }
        if (lowStockThreshold !== undefined) inv.lowStockThreshold = lowStockThreshold;
        inv.updatedAt = now;
      }
    }

    writeDb(db);
    res.json({ ok: true, product: nextDoc });
  });

  app.get('/api/admin/products/:id/price-history', requirePrivateAdmin, (req: AdminRequest, res: Response) => {
    const db = readDb();
    res.json({
      ok: true,
      history: db.priceHistory.filter((h) => h.productId === req.params.id),
    });
  });

  app.get('/api/admin/price-history', requirePrivateAdmin, (_req: AdminRequest, res: Response) => {
    const db = readDb();
    res.json({ ok: true, history: db.priceHistory.slice(0, 100) });
  });

  // ── Category CRUD ──────────────────────────────────────────────────
  app.get('/api/admin/categories', requirePrivateAdmin, (_req: AdminRequest, res: Response) => {
    const db = readDb();
    const list = db.categories
      .map((c) => ({ ...c, productCount: db.products.filter((p) => p.menuSection === c.id).length }))
      .sort((a, b) => a.order - b.order);
    res.json({ ok: true, categories: list });
  });

  app.post('/api/admin/categories', requirePrivateAdmin, (req: AdminRequest, res: Response) => {
    const parsed = categorySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid category.' });
      return;
    }
    const db = readDb();
    const id = slugify(parsed.data.slug || parsed.data.title) || `cat-${Date.now()}`;
    if (db.categories.some((c) => c.id === id)) {
      res.status(409).json({ ok: false, error: 'A category with this slug already exists.' });
      return;
    }
    const cat: StoredCategory = {
      id,
      slug: id,
      title: parsed.data.title,
      subtitle: parsed.data.subtitle,
      eyebrow: parsed.data.eyebrow,
      image: parsed.data.image,
      seoTitle: parsed.data.seoTitle || `${parsed.data.title} | SUNFLORA`,
      seoDescription: parsed.data.seoDescription || parsed.data.subtitle,
      order: parsed.data.order ?? db.categories.length + 1,
      active: parsed.data.active,
      productCount: 0,
      updatedAt: new Date().toISOString(),
    };
    db.categories.push(cat);
    logActivity(db, req, 'CATEGORY_CREATED', 'Categories', id, `Created category "${cat.title}"`);
    writeDb(db);
    res.status(201).json({ ok: true, category: cat, categories: db.categories });
  });

  app.patch('/api/admin/categories/:id', requirePrivateAdmin, (req: AdminRequest, res: Response) => {
    const parsed = categorySchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid update.' });
      return;
    }
    const db = readDb();
    const idx = db.categories.findIndex((c) => c.id === req.params.id);
    if (idx < 0) {
      res.status(404).json({ ok: false, error: 'Category not found.' });
      return;
    }
    db.categories[idx] = { ...db.categories[idx], ...parsed.data, updatedAt: new Date().toISOString() };
    logActivity(db, req, 'CATEGORY_UPDATED', 'Categories', req.params.id, `Updated category "${db.categories[idx].title}"`);
    writeDb(db);
    res.json({ ok: true, category: db.categories[idx], categories: db.categories });
  });

  app.delete('/api/admin/categories/:id', requirePrivateAdmin, (req: AdminRequest, res: Response) => {
    const db = readDb();
    const cat = db.categories.find((c) => c.id === req.params.id);
    if (!cat) {
      res.status(404).json({ ok: false, error: 'Category not found.' });
      return;
    }
    db.categories = db.categories.filter((c) => c.id !== req.params.id);
    logActivity(db, req, 'CATEGORY_DELETED', 'Categories', cat.id, `Deleted category "${cat.title}"`);
    writeDb(db);
    res.json({ ok: true, categories: db.categories });
  });

  // ── Homepage Control & Banners ─────────────────────────────────────
  app.get('/api/admin/homepage', requirePrivateAdmin, (_req: AdminRequest, res: Response) => {
    const db = readDb();
    res.json({ ok: true, homepage: db.homepage, banners: db.banners });
  });

  app.patch('/api/admin/homepage', requirePrivateAdmin, (req: AdminRequest, res: Response) => {
    const parsed = homepagePatchSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid homepage config.' });
      return;
    }
    const db = readDb();
    db.homepage = {
      ...db.homepage,
      ...parsed.data,
      updatedAt: new Date().toISOString(),
    };
    if (parsed.data.announcementBar) {
      db.announcementOverride = parsed.data.announcementBar;
    }
    logActivity(db, req, 'HOMEPAGE_UPDATED', 'Homepage', 'homepageConfig', 'Published live homepage changes');
    writeDb(db);
    res.json({ ok: true, homepage: db.homepage });
  });

  app.post('/api/admin/banners', requirePrivateAdmin, (req: AdminRequest, res: Response) => {
    const parsed = bannerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid banner.' });
      return;
    }
    const db = readDb();
    const now = new Date().toISOString();
    const id = parsed.data.id || makeId('BNR');
    const idx = db.banners.findIndex((b) => b.id === id);
    const doc: StoredBanner = { ...parsed.data, id, updatedAt: now };
    if (idx >= 0) db.banners[idx] = doc;
    else db.banners.push(doc);
    logActivity(db, req, 'BANNER_SAVED', 'Homepage', id, `Saved banner "${doc.title}"`);
    writeDb(db);
    res.json({ ok: true, banner: doc, banners: db.banners });
  });

  app.delete('/api/admin/banners/:id', requirePrivateAdmin, (req: AdminRequest, res: Response) => {
    const db = readDb();
    db.banners = db.banners.filter((b) => b.id !== req.params.id);
    logActivity(db, req, 'BANNER_DELETED', 'Homepage', req.params.id, 'Removed homepage banner');
    writeDb(db);
    res.json({ ok: true, banners: db.banners });
  });

  // ── Orders Cancel & Refund ─────────────────────────────────────────
  app.get('/api/admin/orders', requirePrivateAdmin, (_req: AdminRequest, res: Response) => {
    const db = readDb();
    const orders = Object.values(db.orders)
      .flat()
      .sort((a, b) => new Date(b.placedAt).getTime() - new Date(a.placedAt).getTime());
    res.json({ ok: true, orders, refunds: db.refunds });
  });

  app.post('/api/admin/orders/:orderId/cancel', requirePrivateAdmin, (req: AdminRequest, res: Response) => {
    const reason = String(req.body?.reason || 'Cancelled by studio admin').trim().slice(0, 240);
    const db = readDb();
    const match = findOrderEntry(db, req.params.orderId);
    if (!match) {
      res.status(404).json({ ok: false, error: 'Order not found.' });
      return;
    }
    if (!match.order.cancelled) {
      const updated: StoredOrder = {
        ...match.order,
        cancelled: true,
        orderStatus: 'cancelled',
        failureReason: reason,
        paymentStatus:
          match.order.paymentStatus === 'paid' ? 'refunded' : match.order.paymentStatus,
      };
      db.orders[match.ownerKey][match.index] = updated;
      // Restore stock safely
      const now = new Date().toISOString();
      for (const item of updated.items) {
        const inv = db.inventory[item.productId];
        if (inv) {
          inv.stockQty += item.quantity;
          inv.inStock = true;
          inv.updatedAt = now;
          inv.history = [{ delta: item.quantity, reason: 'admin_cancel_restore', orderId: updated.orderId, at: now }, ...inv.history].slice(0, 50);
        }
      }
      logActivity(db, req, 'ORDER_CANCELLED', 'Orders', updated.orderId, `Cancelled ${updated.orderId}: ${reason}`);
      pushNotification(db, {
        userId: updated.userId,
        orderId: updated.orderId,
        type: 'order_cancelled',
        channel: 'in_app',
        title: `Order ${updated.orderId} cancelled`,
        message: reason,
      });
      writeDb(db);
      res.json({ ok: true, order: updated });
      return;
    }
    res.json({ ok: true, order: match.order });
  });

  app.post('/api/admin/orders/:orderId/refund', requirePrivateAdmin, (req: AdminRequest, res: Response) => {
    const db = readDb();
    const match = findOrderEntry(db, req.params.orderId);
    if (!match) {
      res.status(404).json({ ok: false, error: 'Order not found.' });
      return;
    }
    const amount = Math.min(match.order.total, Math.max(1, Number(req.body?.amount) || match.order.total));
    const reason = String(req.body?.reason || 'Customer refund request').trim().slice(0, 240);
    const now = new Date().toISOString();
    const refund: StoredRefund = {
      id: makeId('RFD'),
      orderId: match.order.orderId,
      paymentId: db.payments.find((p) => p.orderId === match.order.orderId)?.paymentId,
      amount,
      reason,
      status: 'processed',
      createdAt: now,
      updatedAt: now,
    };
    db.refunds = [refund, ...db.refunds].slice(0, 300);
    db.orders[match.ownerKey][match.index] = {
      ...match.order,
      paymentStatus: 'refunded',
    };
    const pIdx = db.payments.findIndex((p) => p.orderId === match.order.orderId);
    if (pIdx >= 0) {
      db.payments[pIdx] = { ...db.payments[pIdx], status: 'refunded', updatedAt: now };
    }
    logActivity(db, req, 'REFUND_RECORDED', 'Payments', refund.id, `Recorded ₹${amount} refund for ${match.order.orderId}`);
    writeDb(db);
    res.status(201).json({ ok: true, refund });
  });

  // ── Delivery Assignments & Staff ───────────────────────────────────
  app.get('/api/admin/deliveries', requirePrivateAdmin, (_req: AdminRequest, res: Response) => {
    const db = readDb();
    res.json({
      ok: true,
      staff: db.deliveryStaff,
      deliveries: Object.values(db.deliveries),
    });
  });

  app.post('/api/admin/delivery-staff', requirePrivateAdmin, (req: AdminRequest, res: Response) => {
    const name = String(req.body?.name || '').trim();
    const phone = String(req.body?.phone || '').replace(/\D/g, '').slice(-10);
    if (!name || phone.length < 10) {
      res.status(400).json({ ok: false, error: 'Valid staff name and 10-digit phone required.' });
      return;
    }
    const db = readDb();
    const staff = {
      id: makeId('STF'),
      name,
      phone,
      activeZones: Array.isArray(req.body?.activeZones) ? req.body.activeZones : ['281001'],
      active: true,
    };
    db.deliveryStaff.push(staff);
    logActivity(db, req, 'STAFF_ADDED', 'Deliveries', staff.id, `Added delivery partner ${name}`);
    writeDb(db);
    res.status(201).json({ ok: true, staff: db.deliveryStaff });
  });

  app.patch('/api/admin/deliveries/:orderId', requirePrivateAdmin, (req: AdminRequest, res: Response) => {
    const db = readDb();
    const match = findOrderEntry(db, req.params.orderId);
    if (!match) {
      res.status(404).json({ ok: false, error: 'Order not found.' });
      return;
    }
    const staffId = String(req.body?.staffId || '');
    const staff = db.deliveryStaff.find((s) => s.id === staffId);
    const now = new Date().toISOString();
    const status = (req.body?.status || 'assigned') as StoredDeliveryRecord['status'];
    const rec: StoredDeliveryRecord = {
      orderId: match.order.orderId,
      staffId: staff?.id ?? db.deliveries[match.order.orderId]?.staffId,
      staffName: staff?.name ?? String(req.body?.staffName || 'Studio Rider'),
      staffPhone: staff?.phone ?? String(req.body?.staffPhone || ''),
      status,
      note: String(req.body?.note || '').trim().slice(0, 200),
      assignedAt: db.deliveries[match.order.orderId]?.assignedAt || now,
      updatedAt: now,
    };
    db.deliveries[match.order.orderId] = rec;
    logActivity(db, req, 'DELIVERY_ASSIGNED', 'Deliveries', rec.orderId, `Assigned ${rec.staffName} (${status})`);
    writeDb(db);
    res.json({ ok: true, delivery: rec });
  });

  // ── Enriched Customers Directory ───────────────────────────────────
  app.get('/api/admin/customers', requirePrivateAdmin, (_req: AdminRequest, res: Response) => {
    const db = readDb();
    const allOrders = Object.values(db.orders).flat();
    const customers = Object.values(db.profiles).map((u) => {
      const orders = allOrders.filter(
        (o) => o.userId === u.userId || (u.email && o.customerEmail?.toLowerCase() === u.email.toLowerCase())
      );
      const valid = orders.filter((o) => !o.cancelled);
      return {
        ...u,
        totalOrders: orders.length,
        totalSpent: valid.reduce((s, o) => s + o.total, 0),
        addressesCount: (db.addresses[u.userId] ?? []).length,
        reviewsCount: db.reviews.filter((r) => r.userId === u.userId).length,
        recentOrders: orders.slice(0, 5),
      };
    });
    res.json({ ok: true, total: customers.length, customers });
  });

  // ── Coupon Delete ──────────────────────────────────────────────────
  app.delete('/api/admin/coupons/:code', requirePrivateAdmin, (req: AdminRequest, res: Response) => {
    const code = req.params.code.trim().toUpperCase();
    const db = readDb();
    db.coupons = db.coupons.filter((c) => c.code.toUpperCase() !== code);
    logActivity(db, req, 'COUPON_DELETED', 'Coupons', code, `Deleted coupon ${code}`);
    writeDb(db);
    res.json({ ok: true, coupons: db.coupons });
  });

  // ── Reviews Moderation & Support Ticket Replies ────────────────────
  app.get('/api/admin/reviews', requirePrivateAdmin, (_req: AdminRequest, res: Response) => {
    const db = readDb();
    res.json({ ok: true, reviews: db.reviews });
  });

  app.patch('/api/admin/reviews/:id', requirePrivateAdmin, (req: AdminRequest, res: Response) => {
    const db = readDb();
    const idx = db.reviews.findIndex((r) => r.id === req.params.id);
    if (idx < 0) {
      res.status(404).json({ ok: false, error: 'Review not found.' });
      return;
    }
    const status = req.body?.status;
    const reply = typeof req.body?.adminReply === 'string' ? req.body.adminReply.trim().slice(0, 400) : undefined;
    db.reviews[idx] = {
      ...db.reviews[idx],
      ...(status && ['published', 'hidden', 'pending'].includes(status) ? { status } : {}),
      ...(reply !== undefined ? { adminReply: reply, repliedAt: new Date().toISOString() } : {}),
    };
    logActivity(db, req, 'REVIEW_MODERATED', 'Reviews', req.params.id, `Moderated review by ${db.reviews[idx].name}`);
    writeDb(db);
    res.json({ ok: true, review: db.reviews[idx] });
  });

  app.patch('/api/admin/inquiries/:ticketId', requirePrivateAdmin, (req: AdminRequest, res: Response) => {
    const db = readDb();
    const idx = db.contacts.findIndex((c) => c.ticketId === req.params.ticketId);
    if (idx < 0) {
      res.status(404).json({ ok: false, error: 'Ticket not found.' });
      return;
    }
    const status = req.body?.status;
    const reply = typeof req.body?.adminReply === 'string' ? req.body.adminReply.trim().slice(0, 600) : undefined;
    db.contacts[idx] = {
      ...db.contacts[idx],
      ...(status && ['open', 'replied', 'resolved'].includes(status) ? { status } : {}),
      ...(reply !== undefined ? { adminReply: reply, repliedAt: new Date().toISOString() } : {}),
    };
    logActivity(db, req, 'TICKET_UPDATED', 'Support', req.params.ticketId, `Updated ticket ${req.params.ticketId}`);
    writeDb(db);
    const ticket = db.contacts[idx];
    if (reply && ticket.email) {
      void sendStudioEmail({
        to: ticket.email,
        subject: `SUNFLORA Support Reply · ${ticket.ticketId}`,
        text: `Namaste ${ticket.name},\n\n${reply}\n\nWarm regards,\nSUNFLORA Mathura (${db.storeSettings.supportEmail})`,
      });
    }
    res.json({ ok: true, ticket });
  });

  // ── Custom Bouquet & Event Orders ──────────────────────────────────
  app.get('/api/admin/custom-orders', requirePrivateAdmin, (_req: AdminRequest, res: Response) => {
    const db = readDb();
    res.json({ ok: true, customOrders: db.customOrders });
  });

  app.patch('/api/admin/custom-orders/:id', requirePrivateAdmin, (req: AdminRequest, res: Response) => {
    const db = readDb();
    const idx = db.customOrders.findIndex((c) => c.id === req.params.id);
    if (idx < 0) {
      res.status(404).json({ ok: false, error: 'Custom enquiry not found.' });
      return;
    }
    const prev = db.customOrders[idx];
    const nextStatus = (req.body?.status || prev.status) as StoredCustomOrder['status'];
    const quoteAmount =
      req.body?.quoteAmount !== undefined ? Number(req.body.quoteAmount) : prev.quoteAmount;
    const now = new Date().toISOString();

    let linkedOrderId = prev.linkedOrderId;
    if (nextStatus === 'converted' && !linkedOrderId) {
      const amt = Math.max(199, quoteAmount || prev.budget || 2500);
      const orderId = `SF-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
      const newOrder: StoredOrder = {
        orderId,
        placedAt: now,
        city: db.storeSettings.city,
        pincode: db.storeSettings.defaultPincode,
        area: 'Mathura Studio',
        deliveryDate: prev.eventDate || 'Scheduled',
        deliverySlot: 'Custom Event Slot',
        recipientName: prev.name,
        customerPhone: prev.phone,
        customerEmail: prev.email,
        items: [
          {
            id: `custom-${prev.id}`,
            productId: `custom-${prev.id}`,
            name: `Bespoke ${prev.eventType}`,
            subtitle: prev.palette,
            image: '/src/assets/images/sunflora_editorial_hero_1798115308305.jpg',
            unitPrice: amt,
            quantity: 1,
            note: prev.notes,
          },
        ],
        subtotal: amt,
        discount: 0,
        deliveryFee: 0,
        total: amt,
        paymentMethod: 'cod',
        paymentProvider: 'cod',
        paymentStatus: 'cod_pending',
        orderStatus: 'confirmed',
        stageIndex: 1,
        cancelled: false,
      };
      db.orders.guest = [newOrder, ...(db.orders.guest ?? [])];
      db.payments = [buildPaymentFromOrder(newOrder, 'guest'), ...db.payments];
      linkedOrderId = orderId;
    }

    db.customOrders[idx] = {
      ...prev,
      status: nextStatus,
      quoteAmount: quoteAmount ?? null,
      linkedOrderId,
      updatedAt: now,
    };
    logActivity(db, req, 'CUSTOM_ORDER_UPDATED', 'Custom Orders', prev.id, `Status → ${nextStatus}${linkedOrderId ? ` (Order ${linkedOrderId})` : ''}`);
    writeDb(db);
    if (prev.email && (nextStatus === 'quoted' || nextStatus === 'converted')) {
      void sendStudioEmail({
        to: prev.email,
        subject: `SUNFLORA Bespoke ${prev.eventType} · ${nextStatus === 'converted' ? 'Confirmed' : 'Quote Ready'}`,
        text: `Namaste ${prev.name},\n\nYour ${prev.eventType} enquiry (${prev.id}) status is now ${nextStatus.toUpperCase()}${quoteAmount ? ` with quote ₹${quoteAmount.toLocaleString('en-IN')}` : ''}${linkedOrderId ? `. Linked Order ID: ${linkedOrderId}` : ''}.\n\nWarm regards,\nSUNFLORA Mathura`,
      });
    }
    res.json({ ok: true, enquiry: db.customOrders[idx], linkedOrderId });
  });

  // ── Activity Logs, Settings & Notifications ────────────────────────
  app.get('/api/admin/activity-logs', requirePrivateAdmin, (_req: AdminRequest, res: Response) => {
    const db = readDb();
    res.json({ ok: true, logs: db.activityLogs.slice(0, 150) });
  });

  app.get('/api/admin/settings', requirePrivateAdmin, (_req: AdminRequest, res: Response) => {
    const db = readDb();
    res.json({ ok: true, settings: db.storeSettings });
  });

  app.patch('/api/admin/settings', requirePrivateAdmin, (req: AdminRequest, res: Response) => {
    const db = readDb();
    const allowed = [
      'storeName',
      'tagline',
      'city',
      'state',
      'defaultPincode',
      'freeDeliveryAbove',
      'codEnabled',
      'codMaxAmount',
      'supportEmail',
      'supportHours',
    ] as const;
    const patch: Record<string, unknown> = {};
    for (const k of allowed) {
      if (req.body?.[k] !== undefined) patch[k] = req.body[k];
    }
    db.storeSettings = {
      ...db.storeSettings,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    logActivity(db, req, 'SETTINGS_UPDATED', 'Settings', 'storeConfig', 'Updated store settings & business rules');
    writeDb(db);
    res.json({ ok: true, settings: db.storeSettings });
  });

  app.get('/api/admin/notifications', requirePrivateAdmin, (_req: AdminRequest, res: Response) => {
    const db = readDb();
    res.json({ ok: true, notifications: db.notifications.slice(0, 60) });
  });

  app.post('/api/admin/notifications/read-all', requirePrivateAdmin, (_req: AdminRequest, res: Response) => {
    const db = readDb();
    db.notifications = db.notifications.map((n) => ({ ...n, read: true }));
    writeDb(db);
    res.json({ ok: true });
  });
}
