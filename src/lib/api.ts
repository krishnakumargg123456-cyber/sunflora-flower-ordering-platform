import type {
  CommunicationPrefs,
  DiaryNote,
  GiftReminder,
  SavedAddress,
} from '../auth/types';
import type {
  CartItem,
  OrderRecord,
  PaymentMethod,
  StoreProduct,
} from '../data/storeData';

const API_BASE = '/api';

export interface StorageStatusInfo {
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
  };
  error: string | null;
}

export interface InventoryItemRecord {
  productId: string;
  sku: string;
  name: string;
  stockQty: number;
  reservedQty: number;
  lowStockThreshold: number;
  inStock: boolean;
  lastRestockedAt: string;
  updatedAt: string;
}

export interface CouponRecord {
  code: string;
  type: 'percent' | 'flat';
  value: number;
  minOrder: number;
  maxDiscount: number;
  active: boolean;
  description: string;
  usedCount: number;
  expiresAt?: string | null;
}

export interface DeliverySlotRecord {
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
}

export interface PaymentRecord {
  paymentId: string;
  orderId: string;
  userId?: string;
  provider: 'cod' | 'razorpay';
  method: PaymentMethod;
  amount: number;
  currency: 'INR';
  status: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  webhookVerified?: boolean;
  failureReason?: string;
  paidAt?: string;
  createdAt: string;
}

export interface NotificationRecord {
  notificationId: string;
  userId?: string;
  orderId?: string;
  type: string;
  channel: 'in_app' | 'email';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface UserDirectoryRecord {
  userId: string;
  clerkId?: string;
  role?: 'customer' | 'admin' | 'manager';
  fullName: string;
  email: string;
  phone: string;
  city?: string;
  updatedAt: string;
}

export interface AdminSessionInfo {
  email: string;
  role: 'owner_admin';
  expiresAt: string;
}

export interface ApiHealthResponse {
  ok: boolean;
  service: string;
  version: string;
  city: string;
  productsCount: number;
  clerkConfigured: boolean;
  clerkBackendReady: boolean;
  adminConfigured?: boolean;
  razorpayConfigured?: boolean;
  razorpayMode?: 'live' | 'test' | 'unconfigured';
  geminiConfigured: boolean;
  storage?: StorageStatusInfo;
  timestamp: string;
}

export interface PaymentConfigResponse {
  ok: boolean;
  currency: string;
  codEnabled: boolean;
  codMaxAmount: number;
  razorpayConfigured: boolean;
  mode: 'live' | 'test' | 'unconfigured';
  keyId: string | null;
  webhookConfigured: boolean;
  supportedMethods: PaymentMethod[];
  freeDeliveryAbove: number;
}

export interface OrderQuoteResponse {
  ok: boolean;
  subtotal: number;
  discount: number;
  appliedCoupon: string | null;
  couponMessage: string | null;
  deliveryFee: number;
  freeAbove: number;
  total: number;
  amountPaise: number;
  zone: {
    pincode: string;
    area: string;
    zoneCode: string;
    sameDay: boolean;
    eta: string;
    cutoff: string;
    deliveryFee: number;
    freeAbove: number;
  };
  city: { id: string; name: string; state: string };
}

export interface CheckoutOrderPayload {
  items: CartItem[];
  shippingAddress: {
    fullName: string;
    phone: string;
    email?: string;
    flat: string;
    street: string;
    landmark?: string;
    city: string;
    state: string;
    pincode: string;
    addressType: 'Home' | 'Work' | 'Other';
  };
  recipientName?: string;
  deliveryDate: string;
  deliverySlot: string;
  couponCode?: string;
  preferredMethod: PaymentMethod;
}

export interface ProfilePayload {
  fullName: string;
  email?: string;
  phone?: string;
  photoUrl?: string;
  dateOfBirth?: string;
  anniversaryDate?: string;
  city?: string;
  pincode?: string;
  bio?: string;
  favoriteFlower?: string;
  defaultDeliveryNote?: string;
  prefs?: CommunicationPrefs;
}

export interface MeDashboardSnapshot {
  ok: boolean;
  userId: string;
  profile: (ProfilePayload & { updatedAt: string }) | null;
  addresses: SavedAddress[];
  reminders: GiftReminder[];
  wishlist: string[];
  orders: Array<OrderRecord & { cancelled?: boolean }>;
  diary: DiaryNote[];
  stats: {
    ordersCount: number;
    activeOrdersCount: number;
    wishlistCount: number;
    addressesCount: number;
    remindersCount: number;
    diaryCount: number;
  };
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<{ ok: boolean; status: number; data: T | null; error?: string; code?: string }> {
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> | undefined),
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      credentials: 'include',
      headers,
    });
    const text = await res.text();
    const json = text ? (JSON.parse(text) as T & { error?: string; code?: string }) : null;
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        data: json,
        error: json?.error ?? `Request failed (${res.status})`,
        code: json?.code,
      };
    }
    return { ok: true, status: res.status, data: json };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      data: null,
      error: err instanceof Error ? err.message : 'Backend server unavailable.',
    };
  }
}

