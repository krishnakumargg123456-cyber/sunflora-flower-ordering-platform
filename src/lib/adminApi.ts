import type { OrderRecord } from '../data/storeData';

async function adminFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<{ ok: boolean; status: number; data: T | null; error?: string }> {
  try {
    const res = await fetch(`/api${path}`, {
      ...options,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers as Record<string, string> | undefined),
      },
    });
    const text = await res.text();
    const json = text ? (JSON.parse(text) as T & { error?: string }) : null;
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        data: json,
        error: json?.error ?? `Request failed (${res.status})`,
      };
    }
    return { ok: true, status: res.status, data: json };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      data: null,
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}

export interface ProductVariantDto {
  id: string;
  label: string;
  price: number;
  mrp?: number | null;
  stock?: number;
}

export interface AdminProductDto {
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
  variants?: ProductVariantDto[];
  freshnessInfo?: string;
  status?: 'published' | 'draft' | 'archived';
  isFeatured?: boolean;
  isBestseller?: boolean;
  isNewArrival?: boolean;
  sourceLabel?: string;
  seoTitle?: string;
  seoDescription?: string;
  occasions: string[];
  tags: string[];
  rating: number;
  isSeasonal: boolean;
  available: boolean;
  sameDayEligible: boolean;
  updatedAt: string;
}

