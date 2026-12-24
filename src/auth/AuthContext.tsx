import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type {
  AuthActionResult,
  AuthUser,
  CommunicationPrefs,
  GiftReminder,
  RegisterPayload,
  SavedAddress,
} from './types';

export interface AuthContextValue {
  clerkConfigured: boolean;
  isLoaded: boolean;
  isSignedIn: boolean;
  user: AuthUser | null;
  pendingEmail: string;
  setPendingEmail: (email: string) => void;
  resetEmail: string;
  setResetEmail: (email: string) => void;
  returnTo: string | null;
  setReturnTo: (target: string | null) => void;
  addresses: SavedAddress[];
  reminders: GiftReminder[];

  // Auth actions
  signInWithPassword: (email: string, password: string) => Promise<AuthActionResult>;
  registerAccount: (payload: RegisterPayload) => Promise<AuthActionResult>;
  verifyEmailCode: (code: string) => Promise<AuthActionResult>;
  resendVerificationCode: () => Promise<AuthActionResult>;
  startGoogleAuth: (mode: 'login' | 'register') => Promise<AuthActionResult>;
  requestPasswordReset: (email: string) => Promise<AuthActionResult>;
  confirmPasswordReset: (code: string, newPassword: string) => Promise<AuthActionResult>;
  updateProfile: (patch: {
    fullName: string;
    mobile: string;
    dateOfBirth?: string;
    photoUrl?: string;
    prefs?: CommunicationPrefs;
  }) => Promise<AuthActionResult>;
  updatePassword: (currentPassword: string, newPassword: string) => Promise<AuthActionResult>;
  signOut: () => Promise<void>;

  // Customer data helpers (scoped per authenticated user ID)
  addAddress: (addr: Omit<SavedAddress, 'id'>) => void;
  updateAddress: (id: string, addr: Omit<SavedAddress, 'id'>) => void;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;

  addReminder: (rem: Omit<GiftReminder, 'id'>) => void;
  updateReminder: (id: string, rem: Omit<GiftReminder, 'id'>) => void;
  deleteReminder: (id: string) => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuthContext must be used inside ClerkAuthWrapper.');
  }
  return ctx;
}

export function useUserScopedData(userId: string | null) {
  const addrKey = userId ? `sunflora_addresses_${userId}` : null;
  const remKey = userId ? `sunflora_reminders_${userId}` : null;

  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [reminders, setReminders] = useState<GiftReminder[]>([]);

  useEffect(() => {
    if (!addrKey) {
      setAddresses([]);
      return;
    }
    try {
      const saved = localStorage.getItem(addrKey);
      setAddresses(saved ? (JSON.parse(saved) as SavedAddress[]) : []);
    } catch {
      setAddresses([]);
    }
  }, [addrKey]);

  useEffect(() => {
    if (!remKey) {
      setReminders([]);
      return;
    }
    try {
      const saved = localStorage.getItem(remKey);
      setReminders(saved ? (JSON.parse(saved) as GiftReminder[]) : []);
    } catch {
      setReminders([]);
    }
  }, [remKey]);

  useEffect(() => {
    if (!addrKey) return;
    try {
      localStorage.setItem(addrKey, JSON.stringify(addresses));
    } catch {
      // ignore storage quota errors
    }
  }, [addrKey, addresses]);

  useEffect(() => {
    if (!remKey) return;
    try {
      localStorage.setItem(remKey, JSON.stringify(reminders));
    } catch {
      // ignore storage quota errors
    }
  }, [remKey, reminders]);

  const addAddress = useCallback((addr: Omit<SavedAddress, 'id'>) => {
    setAddresses((prev) => {
      const id = `addr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const isDefault = prev.length === 0 ? true : Boolean(addr.isDefault);
      const nextBase = isDefault ? prev.map((a) => ({ ...a, isDefault: false })) : prev;
      return [{ ...addr, id, isDefault }, ...nextBase];
    });
  }, []);

  const updateAddress = useCallback((id: string, addr: Omit<SavedAddress, 'id'>) => {
    setAddresses((prev) =>
      prev.map((a) => {
        if (a.id === id) return { ...addr, id };
        if (addr.isDefault) return { ...a, isDefault: false };
        return a;
      })
    );
  }, []);

  const deleteAddress = useCallback((id: string) => {
    setAddresses((prev) => {
      const filtered = prev.filter((a) => a.id !== id);
      if (filtered.length > 0 && !filtered.some((a) => a.isDefault)) {
        filtered[0] = { ...filtered[0], isDefault: true };
      }
      return filtered;
    });
  }, []);

  const setDefaultAddress = useCallback((id: string) => {
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
  }, []);

  const addReminder = useCallback((rem: Omit<GiftReminder, 'id'>) => {
    setReminders((prev) => [
      { ...rem, id: `rem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` },
      ...prev,
    ]);
  }, []);

  const updateReminder = useCallback((id: string, rem: Omit<GiftReminder, 'id'>) => {
    setReminders((prev) => prev.map((r) => (r.id === id ? { ...rem, id } : r)));
  }, []);

  const deleteReminder = useCallback((id: string) => {
    setReminders((prev) => prev.filter((r) => r.id !== id));
  }, []);

  return useMemo(
    () => ({
      addresses,
      reminders,
      addAddress,
      updateAddress,
      deleteAddress,
      setDefaultAddress,
      addReminder,
      updateReminder,
      deleteReminder,
    }),
    [
      addresses,
      reminders,
      addAddress,
      updateAddress,
      deleteAddress,
      setDefaultAddress,
      addReminder,
      updateReminder,
      deleteReminder,
    ]
  );
}

export const CLERK_UNCONFIGURED_MSG =
  'Account sign-in is not yet enabled in this preview. Please try again shortly or continue browsing SUNFLORA as a guest.';

export function UnconfiguredAuthProvider({ children }: { children: ReactNode }) {
  const [pendingEmail, setPendingEmail] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [returnTo, setReturnTo] = useState<string | null>(null);
  const scoped = useUserScopedData(null);

  const notConfiguredResult = useCallback(
    (): AuthActionResult => ({
      ok: false,
      errorCode: 'clerk_not_configured',
      message: CLERK_UNCONFIGURED_MSG,
    }),
    []
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      clerkConfigured: false,
      isLoaded: true,
      isSignedIn: false,
      user: null,
      pendingEmail,
      setPendingEmail,
      resetEmail,
      setResetEmail,
      returnTo,
      setReturnTo,
      ...scoped,
      signInWithPassword: async () => notConfiguredResult(),
      registerAccount: async () => notConfiguredResult(),
      verifyEmailCode: async () => notConfiguredResult(),
      resendVerificationCode: async () => notConfiguredResult(),
      startGoogleAuth: async () => ({
        ok: false,
        errorCode: 'clerk_not_configured',
        message:
          'Google sign-in is not yet enabled in this preview. Please continue browsing as a guest or try again once account access is active.',
      }),
      requestPasswordReset: async () => notConfiguredResult(),
      confirmPasswordReset: async () => notConfiguredResult(),
      updateProfile: async () => notConfiguredResult(),
      updatePassword: async () => notConfiguredResult(),
      signOut: async () => undefined,
    }),
    [pendingEmail, resetEmail, returnTo, scoped, notConfiguredResult]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
