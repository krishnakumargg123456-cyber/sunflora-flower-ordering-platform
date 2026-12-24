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
  | 'orders'
  | 'track'
  | 'wishlist'
  | 'addresses'
  | 'profile'
  | 'reminders'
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
