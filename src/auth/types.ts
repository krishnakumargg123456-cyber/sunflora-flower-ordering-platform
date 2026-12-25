export type AuthRoute =
  | null
  | 'login'
  | 'register'
  | 'forgot-password'
  | 'reset-password'
  | 'verify-email'
  | 'verify-status'
  | 'auth-success'
  | 'account';

export type AccountTab =
  | 'overview'
  | 'profile'
  | 'orders'
  | 'track'
  | 'wishlist'
  | 'addresses'
  | 'reminders'
  | 'diary'
  | 'notifications'
  | 'security';

export type UserRole = 'customer' | 'seller' | 'delivery_partner' | 'admin';

export interface CommunicationPrefs {
  orderUpdates: boolean;
  seasonalOffers: boolean;
  giftReminders: boolean;
}

export interface AuthUser {
  id: string;
  fullName: string;
  firstName: string;
  lastName: string;
  email: string;
  emailVerified: boolean;
  phone: string;
  photoUrl?: string;
  dateOfBirth?: string;
  anniversaryDate?: string;
  city?: string;
  pincode?: string;
  bio?: string;
  favoriteFlower?: string;
  defaultDeliveryNote?: string;
  hasGoogleConnected?: boolean;
  hasPassword?: boolean;
  authProviderLabel?: string;
  role: UserRole;
  createdAt: string;
  lastSignInAt?: string;
  prefs: CommunicationPrefs;
}

export interface SavedAddress {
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

export interface GiftReminder {
  id: string;
  title: string;
  occasion: 'Birthday' | 'Anniversary' | 'Wedding' | 'Other';
  date: string;
  recipientName?: string;
  notes?: string;
  channel: 'Email' | 'SMS' | 'In-app';
}

export interface DiaryNote {
  id: string;
  bouquetTitle: string;
  recipientName?: string;
  senderName?: string;
  occasionTag: string;
  message: string;
  createdAt: string;
}

export interface AuthActionResult {
  ok: boolean;
  message?: string;
  requiresVerification?: boolean;
  nextRoute?: AuthRoute;
  errorCode?: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  mobile: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
}

export interface ProfileUpdatePayload {
  fullName: string;
  mobile: string;
  dateOfBirth?: string;
  anniversaryDate?: string;
  city?: string;
  pincode?: string;
  bio?: string;
  favoriteFlower?: string;
  defaultDeliveryNote?: string;
  photoUrl?: string;
  prefs?: CommunicationPrefs;
}

export interface PasswordStrengthInfo {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Too short' | 'Weak' | 'Fair' | 'Strong' | 'Very strong';
  colorClass: string;
  barWidthPct: number;
  checks: {
    minLength: boolean;
    hasUpper: boolean;
    hasLower: boolean;
    hasNumber: boolean;
    hasSymbol: boolean;
  };
}
