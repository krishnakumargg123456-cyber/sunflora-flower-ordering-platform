import { useCallback, useMemo, useState, type ReactNode } from 'react';
import {
  ClerkProvider,
  useClerk,
  useSignIn,
  useSignUp,
  useUser,
} from '@clerk/clerk-react';
import {
  AuthContext,
  UnconfiguredAuthProvider,
  useUserScopedData,
  type AuthContextValue,
} from './AuthContext';
import type {
  AuthActionResult,
  AuthUser,
  CommunicationPrefs,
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
    const rec = err as { errors?: Array<{ longMessage?: string; message?: string }>; message?: string };
    const first = rec.errors?.[0];
    if (first?.longMessage) return first.longMessage;
    if (first?.message) return first.message;
    if (typeof rec.message === 'string' && rec.message.trim()) return rec.message;
  }
  return fallback;
}

function safeRoleFromPublicMetadata(value: unknown): UserRole {
  // Roles are strictly server-controlled via Clerk publicMetadata (never unsafeMetadata).
  if (value === 'admin' || value === 'seller' || value === 'delivery_partner' || value === 'customer') {
    return value;
  }
  return 'customer';
}

function ClerkAuthBridge({ children }: { children: ReactNode }) {
  const { isLoaded: userLoaded, isSignedIn, user: clerkUser } = useUser();
  const { isLoaded: signInLoaded, signIn, setActive: setSignInActive } = useSignIn();
  const { isLoaded: signUpLoaded, signUp, setActive: setSignUpActive } = useSignUp();
  const clerk = useClerk();

  const [pendingEmail, setPendingEmail] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [returnTo, setReturnTo] = useState<string | null>(null);

  const mappedUser = useMemo<AuthUser | null>(() => {
    if (!clerkUser) return null;
    const primaryEmail = clerkUser.primaryEmailAddress;
    const meta = (clerkUser.unsafeMetadata ?? {}) as {
      phone?: string;
      dateOfBirth?: string;
      prefs?: Partial<CommunicationPrefs>;
    };
    const pubMeta = (clerkUser.publicMetadata ?? {}) as { role?: unknown };
    const fullName =
      clerkUser.fullName ||
      [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ') ||
      primaryEmail?.emailAddress?.split('@')[0] ||
      'SUNFLORA Guest';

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

  const signInWithPassword = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      if (!signInLoaded || !signIn) {
        return { ok: false, message: 'Authentication service is still loading. Please try again.' };
      }
      try {
        const res = await signIn.create({
          identifier: email.trim(),
          password,
        });
        if (res.status === 'complete' && res.createdSessionId) {
          await setSignInActive({ session: res.createdSessionId });
          return { ok: true, nextRoute: 'auth-success' };
        }
        return {
          ok: false,
          message: 'Additional verification is required to complete sign-in.',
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
    [signInLoaded, signIn, setSignInActive]
  );

  const registerAccount = useCallback(
    async (payload: RegisterPayload): Promise<AuthActionResult> => {
      if (!signUpLoaded || !signUp) {
        return { ok: false, message: 'Authentication service is still loading. Please try again.' };
      }
      try {
        const parts = payload.fullName.trim().split(/\s+/);
        const firstName = parts[0] ?? '';
        const lastName = parts.slice(1).join(' ');

        const res = await signUp.create({
          firstName,
          lastName,
          emailAddress: payload.email.trim(),
          password: payload.password,
          // Never allow role assignment in client registration metadata.
          unsafeMetadata: {
            phone: `+91 ${payload.mobile}`,
            acceptedTermsAt: new Date().toISOString(),
            prefs: {
              orderUpdates: true,
              seasonalOffers: true,
              giftReminders: false,
            },
          },
        });

        if (res.status === 'complete' && res.createdSessionId) {
          await setSignUpActive({ session: res.createdSessionId });
          return { ok: true, nextRoute: 'auth-success' };
        }

        await signUp.prepareEmailAddressVerification({ strategy: 'email_code' });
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
    [signUpLoaded, signUp, setSignUpActive]
  );

  const verifyEmailCode = useCallback(
    async (code: string): Promise<AuthActionResult> => {
      if (!signUpLoaded || !signUp) {
        return { ok: false, message: 'Verification session is not available.' };
      }
      try {
        const res = await signUp.attemptEmailAddressVerification({
          code: code.trim(),
        });
        if (res.status === 'complete' && res.createdSessionId) {
          await setSignUpActive({ session: res.createdSessionId });
          return { ok: true, nextRoute: 'auth-success' };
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
    [signUpLoaded, signUp, setSignUpActive]
  );

  const resendVerificationCode = useCallback(async (): Promise<AuthActionResult> => {
    if (!signUpLoaded || !signUp) {
      return { ok: false, message: 'Verification session is not active.' };
    }
    try {
      await signUp.prepareEmailAddressVerification({ strategy: 'email_code' });
      return { ok: true, message: 'A fresh verification code has been sent to your email.' };
    } catch (err) {
      return {
        ok: false,
        message: getClerkErrorMessage(err, 'Could not resend verification email right now.'),
      };
    }
  }, [signUpLoaded, signUp]);

  const startGoogleAuth = useCallback(
    async (mode: 'login' | 'register'): Promise<AuthActionResult> => {
      const origin = window.location.origin;
      const redirectUrl = `${origin}/#sso-callback`;
      const redirectUrlComplete = `${origin}/#auth-success`;

      try {
        if (mode === 'register' && signUpLoaded && signUp) {
          await signUp.authenticateWithRedirect({
            strategy: 'oauth_google',
            redirectUrl,
            redirectUrlComplete,
          });
          return { ok: true };
        }
        if (signInLoaded && signIn) {
          await signIn.authenticateWithRedirect({
            strategy: 'oauth_google',
            redirectUrl,
            redirectUrlComplete,
          });
          return { ok: true };
        }
        return { ok: false, message: 'Google sign-in is still loading. Please try again.' };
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
    [signInLoaded, signIn, signUpLoaded, signUp]
  );

  const requestPasswordReset = useCallback(
    async (email: string): Promise<AuthActionResult> => {
      if (!signInLoaded || !signIn) {
        return { ok: false, message: 'Authentication service is still loading.' };
      }
      try {
        await signIn.create({
          strategy: 'reset_password_email_code',
          identifier: email.trim(),
        });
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
    [signInLoaded, signIn]
  );

  const confirmPasswordReset = useCallback(
    async (code: string, newPassword: string): Promise<AuthActionResult> => {
      if (!signInLoaded || !signIn) {
        return { ok: false, message: 'Password reset session is not active.' };
      }
      try {
        const res = await signIn.attemptFirstFactor({
          strategy: 'reset_password_email_code',
          code: code.trim(),
          password: newPassword,
        });
        if (res.status === 'complete' && res.createdSessionId) {
          await setSignInActive({ session: res.createdSessionId });
          return {
            ok: true,
            nextRoute: 'auth-success',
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
    [signInLoaded, signIn, setSignInActive]
  );

  const updateProfile = useCallback(
    async (patch: {
      fullName: string;
      mobile: string;
      dateOfBirth?: string;
      photoUrl?: string;
      prefs?: CommunicationPrefs;
    }): Promise<AuthActionResult> => {
      if (!clerkUser) return { ok: false, message: 'Please sign in to update your profile.' };
      try {
        const parts = patch.fullName.trim().split(/\s+/);
        const existingMeta = (clerkUser.unsafeMetadata ?? {}) as Record<string, unknown>;
        await clerkUser.update({
          firstName: parts[0] ?? '',
          lastName: parts.slice(1).join(' '),
          unsafeMetadata: {
            ...existingMeta,
            phone: `+91 ${patch.mobile}`,
            dateOfBirth: patch.dateOfBirth ?? existingMeta.dateOfBirth ?? '',
            prefs: patch.prefs ?? existingMeta.prefs,
          },
        });
        return { ok: true, message: 'Profile changes saved.' };
      } catch (err) {
        return {
          ok: false,
          message: getClerkErrorMessage(err, 'Could not update your profile right now.'),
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
      ...scoped,
      signInWithPassword,
      registerAccount,
      verifyEmailCode,
      resendVerificationCode,
      startGoogleAuth,
      requestPasswordReset,
      confirmPasswordReset,
      updateProfile,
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
      scoped,
      signInWithPassword,
      registerAccount,
      verifyEmailCode,
      resendVerificationCode,
      startGoogleAuth,
      requestPasswordReset,
      confirmPasswordReset,
      updateProfile,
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
          colorText: '#2D141C',
          colorTextSecondary: '#6B4350',
          colorBackground: '#FFFFFF',
          colorInputBackground: '#FFF5F7',
          borderRadius: '0px',
        },
      }}
    >
      <ClerkAuthBridge>{children}</ClerkAuthBridge>
    </ClerkProvider>
  );
}