export interface PriceHistoryDto {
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

export interface AdminCategoryDto {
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

export interface HomepageConfigDto {
  announcementBar: string;
  heroBadge: string;
  heroHeading: string;
  heroSubtitle: string;
  heroCtaText: string;
  heroCtaTarget: string;
  heroImage: string;
  featuredProductIds: string[];
  sections: Array<{ id: string; key: string; title: string; visible: boolean; order: number }>;
  updatedAt: string;
}

export interface BannerDto {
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

export interface CustomOrderDto {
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

export interface DeliveryStaffDto {
  id: string;
  name: string;
  phone: string;
  activeZones: string[];
  active: boolean;
}

export interface DeliveryRecordDto {
  orderId: string;
  staffId?: string;
  staffName: string;
  staffPhone: string;
  status: 'unassigned' | 'assigned' | 'picked_up' | 'out_for_delivery' | 'delivered' | 'failed';
  note?: string;
  assignedAt: string;
  updatedAt: string;
}

export interface RefundDto {
  id: string;
  orderId: string;
  paymentId?: string;
  amount: number;
  reason: string;
  status: 'requested' | 'processed' | 'rejected';
  createdAt: string;
}

export interface ActivityLogDto {
  id: string;
  adminEmail: string;
  action: string;
  module: string;
  recordId: string;
  summary: string;
  timestamp: string;
}

export interface ReviewDto {
  id: string;
  name: string;
  area: string;
  product: string;
  rating: number;
  text: string;
  verified: boolean;
  status?: 'published' | 'hidden' | 'pending';
  adminReply?: string;
  createdAt: string;
}

export interface CustomerDto {
  userId: string;
  clerkId?: string;
  role?: string;
  fullName: string;
  email: string;
  phone: string;
  city?: string;
  updatedAt: string;
  totalOrders: number;
  totalSpent: number;
  addressesCount: number;
  reviewsCount: number;
  recentOrders: OrderRecord[];
}

export interface StoreSettingsDto {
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

export interface DashboardAnalyticsDto {
  ok: boolean;
  kpis: {
    totalRevenue: number;
    todayRevenue: number;
    monthlyRevenue: number;
    totalOrders: number;
    pendingOrders: number;
    completedOrders: number;
    cancelledOrders: number;
    totalCustomers: number;
    newCustomers: number;
    totalProducts: number;
    activeProducts: number;
    lowStockProducts: number;
    outOfStockProducts: number;
    pendingCustomOrders: number;
    openTickets: number;
  };
  revenueSeries: Array<{ date: string; label: string; revenue: number; orders: number }>;
  topProducts: Array<{ productId: string; name: string; image: string; qty: number; revenue: number }>;
  paymentSplit: Array<{ name: string; value: number; count: number }>;
  recentOrders: OrderRecord[];
  recentCustomers: Array<{ userId: string; fullName: string; email: string; updatedAt: string }>;
  lowStockList: Array<{ productId: string; sku: string; name: string; stockQty: number; lowStockThreshold: number }>;
  activityLogs: ActivityLogDto[];
}

export const adminApi = {
  getPublicHomepage: () =>
    adminFetch<{ ok: boolean; homepage: HomepageConfigDto; banners: BannerDto[]; storeSettings: StoreSettingsDto }>('/homepage'),

  submitCustomOrder: (payload: {
    name: string;
    phone: string;
    email?: string;
    eventType: string;
    eventDate?: string;
    budget?: number;
    palette?: string;
    notes: string;
  }) => adminFetch<{ ok: boolean; enquiry: CustomOrderDto }>('/custom-orders', { method: 'POST', body: JSON.stringify(payload) }),

  getDashboard: (days = 14) => adminFetch<DashboardAnalyticsDto>(`/admin/dashboard?days=${days}`),

  getProducts: () => adminFetch<{ ok: boolean; total: number; products: AdminProductDto[] }>('/admin/products'),
  createProduct: (payload: Partial<AdminProductDto> & { name: string; price: number; stockQty?: number; lowStockThreshold?: number }) =>
    adminFetch<{ ok: boolean; product: AdminProductDto }>('/admin/products', { method: 'POST', body: JSON.stringify(payload) }),
  updateProduct: (id: string, payload: Partial<AdminProductDto> & { priceReason?: string; stockQty?: number; lowStockThreshold?: number }) =>
    adminFetch<{ ok: boolean; product: AdminProductDto }>(`/admin/products/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  duplicateProduct: (id: string) =>
    adminFetch<{ ok: boolean; product: AdminProductDto }>(`/admin/products/${encodeURIComponent(id)}/duplicate`, { method: 'POST' }),
  deleteProduct: (id: string) =>
    adminFetch<{ ok: boolean; deletedId: string }>(`/admin/products/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  getPriceHistory: (productId?: string) =>
    adminFetch<{ ok: boolean; history: PriceHistoryDto[] }>(
      productId ? `/admin/products/${encodeURIComponent(productId)}/price-history` : '/admin/price-history'
    ),

  getCategories: () => adminFetch<{ ok: boolean; categories: AdminCategoryDto[] }>('/admin/categories'),
  createCategory: (payload: Partial<AdminCategoryDto> & { title: string }) =>
    adminFetch<{ ok: boolean; category: AdminCategoryDto; categories: AdminCategoryDto[] }>('/admin/categories', { method: 'POST', body: JSON.stringify(payload) }),
  updateCategory: (id: string, payload: Partial<AdminCategoryDto>) =>
    adminFetch<{ ok: boolean; category: AdminCategoryDto; categories: AdminCategoryDto[] }>(`/admin/categories/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteCategory: (id: string) =>
    adminFetch<{ ok: boolean; categories: AdminCategoryDto[] }>(`/admin/categories/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  getHomepage: () => adminFetch<{ ok: boolean; homepage: HomepageConfigDto; banners: BannerDto[] }>('/admin/homepage'),
  updateHomepage: (payload: Partial<HomepageConfigDto>) =>
    adminFetch<{ ok: boolean; homepage: HomepageConfigDto }>('/admin/homepage', { method: 'PATCH', body: JSON.stringify(payload) }),
  saveBanner: (payload: Partial<BannerDto> & { title: string }) =>
    adminFetch<{ ok: boolean; banner: BannerDto; banners: BannerDto[] }>('/admin/banners', { method: 'POST', body: JSON.stringify(payload) }),
  deleteBanner: (id: string) =>
    adminFetch<{ ok: boolean; banners: BannerDto[] }>(`/admin/banners/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  getOrders: () => adminFetch<{ ok: boolean; orders: OrderRecord[]; refunds: RefundDto[] }>('/admin/orders'),
  cancelOrder: (orderId: string, reason: string) =>
    adminFetch<{ ok: boolean; order: OrderRecord }>(`/admin/orders/${encodeURIComponent(orderId)}/cancel`, { method: 'POST', body: JSON.stringify({ reason }) }),
  refundOrder: (orderId: string, amount: number, reason: string) =>
    adminFetch<{ ok: boolean; refund: RefundDto }>(`/admin/orders/${encodeURIComponent(orderId)}/refund`, { method: 'POST', body: JSON.stringify({ amount, reason }) }),

  getDeliveries: () => adminFetch<{ ok: boolean; staff: DeliveryStaffDto[]; deliveries: DeliveryRecordDto[] }>('/admin/deliveries'),
  addDeliveryStaff: (name: string, phone: string, activeZones: string[] = ['281001']) =>
    adminFetch<{ ok: boolean; staff: DeliveryStaffDto[] }>('/admin/delivery-staff', { method: 'POST', body: JSON.stringify({ name, phone, activeZones }) }),
  assignDelivery: (orderId: string, payload: { staffId?: string; status?: DeliveryRecordDto['status']; note?: string }) =>
    adminFetch<{ ok: boolean; delivery: DeliveryRecordDto }>(`/admin/deliveries/${encodeURIComponent(orderId)}`, { method: 'PATCH', body: JSON.stringify(payload) }),

  getCustomers: () => adminFetch<{ ok: boolean; total: number; customers: CustomerDto[] }>('/admin/customers'),

  deleteCoupon: (code: string) =>
    adminFetch<{ ok: boolean; coupons: unknown[] }>(`/admin/coupons/${encodeURIComponent(code)}`, { method: 'DELETE' }),

  updateInventory: (productId: string, payload: { stockQty?: number; reason?: string; freshnessStatus?: 'fresh' | 'monitor' | 'expiring'; wastageDelta?: number }) =>
    adminFetch<{ ok: boolean; item: unknown }>(`/admin/inventory/${encodeURIComponent(productId)}`, { method: 'PATCH', body: JSON.stringify(payload) }),

  getReviews: () => adminFetch<{ ok: boolean; reviews: ReviewDto[] }>('/admin/reviews'),
  moderateReview: (id: string, payload: { status?: 'published' | 'hidden' | 'pending'; adminReply?: string }) =>
    adminFetch<{ ok: boolean; review: ReviewDto }>(`/admin/reviews/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(payload) }),

  updateInquiry: (ticketId: string, payload: { status?: 'open' | 'replied' | 'resolved'; adminReply?: string }) =>
    adminFetch<{ ok: boolean; ticket: unknown }>(`/admin/inquiries/${encodeURIComponent(ticketId)}`, { method: 'PATCH', body: JSON.stringify(payload) }),

  getCustomOrders: () => adminFetch<{ ok: boolean; customOrders: CustomOrderDto[] }>('/admin/custom-orders'),
  updateCustomOrder: (id: string, payload: { status?: CustomOrderDto['status']; quoteAmount?: number }) =>
    adminFetch<{ ok: boolean; enquiry: CustomOrderDto; linkedOrderId?: string }>(`/admin/custom-orders/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(payload) }),

  getActivityLogs: () => adminFetch<{ ok: boolean; logs: ActivityLogDto[] }>('/admin/activity-logs'),
  getSettings: () => adminFetch<{ ok: boolean; settings: StoreSettingsDto }>('/admin/settings'),
  updateSettings: (payload: Partial<StoreSettingsDto>) =>
    adminFetch<{ ok: boolean; settings: StoreSettingsDto }>('/admin/settings', { method: 'PATCH', body: JSON.stringify(payload) }),

  getNotifications: () => adminFetch<{ ok: boolean; notifications: Array<{ notificationId: string; title: string; message: string; type: string; read: boolean; createdAt: string }> }>('/admin/notifications'),
  markAllNotificationsRead: () => adminFetch<{ ok: boolean }>('/admin/notifications/read-all', { method: 'POST' }),

  uploadImage: (payload: { dataUrl: string; filename?: string; folder?: string }) =>
    adminFetch<{ ok: boolean; url: string; provider: 'cloudinary' | 'local'; fileId: string }>('/admin/upload', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  exportProductsCsvUrl: () => '/api/admin/products/export-csv',
  bulkImportProductsCsv: (csvText: string) =>
    adminFetch<{ ok: boolean; created: number; updated: number; skipped: number; errors: string[] }>(
      '/admin/products/bulk-csv',
      { method: 'POST', body: JSON.stringify({ csvText }) }
    ),

  getZones: () =>
    adminFetch<{
      ok: boolean;
      city: string;
      freeDeliveryAbove: number;
      zones: Array<{
        pincode: string;
        areaLabel: string;
        sameDay: boolean;
        deliveryFee: number;
        cutoff: string;
        freeAbove: number;
      }>;
    }>('/admin/zones'),

  updateZone: (pincode: string, payload: { sameDay?: boolean; deliveryFee?: number; cutoff?: string }) =>
    adminFetch<{ ok: boolean; pincode: string; zone: { pincode: string; areaLabel: string; sameDay: boolean; deliveryFee: number; cutoff: string; freeAbove: number } }>(
      `/admin/zones/${encodeURIComponent(pincode)}`,
      { method: 'PATCH', body: JSON.stringify(payload) }
    ),

  getIntegrationsStatus: () =>
    adminFetch<{
      ok: boolean;
      integrations: {
        database: { mode: string; dbName: string; atlasConfigured: boolean };
        razorpay: { mode: 'live' | 'test' | 'unconfigured'; configured: boolean };
        razorpayWebhook: { configured: boolean };
        cloudinary: { configured: boolean; mode: 'cloudinary' | 'local-uploads' };
        email: { configured: boolean; provider: 'resend' | 'in-app-only' };
        clerkWebhook: { configured: boolean; mode: 'svix-verified' | 'manual-sync' };
      };
    }>('/admin/integrations-status'),
};
