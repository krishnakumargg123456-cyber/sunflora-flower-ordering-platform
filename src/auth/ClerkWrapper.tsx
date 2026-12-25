import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  ClerkProvider,
  useAuth,
  useClerk,
  useSignIn,
  useSignUp,
  useUser,
} from '@clerk/react';
import {
  AuthContext,
  UnconfiguredAuthProvider,
  useUserScopedData,
  type AuthContextValue,
} from './AuthContext';
import { sunfloraApi } from '../lib/api';
import type {
  AuthActionResult,
  AuthUser,
  CommunicationPrefs,
  ProfileUpdatePayload,
  RegisterPayload,
  UserRole,
} from './types';

function readClerkPublishableKey(): string {
  const raw = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  return /^pk_(test|live)_[A-Za-z0-9+/=_-]+$/.test(trimmed) ? trimmed : '';
}

function getClerkErrorMessage(err: unknown, fallback: string): string {
  if (err && typeof err === 'object') {
    const rec = err as {
      longMessage?: string;
      message?: string;
      errors?: Array<{ longMessage?: string; message?: string }>;
    };
    if (typeof rec.longMessage === 'string' && rec.longMessage.trim()) return rec.longMessage;
    const first = rec.errors?.[0];
    if (first?.longMessage) return first.longMessage;
    if (first?.message) return first.message;
    if (typeof rec.message === 'string' && rec.message.trim()) return rec.message;
  }
  return fallback;
}

function safeRoleFromPublicMetadata(value: unknown): UserRole {
  if (
    value === 'admin' ||
    value === 'seller' ||
    value === 'delivery_partner' ||
    value === 'customer'
  ) {
    return value;
  }
  return 'customer';
}

