import type {
  CommunicationPrefs,
  DiaryNote,
  GiftReminder,
  SavedAddress,
} from '../auth/types';
import type { DemoOrderRecord, StoreProduct } from '../data/storeData';

const API_BASE = '/api';

export interface ApiHealthResponse {
  ok: boolean;
  service: string;
  version: string;
  city: string;
  productsCount: number;
  clerkConfigured: boolean;
  clerkBackendReady: boolean;
  geminiConfigured: boolean;
  timestamp: string;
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
  orders: Array<DemoOrderRecord & { cancelled?: boolean }>;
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
): Promise<{ ok: boolean; status: number; data: T | null; error?: string }> {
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
      headers,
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
    apiRequest<{ ok: boolean; message: string }>('/newsletter', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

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

  createOrder: (order: DemoOrderRecord, token: string) =>
    apiRequest<{ ok: boolean; order: DemoOrderRecord; orders: DemoOrderRecord[] }>(
      '/orders',
      { method: 'POST', body: JSON.stringify(order) },
      token
    ),

  cancelOrder: (orderId: string, token: string) =>
    apiRequest<{ ok: boolean; orders: DemoOrderRecord[] }>(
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