export const sunfloraApi = {
  health: () => apiRequest<ApiHealthResponse>('/health'),

  getProducts: (params?: { section?: string; q?: string; stemType?: string }) => {
    const sp = new URLSearchParams();
    if (params?.section) sp.set('section', params.section);
    if (params?.q) sp.set('q', params.q);
    if (params?.stemType) sp.set('stemType', params.stemType);
    const qs = sp.toString();
    return apiRequest<{ ok: boolean; total: number; products: StoreProduct[] }>(
      `/products${qs ? `?${qs}` : ''}`
    );
  },

  checkPincode: (pin: string) =>
    apiRequest<{
      ok: boolean;
      serviceable: boolean;
      city?: { id: string; name: string; state: string };
      zone?: {
        pincode: string;
        area: string;
        sameDay: boolean;
        eta: string;
        cutoff: string;
        deliveryFee: number;
        freeAbove: number;
      };
    }>(`/pincode/${encodeURIComponent(pin)}`),

  subscribeNewsletter: (email: string) =>
    apiRequest<{ ok: boolean; message: string; alreadySubscribed?: boolean }>('/newsletter', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  getCategories: () =>
    apiRequest<{
      ok: boolean;
      total: number;
      categories: Array<{ id: string; label: string; shortLabel: string; count: number; minPrice: number | null }>;
    }>('/categories'),

  getOccasions: () =>
    apiRequest<{
      ok: boolean;
      total: number;
      occasions: Array<{ id: string; label: string; note: string; count: number; minPrice: number | null }>;
    }>('/occasions'),

  getFaqs: () =>
    apiRequest<{ ok: boolean; total: number; faqs: Array<{ q: string; a: string }> }>('/faqs'),

  getJournal: () =>
    apiRequest<{
      ok: boolean;
      total: number;
      articles: Array<{
        id: string;
        title: string;
        readTime: string;
        category: string;
        excerpt: string;
        image: string;
        content: string[];
      }>;
    }>('/journal'),

  getReviews: () =>
    apiRequest<{
      ok: boolean;
      total: number;
      reviews: Array<{
        id: string;
        name: string;
        area: string;
        product: string;
        rating: number;
        text: string;
        date: string;
        verified?: boolean;
        adminReply?: string | null;
      }>;
    }>('/reviews'),

  submitReview: (
    payload: { name: string; area: string; product?: string; rating: number; text: string },
    token?: string | null
  ) =>
    apiRequest<{
      ok: boolean;
      review: { id: string; name: string; area: string; product: string; rating: number; text: string; createdAt: string };
    }>('/reviews', { method: 'POST', body: JSON.stringify(payload) }, token),

  submitContact: (payload: {
    name: string;
    email: string;
    phone?: string;
    topic?: string;
    message: string;
  }) =>
    apiRequest<{ ok: boolean; ticketId: string; message: string }>('/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  giftFinder: (payload: {
    occasion?: string;
    recipient?: string;
    budgetId?: string;
    colorId?: string;
    giftType?: string;
  }) =>
    apiRequest<{ ok: boolean; total: number; products: StoreProduct[] }>('/gift-finder', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getCities: () =>
    apiRequest<{ ok: boolean; cities: import('../data/storeData').CityConfig[] }>('/cities'),

  getCustomBouquets: (token?: string | null) =>
    apiRequest<{
      ok: boolean;
      bouquets: Array<{
        id: string;
        title: string;
        totalStems: number;
        estimatedTotal: number;
        createdAt: string;
      }>;
    }>('/bouquets/custom', {}, token),

  saveCustomBouquet: (
    payload: {
      title: string;
      stems: Array<{ flowerId: string; colorId: string; count: number }>;
      estimatedTotal: number;
    },
    token?: string | null
  ) =>
    apiRequest<{ ok: boolean; bouquet: { id: string } }>(
      '/bouquets/custom',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  // Authenticated User Endpoints
  getMe: (token: string) => apiRequest<MeDashboardSnapshot>('/me', {}, token),

  saveProfile: (payload: ProfilePayload, token: string) =>
    apiRequest<{ ok: boolean; message: string; profile: ProfilePayload }>(
      '/profile',
      { method: 'PUT', body: JSON.stringify(payload) },
      token
    ),

  createAddress: (payload: Omit<SavedAddress, 'id'>, token: string) =>
    apiRequest<{ ok: boolean; address: SavedAddress; addresses: SavedAddress[] }>(
      '/addresses',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  updateAddress: (id: string, payload: Omit<SavedAddress, 'id'>, token: string) =>
    apiRequest<{ ok: boolean; addresses: SavedAddress[] }>(
      `/addresses/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      token
    ),

  deleteAddress: (id: string, token: string) =>
    apiRequest<{ ok: boolean; addresses: SavedAddress[] }>(
      `/addresses/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token
    ),

  createReminder: (payload: Omit<GiftReminder, 'id'>, token: string) =>
    apiRequest<{ ok: boolean; reminder: GiftReminder; reminders: GiftReminder[] }>(
      '/reminders',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  updateReminder: (id: string, payload: Omit<GiftReminder, 'id'>, token: string) =>
    apiRequest<{ ok: boolean; reminders: GiftReminder[] }>(
      `/reminders/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      token
    ),

  deleteReminder: (id: string, token: string) =>
    apiRequest<{ ok: boolean; reminders: GiftReminder[] }>(
      `/reminders/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token
    ),

  toggleWishlist: (productId: string, token: string) =>
    apiRequest<{ ok: boolean; added: boolean; wishlist: string[] }>(
      '/wishlist/toggle',
      { method: 'POST', body: JSON.stringify({ productId }) },
      token
    ),

  // Real Payments & Verified Order Endpoints
  getPaymentConfig: () => apiRequest<PaymentConfigResponse>('/payments/config'),

  getOrderQuote: (payload: { items: CartItem[]; pincode: string; couponCode?: string }) =>
    apiRequest<OrderQuoteResponse>('/orders/quote', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  placeCodOrder: (payload: CheckoutOrderPayload, token?: string | null) =>
    apiRequest<{ ok: boolean; order: OrderRecord }>(
      '/orders/cod',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  createRazorpayOrder: (payload: CheckoutOrderPayload, token?: string | null) =>
    apiRequest<{
      ok: boolean;
      keyId: string;
      mode: 'live' | 'test';
      razorpayOrderId: string;
      amount: number;
      currency: string;
      orderId: string;
      order: OrderRecord;
    }>(
      '/payments/razorpay/create-order',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  verifyRazorpayPayment: (
    payload: {
      orderId: string;
      razorpay_order_id: string;
      razorpay_payment_id: string;
      razorpay_signature: string;
    },
    token?: string | null
  ) =>
    apiRequest<{ ok: boolean; verified: boolean; order: OrderRecord }>(
      '/payments/razorpay/verify',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  markPaymentFailed: (payload: { orderId: string; reason?: string }, token?: string | null) =>
    apiRequest<{ ok: boolean; order: OrderRecord }>(
      '/payments/razorpay/fail',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  getOrderInvoice: (orderId: string) =>
    apiRequest<{
      ok: boolean;
      invoice: {
        invoiceNumber: string;
        issuedAt: string;
        seller: { name: string; city: string; email: string; hours: string };
        orderId: string;
        recipientName: string;
        area: string;
        city: string;
        pincode: string;
        deliveryDate: string;
        deliverySlot: string;
        paymentMethod?: PaymentMethod;
        paymentStatus?: string;
        razorpayPaymentId?: string | null;
        items: CartItem[];
        subtotal: number;
        discount: number;
        deliveryFee: number;
        total: number;
        currency: string;
      };
    }>(`/orders/${encodeURIComponent(orderId.trim().toUpperCase())}/invoice`),

  updateOrderStage: (orderId: string, stageIndex: number) =>
    apiRequest<{ ok: boolean; order: OrderRecord }>(
      `/orders/${encodeURIComponent(orderId.trim().toUpperCase())}/status`,
      { method: 'PATCH', body: JSON.stringify({ stageIndex }) }
    ),

  getInventory: () =>
    apiRequest<{ ok: boolean; inventory: InventoryItemRecord[] }>('/inventory'),

  getCoupons: () =>
    apiRequest<{ ok: boolean; coupons: CouponRecord[] }>('/coupons'),

  getDeliverySlots: (pincode?: string) =>
    apiRequest<{ ok: boolean; slots: DeliverySlotRecord[] }>(
      pincode ? `/delivery-slots?pincode=${encodeURIComponent(pincode)}` : '/delivery-slots'
    ),

  getPayments: (token: string) =>
    apiRequest<{ ok: boolean; payments: PaymentRecord[] }>('/payments', {}, token),

  getNotifications: (token: string) =>
    apiRequest<{ ok: boolean; notifications: NotificationRecord[] }>('/notifications', {}, token),

  markNotificationRead: (id: string, token: string) =>
    apiRequest<{ ok: boolean; notification: NotificationRecord }>(
      `/notifications/${encodeURIComponent(id)}/read`,
      { method: 'POST' },
      token
    ),

  adminAuthMe: () =>
    apiRequest<{
      ok: boolean;
      configured: boolean;
      authenticated: boolean;
      admin: AdminSessionInfo | null;
    }>('/admin/auth/me'),

  adminAuthLogin: (email: string, password: string) =>
    apiRequest<{
      ok: boolean;
      admin: AdminSessionInfo;
    }>('/admin/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  adminAuthLogout: () =>
    apiRequest<{ ok: boolean }>('/admin/auth/logout', { method: 'POST' }),

  getAdminOverview: () =>
    apiRequest<{
      ok: boolean;
      stats: {
        productsCount: number;
        ordersCount: number;
        activeOrdersCount: number;
        codOrdersCount: number;
        paidOnlineCount: number;
        totalOrderValue: number;
        newsletterCount: number;
        contactsCount: number;
        reviewsCount: number;
      };
      products: StoreProduct[];
      cities: import('../data/storeData').CityConfig[];
      orders: OrderRecord[];
      contacts: Array<{
        ticketId: string;
        name: string;
        email: string;
        phone?: string;
        topic: string;
        message: string;
        createdAt: string;
        status: string;
      }>;
      payments?: PaymentRecord[];
      coupons?: CouponRecord[];
      deliverySlots?: DeliverySlotRecord[];
      inventory?: InventoryItemRecord[];
      users?: UserDirectoryRecord[];
      notifications?: NotificationRecord[];
      storage?: StorageStatusInfo;
    }>('/admin/overview'),

  adminGetUsers: () =>
    apiRequest<{ ok: boolean; users: UserDirectoryRecord[] }>('/admin/users'),

  adminGetPayments: () =>
    apiRequest<{ ok: boolean; payments: PaymentRecord[] }>('/admin/payments'),

  adminUpdateInventory: (productId: string, stockQty: number, reason = 'admin_restock') =>
    apiRequest<{ ok: boolean; item: InventoryItemRecord }>(
      `/admin/inventory/${encodeURIComponent(productId)}`,
      { method: 'PATCH', body: JSON.stringify({ stockQty, reason }) }
    ),

  adminUpsertCoupon: (payload: {
    code: string;
    type: 'percent' | 'flat';
    value: number;
    minOrder?: number;
    maxDiscount?: number;
    active?: boolean;
    description?: string;
  }) =>
    apiRequest<{ ok: boolean; coupons: CouponRecord[] }>('/admin/coupons', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  adminUpdateProduct: (
    id: string,
    patch: {
      price?: number;
      mrp?: number | null;
      available?: boolean;
      sameDayEligible?: boolean;
      isSeasonal?: boolean;
    }
  ) =>
    apiRequest<{ ok: boolean; product: StoreProduct }>(
      `/admin/products/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify(patch) }
    ),

  adminToggleZone: (pincode: string, sameDay?: boolean) =>
    apiRequest<{
      ok: boolean;
      pincode: string;
      sameDay: boolean;
      cities: import('../data/storeData').CityConfig[];
    }>(`/admin/zones/${encodeURIComponent(pincode)}`, {
      method: 'PATCH',
      body: JSON.stringify(sameDay === undefined ? {} : { sameDay }),
    }),

  adminUpdateAnnouncement: (text: string) =>
    apiRequest<{
      ok: boolean;
      text: string;
      cities: import('../data/storeData').CityConfig[];
    }>('/admin/announcement', {
      method: 'PATCH',
      body: JSON.stringify({ text }),
    }),

  adminReset: () =>
    apiRequest<{
      ok: boolean;
      products: StoreProduct[];
      cities: import('../data/storeData').CityConfig[];
    }>('/admin/reset', { method: 'POST' }),

  trackOrder: (orderId: string) =>
    apiRequest<{ ok: boolean; order: OrderRecord }>(
      `/orders/track/${encodeURIComponent(orderId.trim().toUpperCase())}`
    ),

  cancelOrder: (orderId: string, token: string) =>
    apiRequest<{ ok: boolean; order: OrderRecord; orders: OrderRecord[] }>(
      `/orders/${encodeURIComponent(orderId)}/cancel`,
      { method: 'POST' },
      token
    ),

  createDiaryNote: (
    payload: {
      bouquetTitle: string;
      recipientName?: string;
      senderName?: string;
      occasionTag: string;
      message: string;
    },
    token: string
  ) =>
    apiRequest<{ ok: boolean; note: DiaryNote; diary: DiaryNote[] }>(
      '/diary',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  deleteDiaryNote: (id: string, token: string) =>
    apiRequest<{ ok: boolean; diary: DiaryNote[] }>(
      `/diary/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token
    ),
};