function ClerkAuthBridge({ children }: { children: ReactNode }) {
  const { isLoaded: userLoaded, isSignedIn, user: clerkUser } = useUser();
  const { getToken } = useAuth();
  const { signIn } = useSignIn();
  const { signUp } = useSignUp();
  const clerk = useClerk();

  const [pendingEmail, setPendingEmail] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [returnTo, setReturnTo] = useState<string | null>(null);
  const [pendingFeatureLabel, setPendingFeatureLabel] = useState<string | null>(null);
  const [backendConnected, setBackendConnected] = useState(false);

  const getApiToken = useCallback(async (): Promise<string | null> => {
    if (!isSignedIn) return null;
    try {
      return (await getToken()) ?? null;
    } catch {
      return null;
    }
  }, [getToken, isSignedIn]);

  // Check API health once on boot
  useEffect(() => {
    let active = true;
    sunfloraApi.health().then((res) => {
      if (active) setBackendConnected(res.ok);
    });
    return () => {
      active = false;
    };
  }, []);

  const mappedUser = useMemo<AuthUser | null>(() => {
    if (!clerkUser) return null;
    const primaryEmail = clerkUser.primaryEmailAddress;
    const meta = (clerkUser.unsafeMetadata ?? {}) as {
      phone?: string;
      dateOfBirth?: string;
      anniversaryDate?: string;
      city?: string;
      pincode?: string;
      bio?: string;
      favoriteFlower?: string;
      defaultDeliveryNote?: string;
      prefs?: Partial<CommunicationPrefs>;
    };
    const pubMeta = (clerkUser.publicMetadata ?? {}) as { role?: unknown };
    const fullName =
      clerkUser.fullName ||
      [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ') ||
      primaryEmail?.emailAddress?.split('@')[0] ||
      'SUNFLORA Guest';

    const externalAccounts = clerkUser.externalAccounts ?? [];
    const hasGoogleConnected = externalAccounts.some((acc) =>
      String(acc.provider).toLowerCase().includes('google')
    );

    return {
      id: clerkUser.id,
      fullName,
      firstName: clerkUser.firstName || fullName.split(' ')[0] || 'Guest',
      lastName: clerkUser.lastName || fullName.split(' ').slice(1).join(' '),
      email: primaryEmail?.emailAddress ?? '',
      emailVerified: primaryEmail?.verification?.status === 'verified',
      phone: meta.phone || clerkUser.primaryPhoneNumber?.phoneNumber || '',
      photoUrl: clerkUser.imageUrl || undefined,
      dateOfBirth: meta.dateOfBirth || '',
      anniversaryDate: meta.anniversaryDate || '',
      city: meta.city || 'Mathura',
      pincode: meta.pincode || '281001',
      bio: meta.bio || '',
      favoriteFlower: meta.favoriteFlower || 'Garden Roses',
      defaultDeliveryNote: meta.defaultDeliveryNote || '',
      hasGoogleConnected,
      hasPassword: Boolean(clerkUser.passwordEnabled),
      authProviderLabel: hasGoogleConnected
        ? clerkUser.passwordEnabled
          ? 'Google & Email'
          : 'Google Account'
        : 'Email & Password',
      role: safeRoleFromPublicMetadata(pubMeta.role),
      createdAt: clerkUser.createdAt ? clerkUser.createdAt.toISOString() : new Date().toISOString(),
      lastSignInAt: clerkUser.lastSignInAt ? clerkUser.lastSignInAt.toISOString() : undefined,
      prefs: {
        orderUpdates: meta.prefs?.orderUpdates ?? true,
        seasonalOffers: meta.prefs?.seasonalOffers ?? true,
        giftReminders: meta.prefs?.giftReminders ?? false,
      },
    };
  }, [clerkUser]);

  const scoped = useUserScopedData(mappedUser?.id ?? null);

  // Hydrate scoped data from SUNFLORA Express backend when signed in
  useEffect(() => {
    if (!userLoaded || !isSignedIn || !mappedUser?.id) return;
    let cancelled = false;
    (async () => {
      const token = await getApiToken();
      if (!token || cancelled) return;
      const res = await sunfloraApi.getMe(token);
      if (!res.ok || !res.data || cancelled) return;
      setBackendConnected(true);
      if (res.data.addresses.length > 0) {
        scoped.setAddressesDirect(res.data.addresses);
      }
      if (res.data.reminders.length > 0) {
        scoped.setRemindersDirect(res.data.reminders);
      }
      if (res.data.diary.length > 0) {
        scoped.setDiaryNotesDirect(res.data.diary);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userLoaded, isSignedIn, mappedUser?.id]);

  // Wrap address/reminder/diary mutations to also sync with backend REST API
  const addAddress = useCallback(
    (addr: Parameters<typeof scoped.addAddress>[0]) => {
      scoped.addAddress(addr);
      void getApiToken().then((token) => {
        if (!token) return;
        sunfloraApi.createAddress(addr, token).then((res) => {
          if (res.ok && res.data?.addresses) scoped.setAddressesDirect(res.data.addresses);
        });
      });
    },
    [scoped, getApiToken]
  );

  const updateAddress = useCallback(
    (id: string, addr: Parameters<typeof scoped.updateAddress>[1]) => {
      scoped.updateAddress(id, addr);
      void getApiToken().then((token) => {
        if (!token) return;
        sunfloraApi.updateAddress(id, addr, token).then((res) => {
          if (res.ok && res.data?.addresses) scoped.setAddressesDirect(res.data.addresses);
        });
      });
    },
    [scoped, getApiToken]
  );

  const deleteAddress = useCallback(
    (id: string) => {
      scoped.deleteAddress(id);
      void getApiToken().then((token) => {
        if (!token) return;
        sunfloraApi.deleteAddress(id, token);
      });
    },
    [scoped, getApiToken]
  );

  const setDefaultAddress = useCallback(
    (id: string) => {
      scoped.setDefaultAddress(id);
      const target = scoped.addresses.find((a) => a.id === id);
      if (target) {
        void getApiToken().then((token) => {
          if (!token) return;
          sunfloraApi.updateAddress(id, { ...target, isDefault: true }, token);
        });
      }
    },
    [scoped, getApiToken]
  );

  const addReminder = useCallback(
    (rem: Parameters<typeof scoped.addReminder>[0]) => {
      scoped.addReminder(rem);
      void getApiToken().then((token) => {
        if (!token) return;
        sunfloraApi.createReminder(rem, token).then((res) => {
          if (res.ok && res.data?.reminders) scoped.setRemindersDirect(res.data.reminders);
        });
      });
    },
    [scoped, getApiToken]
  );

  const updateReminder = useCallback(
    (id: string, rem: Parameters<typeof scoped.updateReminder>[1]) => {
      scoped.updateReminder(id, rem);
      void getApiToken().then((token) => {
        if (!token) return;
        sunfloraApi.updateReminder(id, rem, token).then((res) => {
          if (res.ok && res.data?.reminders) scoped.setRemindersDirect(res.data.reminders);
        });
      });
    },
    [scoped, getApiToken]
  );

  const deleteReminder = useCallback(
    (id: string) => {
      scoped.deleteReminder(id);
      void getApiToken().then((token) => {
        if (!token) return;
        sunfloraApi.deleteReminder(id, token);
      });
    },
    [scoped, getApiToken]
  );

  const addDiaryNote = useCallback(
    (note: Parameters<typeof scoped.addDiaryNote>[0]) => {
      scoped.addDiaryNote(note);
      void getApiToken().then((token) => {
        if (!token) return;
        sunfloraApi.createDiaryNote(note, token).then((res) => {
          if (res.ok && res.data?.diary) scoped.setDiaryNotesDirect(res.data.diary);
        });
      });
    },
    [scoped, getApiToken]
  );

  const deleteDiaryNote = useCallback(
    (id: string) => {
      scoped.deleteDiaryNote(id);
      void getApiToken().then((token) => {
        if (!token) return;
        sunfloraApi.deleteDiaryNote(id, token);
      });
    },
    [scoped, getApiToken]
  );

  const signInWithPassword = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      try {
        const { error } = await signIn.password({
          emailAddress: email.trim(),
          password,
        });
        if (error) {
          return {
            ok: false,
            message: getClerkErrorMessage(
              error,
              'We could not sign you in. Please check your email and password.'
            ),
          };
        }

        if (signIn.status === 'complete') {
          const { error: finError } = await signIn.finalize();
          if (finError) {
            return {
              ok: false,
              message: getClerkErrorMessage(finError, 'Could not complete your sign-in session.'),
            };
          }
          try {
            sessionStorage.setItem('sunflora_just_signed_in', 'Welcome back to your SUNFLORA dashboard.');
          } catch {
            // ignore
          }
          return { ok: true, nextRoute: 'account' };
        }

        if (signIn.status === 'needs_second_factor' || signIn.status === 'needs_client_trust') {
          return {
            ok: false,
            message: 'Additional verification is required to complete sign-in on this device.',
          };
        }

        return {
          ok: false,
          message: 'We could not complete sign-in. Please verify your details and try again.',
        };
      } catch (err) {
        return {
          ok: false,
          message: getClerkErrorMessage(
            err,
            'We could not sign you in. Please check your email and password.'
          ),
        };
      }
    },
    [signIn]
  );

  const registerAccount = useCallback(
    async (payload: RegisterPayload): Promise<AuthActionResult> => {
      try {
        const parts = payload.fullName.trim().split(/\s+/);
        const firstName = parts[0] ?? '';
        const lastName = parts.slice(1).join(' ');

        const { error } = await signUp.password({
          firstName,
          lastName,
          emailAddress: payload.email.trim(),
          password: payload.password,
          unsafeMetadata: {
            phone: `+91 ${payload.mobile}`,
            city: 'Mathura',
            pincode: '281001',
            favoriteFlower: 'Garden Roses',
            acceptedTermsAt: new Date().toISOString(),
            prefs: {
              orderUpdates: true,
              seasonalOffers: true,
              giftReminders: false,
            },
          },
        });

        if (error) {
          return {
            ok: false,
            message: getClerkErrorMessage(
              error,
              'We could not create your account right now. Please check your details.'
            ),
          };
        }

        if (signUp.status === 'complete') {
          const { error: finError } = await signUp.finalize();
          if (finError) {
            return {
              ok: false,
              message: getClerkErrorMessage(finError, 'Could not finish creating your session.'),
            };
          }
          try {
            sessionStorage.setItem('sunflora_just_signed_in', 'Your SUNFLORA account is ready — personalise your profile anytime.');
          } catch {
            // ignore
          }
          return { ok: true, nextRoute: 'account' };
        }

        const { error: sendError } = await signUp.verifications.sendEmailCode();
        if (sendError) {
          return {
            ok: false,
            message: getClerkErrorMessage(
              sendError,
              'Account created, but we could not send the verification code. Please try resending.'
            ),
          };
        }

        setPendingEmail(payload.email.trim());
        return {
          ok: true,
          requiresVerification: true,
          nextRoute: 'verify-email',
          message: 'Verification code sent to your email address.',
        };
      } catch (err) {
        return {
          ok: false,
          message: getClerkErrorMessage(
            err,
            'We could not create your account right now. Please check your details.'
          ),
        };
      }
    },
    [signUp]
  );

  const verifyEmailCode = useCallback(
    async (code: string): Promise<AuthActionResult> => {
      try {
        const { error } = await signUp.verifications.verifyEmailCode({
          code: code.trim(),
        });
        if (error) {
          return {
            ok: false,
            message: getClerkErrorMessage(
              error,
              'That verification code is invalid or expired. Please request a new one.'
            ),
          };
        }

        if (signUp.status === 'complete') {
          const { error: finError } = await signUp.finalize();
          if (finError) {
            return {
              ok: false,
              message: getClerkErrorMessage(finError, 'Could not activate your session.'),
            };
          }
          try {
            sessionStorage.setItem('sunflora_just_signed_in', 'Email verified — welcome to your SUNFLORA personal dashboard.');
          } catch {
            // ignore
          }
          return { ok: true, nextRoute: 'account' };
        }

        return {
          ok: false,
          message: 'Verification is not complete yet. Please check your code.',
        };
      } catch (err) {
        return {
          ok: false,
          message: getClerkErrorMessage(
            err,
            'That verification code is invalid or expired. Please request a new one.'
          ),
        };
      }
    },
    [signUp]
  );

  const resendVerificationCode = useCallback(async (): Promise<AuthActionResult> => {
    try {
      const { error } = await signUp.verifications.sendEmailCode();
      if (error) {
        return {
          ok: false,
          message: getClerkErrorMessage(error, 'Could not resend verification email right now.'),
        };
      }
      return { ok: true, message: 'A fresh verification code has been sent to your email.' };
    } catch (err) {
      return {
        ok: false,
        message: getClerkErrorMessage(err, 'Could not resend verification email right now.'),
      };
    }
  }, [signUp]);

  const startGoogleAuth = useCallback(
    async (mode: 'login' | 'register'): Promise<AuthActionResult> => {
      const origin = window.location.origin;
      const redirectCallbackUrl = `${origin}/#sso-callback`;
      const redirectUrl = `${origin}/#account`;

      try {
        sessionStorage.setItem(
          'sunflora_just_signed_in',
          'Signed in with Google — welcome to your SUNFLORA dashboard!'
        );
      } catch {
        // ignore
      }

      try {
        const { error } =
          mode === 'register'
            ? await signUp.sso({
                strategy: 'oauth_google',
                redirectUrl,
                redirectCallbackUrl,
              })
            : await signIn.sso({
                strategy: 'oauth_google',
                redirectUrl,
                redirectCallbackUrl,
              });

        if (error) {
          return {
            ok: false,
            message: getClerkErrorMessage(
              error,
              'Google sign-in could not be started. Verify Google OAuth is enabled in your Clerk dashboard.'
            ),
          };
        }
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          message: getClerkErrorMessage(
            err,
            'Google sign-in could not be started. Verify Google OAuth is enabled in your Clerk dashboard.'
          ),
        };
      }
    },
    [signIn, signUp]
  );

  const requestPasswordReset = useCallback(
    async (email: string): Promise<AuthActionResult> => {
      try {
        const { error: createErr } = await signIn.create({
          identifier: email.trim(),
        });
        if (createErr) {
          return {
            ok: false,
            message: getClerkErrorMessage(
              createErr,
              'We could not start password recovery for that email address.'
            ),
          };
        }

        const { error: sendErr } = await signIn.resetPasswordEmailCode.sendCode();
        if (sendErr) {
          return {
            ok: false,
            message: getClerkErrorMessage(
              sendErr,
              'We could not send a password reset code to that email address.'
            ),
          };
        }

        setResetEmail(email.trim());
        return {
          ok: true,
          nextRoute: 'reset-password',
          message: 'A password reset code has been sent to your registered email.',
        };
      } catch (err) {
        return {
          ok: false,
          message: getClerkErrorMessage(
            err,
            'We could not start password recovery for that email address.'
          ),
        };
      }
    },
    [signIn]
  );

  const confirmPasswordReset = useCallback(
    async (code: string, newPassword: string): Promise<AuthActionResult> => {
      try {
        const { error: verifyErr } = await signIn.resetPasswordEmailCode.verifyCode({
          code: code.trim(),
        });
        if (verifyErr) {
          return {
            ok: false,
            message: getClerkErrorMessage(
              verifyErr,
              'The reset code appears invalid or expired. Please request a new code.'
            ),
          };
        }

        const { error: submitErr } = await signIn.resetPasswordEmailCode.submitPassword({
          password: newPassword,
          signOutOfOtherSessions: true,
        });
        if (submitErr) {
          return {
            ok: false,
            message: getClerkErrorMessage(
              submitErr,
              'Could not save your new password. Please choose a stronger password.'
            ),
          };
        }

        if (signIn.status === 'complete') {
          const { error: finErr } = await signIn.finalize();
          if (finErr) {
            return {
              ok: false,
              message: getClerkErrorMessage(finErr, 'Password updated, please sign in again.'),
            };
          }
          return {
            ok: true,
            nextRoute: 'account',
            message: 'Your password has been updated and you are signed in.',
          };
        }

        return {
          ok: false,
          message: 'Additional verification is required to reset your password.',
        };
      } catch (err) {
        return {
          ok: false,
          message: getClerkErrorMessage(
            err,
            'The reset code appears invalid or expired. Please request a new code.'
          ),
        };
      }
    },
    [signIn]
  );

  const updateProfile = useCallback(
    async (patch: ProfileUpdatePayload): Promise<AuthActionResult> => {
      if (!clerkUser) return { ok: false, message: 'Please sign in to update your profile.' };
      try {
        const parts = patch.fullName.trim().split(/\s+/);
        const existingMeta = (clerkUser.unsafeMetadata ?? {}) as Record<string, unknown>;
        const cleanMobile = patch.mobile.replace(/[^\d]/g, '').replace(/^91/, '');
        const phoneStr = cleanMobile ? `+91 ${cleanMobile}` : '';

        await clerkUser.update({
          firstName: parts[0] ?? '',
          lastName: parts.slice(1).join(' '),
          unsafeMetadata: {
            ...existingMeta,
            phone: phoneStr,
            dateOfBirth: patch.dateOfBirth ?? existingMeta.dateOfBirth ?? '',
            anniversaryDate: patch.anniversaryDate ?? existingMeta.anniversaryDate ?? '',
            city: patch.city ?? existingMeta.city ?? 'Mathura',
            pincode: patch.pincode ?? existingMeta.pincode ?? '281001',
            bio: patch.bio ?? existingMeta.bio ?? '',
            favoriteFlower: patch.favoriteFlower ?? existingMeta.favoriteFlower ?? 'Garden Roses',
            defaultDeliveryNote:
              patch.defaultDeliveryNote ?? existingMeta.defaultDeliveryNote ?? '',
            prefs: patch.prefs ?? existingMeta.prefs,
          },
        });
        await clerkUser.reload();

        // Sync to SUNFLORA Express backend API in parallel
        const token = await getApiToken();
        let backendMsg = '';
        if (token) {
          const apiRes = await sunfloraApi.saveProfile(
            {
              fullName: patch.fullName.trim(),
              email: clerkUser.primaryEmailAddress?.emailAddress ?? '',
              phone: phoneStr,
              photoUrl: clerkUser.imageUrl ?? '',
              dateOfBirth: patch.dateOfBirth,
              anniversaryDate: patch.anniversaryDate,
              city: patch.city,
              pincode: patch.pincode,
              bio: patch.bio,
              favoriteFlower: patch.favoriteFlower,
              defaultDeliveryNote: patch.defaultDeliveryNote,
              prefs: patch.prefs,
            },
            token
          );
          if (apiRes.ok) {
            setBackendConnected(true);
            backendMsg = ' & synced to server';
          }
        }

        return { ok: true, message: `Profile changes saved${backendMsg}.` };
      } catch (err) {
        return {
          ok: false,
          message: getClerkErrorMessage(err, 'Could not update your profile right now.'),
        };
      }
    },
    [clerkUser, getApiToken]
  );

  const updateProfilePhoto = useCallback(
    async (file: File): Promise<AuthActionResult> => {
      if (!clerkUser) return { ok: false, message: 'Please sign in first.' };
      if (!file.type.startsWith('image/')) {
        return { ok: false, message: 'Please pick a valid image file (JPG, PNG, or WebP).' };
      }
      if (file.size > 5 * 1024 * 1024) {
        return { ok: false, message: 'Please choose an image smaller than 5 MB.' };
      }
      try {
        await clerkUser.setProfileImage({ file });
        await clerkUser.reload();
        return { ok: true, message: 'Profile photo updated!' };
      } catch (err) {
        return {
          ok: false,
          message: getClerkErrorMessage(err, 'Could not upload profile photo right now.'),
        };
      }
    },
    [clerkUser]
  );

  const updatePassword = useCallback(
    async (currentPassword: string, newPassword: string): Promise<AuthActionResult> => {
      if (!clerkUser) return { ok: false, message: 'Please sign in first.' };
      try {
        await clerkUser.updatePassword({
          currentPassword,
          newPassword,
          signOutOfOtherSessions: true,
        });
        return {
          ok: true,
          message: 'Password updated successfully. Other active sessions were signed out.',
        };
      } catch (err) {
        return {
          ok: false,
          message: getClerkErrorMessage(
            err,
            'Could not update password. Please verify your current password.'
          ),
        };
      }
    },
    [clerkUser]
  );

  const signOut = useCallback(async () => {
    setPendingFeatureLabel(null);
    setReturnTo(null);
    await clerk.signOut();
  }, [clerk]);

  const value = useMemo<AuthContextValue>(
    () => ({
      clerkConfigured: true,
      isLoaded: userLoaded,
      isSignedIn: Boolean(isSignedIn),
      user: mappedUser,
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
      addAddress,
      updateAddress,
      deleteAddress,
      setDefaultAddress,
      addReminder,
      updateReminder,
      deleteReminder,
      addDiaryNote,
      deleteDiaryNote,
      getApiToken,
      signInWithPassword,
      registerAccount,
      verifyEmailCode,
      resendVerificationCode,
      startGoogleAuth,
      requestPasswordReset,
      confirmPasswordReset,
      updateProfile,
      updateProfilePhoto,
      updatePassword,
      signOut,
    }),
    [
      userLoaded,
      isSignedIn,
      mappedUser,
      pendingEmail,
      resetEmail,
      returnTo,
      pendingFeatureLabel,
      backendConnected,
      scoped,
      addAddress,
      updateAddress,
      deleteAddress,
      setDefaultAddress,
      addReminder,
      updateReminder,
      deleteReminder,
      addDiaryNote,
      deleteDiaryNote,
      getApiToken,
      signInWithPassword,
      registerAccount,
      verifyEmailCode,
      resendVerificationCode,
      startGoogleAuth,
      requestPasswordReset,
      confirmPasswordReset,
      updateProfile,
      updateProfilePhoto,
      updatePassword,
      signOut,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function ClerkAuthWrapper({ children }: { children: ReactNode }) {
  const publishableKey = readClerkPublishableKey();

  if (!publishableKey) {
    return <UnconfiguredAuthProvider>{children}</UnconfiguredAuthProvider>;
  }

  return (
    <ClerkProvider
      publishableKey={publishableKey}
      appearance={{
        variables: {
          colorPrimary: '#8C1D40',
          colorForeground: '#2D141C',
          colorMutedForeground: '#6B4350',
          colorBackground: '#FFFFFF',
          colorInput: '#FBF6F3',
          borderRadius: '0.75rem',
        },
      }}
    >
      <ClerkAuthBridge>{children}</ClerkAuthBridge>
    </ClerkProvider>
  );
}
