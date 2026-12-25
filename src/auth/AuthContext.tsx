import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type {
  AuthActionResult,
  AuthUser,
  DiaryNote,
  GiftReminder,
  ProfileUpdatePayload,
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
  pendingFeatureLabel: string | null;
  setPendingFeatureLabel: (label: string | null) => void;
  backendConnected: boolean;
  setBackendConnected: (connected: boolean) => void;
  addresses: SavedAddress[];
  setAddressesDirect: (next: SavedAddress[]) => void;
  reminders: GiftReminder[];
  setRemindersDirect: (next: GiftReminder[]) => void;
  diaryNotes: DiaryNote[];
  setDiaryNotesDirect: (next: DiaryNote[]) => void;

  // Token helper for backend REST API calls
  getApiToken: () => Promise<string | null>;

  // Auth actions
  signInWithPassword: (email: string, password: string) => Promise<AuthActionResult>;
  registerAccount: (payload: RegisterPayload) => Promise<AuthActionResult>;
  verifyEmailCode: (code: string) => Promise<AuthActionResult>;
  resendVerificationCode: () => Promise<AuthActionResult>;
  startGoogleAuth: (mode: 'login' | 'register') => Promise<AuthActionResult>;
  requestPasswordReset: (email: string) => Promise<AuthActionResult>;
  confirmPasswordReset: (code: string, newPassword: string) => Promise<AuthActionResult>;
  updateProfile: (patch: ProfileUpdatePayload) => Promise<AuthActionResult>;
  updateProfilePhoto: (file: File) => Promise<AuthActionResult>;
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

  addDiaryNote: (note: Omit<DiaryNote, 'id' | 'createdAt'>) => void;
  deleteDiaryNote: (id: string) => void;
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
  const diaryKey = userId ? `sunflora_diary_${userId}` : null;

  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [reminders, setReminders] = useState<GiftReminder[]>([]);
  const [diaryNotes, setDiaryNotes] = useState<DiaryNote[]>([]);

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
    if (!diaryKey) {
      setDiaryNotes([]);
      return;
    }
    try {
      const saved = localStorage.getItem(diaryKey);
      setDiaryNotes(saved ? (JSON.parse(saved) as DiaryNote[]) : []);
    } catch {
      setDiaryNotes([]);
    }
  }, [diaryKey]);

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

  useEffect(() => {
    if (!diaryKey) return;
    try {
      localStorage.setItem(diaryKey, JSON.stringify(diaryNotes));
    } catch {
      // ignore storage quota errors
    }
  }, [diaryKey, diaryNotes]);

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

  const addDiaryNote = useCallback((note: Omit<DiaryNote, 'id' | 'createdAt'>) => {
    setDiaryNotes((prev) => [
      {
        ...note,
        id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
  }, []);

  const deleteDiaryNote = useCallback((id: string) => {
    setDiaryNotes((prev) => prev.filter((n) => n.id !== id));
  }, []);

  return useMemo(
    () => ({
      addresses,
      setAddressesDirect: setAddresses,
      reminders,
      setRemindersDirect: setReminders,
      diaryNotes,
      setDiaryNotesDirect: setDiaryNotes,
      addAddress,
      updateAddress,
      deleteAddress,
      setDefaultAddress,
      addReminder,
      updateReminder,
      deleteReminder,
      addDiaryNote,
      deleteDiaryNote,
    }),
    [
      addresses,
      reminders,
      diaryNotes,
      addAddress,
      updateAddress,
      deleteAddress,
      setDefaultAddress,
      addReminder,
      updateReminder,
      deleteReminder,
      addDiaryNote,
      deleteDiaryNote,
    ]
  );
}

export const CLERK_UNCONFIGURED_MSG =
  'Account sign-in is not yet enabled in this preview. Please add your Clerk publishable key inside .env.';

export function UnconfiguredAuthProvider({ children }: { children: ReactNode }) {
  const [pendingEmail, setPendingEmail] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [returnTo, setReturnTo] = useState<string | null>(null);
  const [pendingFeatureLabel, setPendingFeatureLabel] = useState<string | null>(null);
  const [backendConnected, setBackendConnected] = useState(false);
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
      pendingFeatureLabel,
      setPendingFeatureLabel,
      backendConnected,
      setBackendConnected,
      ...scoped,
      getApiToken: async () => null,
      signInWithPassword: async () => notConfiguredResult(),
      registerAccount: async () => notConfiguredResult(),
      verifyEmailCode: async () => notConfiguredResult(),
      resendVerificationCode: async () => notConfiguredResult(),
      startGoogleAuth: async () => ({
        ok: false,
        errorCode: 'clerk_not_configured',
        message: 'Google sign-in requires VITE_CLERK_PUBLISHABLE_KEY in .env.',
      }),
      requestPasswordReset: async () => notConfiguredResult(),
      confirmPasswordReset: async () => notConfiguredResult(),
      updateProfile: async () => notConfiguredResult(),
      updateProfilePhoto: async () => notConfiguredResult(),
      updatePassword: async () => notConfiguredResult(),
      signOut: async () => undefined,
    }),
    [
      pendingEmail,
      resetEmail,
      returnTo,
      pendingFeatureLabel,
      backendConnected,
      scoped,
      notConfiguredResult,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
