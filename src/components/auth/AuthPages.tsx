import { useEffect, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Mail, RefreshCw, ShieldCheck } from 'lucide-react';
import { useAuthContext } from '../../auth/AuthContext';
import type { AuthRoute } from '../../auth/types';
import {
  forgotPasswordSchema,
  loginFormSchema,
  maskEmail,
  registerFormSchema,
  resetPasswordSchema,
} from '../../auth/validation';
import { AuthLayout, AuthPetalsCanvas } from './AuthLayout';
import {
  AuthButton,
  AuthDivider,
  AuthInput,
  FormError,
  FormSuccess,
  GoogleAuthButton,
  PasswordInput,
  PasswordStrength,
  VerificationNotice,
} from './AuthPrimitives';

const LOGIN_IMAGE = '/src/assets/images/sunflora_muse_hero.jpg';
const LOGIN_COMPANIONS: [string, string] = [
  '/src/assets/images/sunflora_muse_closeup.jpg',
  '/src/assets/images/sunflora_muse_joy.jpg',
];
const REGISTER_IMAGE = '/src/assets/images/sunflora_muse_closeup.jpg';
const REGISTER_COMPANIONS: [string, string] = [
  '/src/assets/images/sunflora_muse_grace.jpg',
  '/src/assets/images/sunflora_muse_profile.jpg',
];
const RECOVERY_IMAGE = '/src/assets/images/sunflora_tying_bouquet_1798115306927.jpg';
const VERIFY_IMAGE = '/src/assets/images/sunflora_delivery_prep_1798115304839.jpg';
const SUCCESS_IMAGE = '/src/assets/images/product_pink_rose_bouquet_1798097327791.jpg';

interface CommonNavProps {
  onNavigate: (route: AuthRoute) => void;
  onClose: () => void;
  onOpenPolicy: (tab: 'about' | 'contact' | 'policies') => void;
}

export function LoginPage({ onNavigate, onClose, onOpenPolicy }: CommonNavProps) {
  const { clerkConfigured, pendingFeatureLabel, signInWithPassword, startGoogleAuth } = useAuthContext();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setFormError(null);
    setFormSuccess(null);

    const parsed = loginFormSchema.safeParse({ email, password, rememberMe });
    if (!parsed.success) {
      const nextErrs: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? '');
        if (key && !nextErrs[key]) nextErrs[key] = issue.message;
      }
      setFieldErrors(nextErrs);
      return;
    }

    setFieldErrors({});
    setLoading(true);
    const res = await signInWithPassword(parsed.data.email, parsed.data.password);
    setLoading(false);

    if (!res.ok) {
      setFormError(res.message ?? 'Could not sign you in. Please verify your details.');
      return;
    }

    setFormSuccess('Signed in successfully. Opening your personal dashboard...');
    window.setTimeout(() => {
      onNavigate(res.nextRoute ?? 'account');
    }, 350);
  };

  const handleGoogle = async () => {
    if (googleLoading) return;
    setFormError(null);
    setGoogleLoading(true);
    const res = await startGoogleAuth('login');
    setGoogleLoading(false);
    if (!res.ok) {
      setFormError(res.message ?? 'Google sign-in could not be started.');
    }
  };

  return (
    <AuthLayout
      image={LOGIN_IMAGE}
      imageAlt="Smiling portrait holding a fresh golden sunflower wrapped in vintage newsprint"
      portraitMode
      companionImages={LOGIN_COMPANIONS}
      editorialHeadline={
        <>
          A Little Beauty,
          <br />
          <span className="italic text-[#F6D68B]">A Little Happiness.</span>
        </>
      }
      editorialQuote="Return to the blooms, dates, and gestures worth remembering."
      editorialBottomTitle="SUNFLORA"
      editorialBottomSubtitle="Flowers, Gifts & Happiness."
      kicker="Member Sign In"
      title={
        <>
          Welcome Back to{' '}
          <span className="italic text-[#8C1D40]">Sunflora.</span>
        </>
      }
      description="Sign in to access your saved bouquets, track Mathura deliveries, and revisit every handwritten note."
      onBack={onClose}
      headerAction={
        <button
          type="button"
          onClick={() => onNavigate('register')}
          className="whitespace-nowrap rounded-full border border-[#C89D7C]/45 bg-[#FBF6F3] px-3.5 py-1 text-[11px] font-semibold tracking-[0.06em] text-[#450D20] transition-colors hover:bg-[#450D20] hover:text-white"
        >
          Create Account
        </button>
      }
      footer={
        <>
          By continuing, you agree to our{' '}
          <button
            type="button"
            onClick={() => onOpenPolicy('policies')}
            className="font-medium text-[#8C1D40] underline underline-offset-2 hover:text-[#4E0F24]"
          >
            Terms &amp; Conditions
          </button>{' '}
          and{' '}
          <button
            type="button"
            onClick={() => onOpenPolicy('policies')}
            className="font-medium text-[#8C1D40] underline underline-offset-2 hover:text-[#4E0F24]"
          >
            Privacy Policy
          </button>
          .
        </>
      }
    >
      <div className="space-y-4">
        {pendingFeatureLabel && (
          <div className="flex items-start gap-2.5 rounded-xl border border-[#8C1D40]/25 bg-[#FCE4EA]/60 px-3.5 py-2.5 text-[12px] leading-relaxed text-[#450D20]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#8C1D40]" />
            <span>
              Sign in or continue with Google to open{' '}
              <strong className="font-semibold text-[#8C1D40]">{pendingFeatureLabel}</strong>{' '}
              and your personal dashboard.
            </span>
          </div>
        )}
        {!clerkConfigured && (
          <div className="flex items-start gap-2.5 rounded-xl border border-[#C89D7C]/50 bg-[#FFFBF5] px-3.5 py-2.5 text-[11.5px] leading-relaxed text-[#5A3A22]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#B47D5C]" />
            <span>
              <strong className="font-semibold text-[#3A0A1A]">Clerk key pending:</strong>{' '}
              Add your <code className="rounded bg-[#F5E8EC] px-1 text-[10.5px] text-[#7A1937]">VITE_CLERK_PUBLISHABLE_KEY</code> inside <code className="rounded bg-[#F5E8EC] px-1 text-[10.5px] text-[#7A1937]">.env</code> to activate live sign-in.
            </span>
          </div>
        )}

        <FormError message={formError} />
        <FormSuccess message={formSuccess} />

        <GoogleAuthButton
          label="Continue with Google"
          loading={googleLoading}
          onClick={handleGoogle}
        />

        <AuthDivider label="or sign in with email" />

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <AuthInput
            id="login-email"
            type="email"
            label="Email Address"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }));
            }}
            error={fieldErrors.email}
            required
          />

          <PasswordInput
            id="login-password"
            label="Password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: '' }));
            }}
            error={fieldErrors.password}
            rightLabel={
              <button
                type="button"
                onClick={() => onNavigate('forgot-password')}
                className="text-[11.5px] font-medium text-[#8C1D40] underline-offset-2 hover:underline"
              >
                Forgot password?
              </button>
            }
            required
          />

          <label className="flex cursor-pointer items-center gap-2.5 pt-0.5 text-[12.5px] text-[#6B4350]">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 accent-[#8C1D40]"
            />
            <span>Keep me signed in on this device</span>
          </label>

          <AuthButton type="submit" loading={loading} loadingText="Signing in...">
            Sign In
          </AuthButton>
        </form>

        <div className="grid grid-cols-3 gap-2 border-t border-[#C89D7C]/22 pt-3.5 text-center text-[10px] font-medium text-[#6B4350]">
          <span>Saved Wishlist</span>
          <span className="border-x border-[#C89D7C]/22">Live Tracking</span>
          <span>Gift Reminders</span>
        </div>

        <div className="pt-1 text-center text-[13px] text-[#6B4350]">
          New to SUNFLORA?{' '}
          <button
            type="button"
            onClick={() => onNavigate('register')}
            className="font-semibold text-[#8C1D40] underline underline-offset-4 hover:text-[#4E0F24]"
          >
            Create an Account
          </button>
        </div>
      </div>
    </AuthLayout>
  );
}

export function RegisterPage({ onNavigate, onClose, onOpenPolicy }: CommonNavProps) {
  const { clerkConfigured, pendingFeatureLabel, registerAccount, startGoogleAuth } = useAuthContext();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setFormError(null);

    const parsed = registerFormSchema.safeParse({
      fullName,
      email,
      mobile,
      password,
      confirmPassword,
      acceptedTerms,
    });

    if (!parsed.success) {
      const nextErrs: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? '');
        if (key && !nextErrs[key]) nextErrs[key] = issue.message;
      }
      setFieldErrors(nextErrs);
      return;
    }

    setFieldErrors({});
    setLoading(true);
    const res = await registerAccount({
      fullName: parsed.data.fullName,
      email: parsed.data.email,
      mobile: parsed.data.mobile,
      password: parsed.data.password,
      confirmPassword: parsed.data.confirmPassword,
      acceptedTerms: parsed.data.acceptedTerms,
    });
    setLoading(false);

    if (!res.ok) {
      setFormError(res.message ?? 'Could not create your account right now.');
      return;
    }

    if (res.requiresVerification) {
      onNavigate('verify-email');
      return;
    }
    onNavigate(res.nextRoute ?? 'account');
  };

  const handleGoogle = async () => {
    if (googleLoading) return;
    setFormError(null);
    setGoogleLoading(true);
    const res = await startGoogleAuth('register');
    setGoogleLoading(false);
    if (!res.ok) {
      setFormError(res.message ?? 'Google registration could not be started.');
    }
  };

  return (
    <AuthLayout
      image={REGISTER_IMAGE}
      imageAlt="Warm close-up portrait holding a fresh golden sunflower wrapped in vintage newsprint"
      portraitMode
      companionImages={REGISTER_COMPANIONS}
      editorialHeadline={
        <>
          Let Every
          <br />
          <span className="italic text-[#F6D68B]">Moment Bloom.</span>
        </>
      }
      editorialQuote="Thoughtful flowers, handwritten notes, and effortless gifting — all in one quiet place."
      editorialBottomTitle="SUNFLORA"
      editorialBottomSubtitle="Every Bloom Has a Story."
      kicker="Join The Atelier"
      title={
        <>
          Create Your{' '}
          <span className="italic text-[#8C1D40]">Sunflora Account.</span>
        </>
      }
      description="Save favourite stems, schedule special-day reminders, and enjoy faster delivery across Mathura."
      onBack={onClose}
      headerAction={
        <button
          type="button"
          onClick={() => onNavigate('login')}
          className="whitespace-nowrap rounded-full border border-[#C89D7C]/45 bg-[#FBF6F3] px-3.5 py-1 text-[11px] font-semibold tracking-[0.06em] text-[#450D20] transition-colors hover:bg-[#450D20] hover:text-white"
        >
          Sign In
        </button>
      }
      footer={
        <>
          Protected by encrypted Clerk authentication. Review our{' '}
          <button
            type="button"
            onClick={() => onOpenPolicy('policies')}
            className="font-medium text-[#8C1D40] underline underline-offset-2 hover:text-[#4E0F24]"
          >
            Terms &amp; Privacy
          </button>
          .
        </>
      }
    >
      <div className="space-y-4">
        {pendingFeatureLabel && (
          <div className="flex items-start gap-2.5 rounded-xl border border-[#8C1D40]/25 bg-[#FCE4EA]/60 px-3.5 py-2.5 text-[12px] leading-relaxed text-[#450D20]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#8C1D40]" />
            <span>
              Create your free account to unlock{' '}
              <strong className="font-semibold text-[#8C1D40]">{pendingFeatureLabel}</strong>{' '}
              plus your personal profile dashboard.
            </span>
          </div>
        )}
        {!clerkConfigured && (
          <div className="flex items-start gap-2.5 rounded-xl border border-[#C89D7C]/50 bg-[#FFFBF5] px-3.5 py-2.5 text-[11.5px] leading-relaxed text-[#5A3A22]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#B47D5C]" />
            <span>
              <strong className="font-semibold text-[#3A0A1A]">Clerk key pending:</strong>{' '}
              Add your <code className="rounded bg-[#F5E8EC] px-1 text-[10.5px] text-[#7A1937]">VITE_CLERK_PUBLISHABLE_KEY</code> inside <code className="rounded bg-[#F5E8EC] px-1 text-[10.5px] text-[#7A1937]">.env</code> to enable account registration.
            </span>
          </div>
        )}

        <FormError message={formError} />

        <GoogleAuthButton
          label="Sign up with Google"
          loading={googleLoading}
          onClick={handleGoogle}
        />

        <AuthDivider label="or create with email" />

        <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
          <AuthInput
            id="reg-name"
            type="text"
            label="Full Name"
            autoComplete="name"
            placeholder="e.g. Ananya Sharma"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              if (fieldErrors.fullName) setFieldErrors((p) => ({ ...p, fullName: '' }));
            }}
            error={fieldErrors.fullName}
            required
          />

          <AuthInput
            id="reg-email"
            type="email"
            label="Email Address"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }));
            }}
            error={fieldErrors.email}
            required
          />

          <AuthInput
            id="reg-mobile"
            type="tel"
            inputMode="numeric"
            prefixText="+91"
            label="Mobile Number"
            hint="For delivery updates"
            autoComplete="tel-national"
            placeholder="98765 43210"
            value={mobile}
            onChange={(e) => {
              setMobile(e.target.value.replace(/[^\d\s]/g, '').slice(0, 12));
              if (fieldErrors.mobile) setFieldErrors((p) => ({ ...p, mobile: '' }));
            }}
            error={fieldErrors.mobile}
            required
          />

          <div className="space-y-2">
            <PasswordInput
              id="reg-password"
              label="Password"
              autoComplete="new-password"
              placeholder="Minimum 8 characters"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: '' }));
              }}
              error={fieldErrors.password}
              required
            />
            <PasswordStrength password={password} />
          </div>

          <PasswordInput
            id="reg-confirm"
            label="Confirm Password"
            autoComplete="new-password"
            placeholder="Confirm your password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (fieldErrors.confirmPassword) {
                setFieldErrors((p) => ({ ...p, confirmPassword: '' }));
              }
            }}
            error={fieldErrors.confirmPassword}
            required
          />

          <div className="space-y-1 pt-0.5">
            <label className="flex cursor-pointer items-start gap-2.5 text-[12px] leading-relaxed text-[#6B4350]">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => {
                  setAcceptedTerms(e.target.checked);
                  if (fieldErrors.acceptedTerms) {
                    setFieldErrors((p) => ({ ...p, acceptedTerms: '' }));
                  }
                }}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[#8C1D40]"
              />
              <span>
                I accept the{' '}
                <button
                  type="button"
                  onClick={() => onOpenPolicy('policies')}
                  className="font-semibold text-[#8C1D40] underline underline-offset-2"
                >
                  Terms &amp; Conditions
                </button>{' '}
                and{' '}
                <button
                  type="button"
                  onClick={() => onOpenPolicy('policies')}
                  className="font-semibold text-[#8C1D40] underline underline-offset-2"
                >
                  Privacy Policy
                </button>
                .
              </span>
            </label>
            {fieldErrors.acceptedTerms && (
              <p className="text-[12px] text-[#8C1D40]">{fieldErrors.acceptedTerms}</p>
            )}
          </div>

          {/* Clerk Core 3 bot protection mount point */}
          <div id="clerk-captcha" />

          <AuthButton type="submit" loading={loading} loadingText="Creating account...">
            Create My Account
          </AuthButton>
        </form>

        <div className="grid grid-cols-3 gap-2 border-t border-[#C89D7C]/22 pt-3.5 text-center text-[10px] font-medium text-[#6B4350]">
          <span>Faster Checkout</span>
          <span className="border-x border-[#C89D7C]/22">Saved Addresses</span>
          <span>Gift Reminders</span>
        </div>

        <p className="pt-1 text-center text-[13px] text-[#6B4350]">
          Already have an account?{' '}
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="font-semibold text-[#8C1D40] underline underline-offset-4 hover:text-[#4E0F24]"
          >
            Sign In
          </button>
        </p>
      </div>
    </AuthLayout>
  );
}

export function ForgotPasswordPage({ onNavigate, onClose }: CommonNavProps) {
  const { requestPasswordReset } = useAuthContext();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | undefined>();
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setSuccess(null);

    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setFieldError(parsed.error.issues[0]?.message);
      return;
    }

    setFieldError(undefined);
    setLoading(true);
    const res = await requestPasswordReset(parsed.data.email);
    setLoading(false);

    if (!res.ok) {
      setError(res.message ?? 'Could not initiate password recovery.');
      return;
    }

    setSuccess(res.message ?? 'Reset instructions sent. Check your inbox.');
    window.setTimeout(() => onNavigate('reset-password'), 650);
  };

  return (
    <AuthLayout
      image={RECOVERY_IMAGE}
      imageAlt="Hands tying a delicate satin ribbon around fresh flowers"
      editorialHeadline={
        <>
          Every Moment
          <br />
          <span className="italic text-[#F7C7D4]">Deserves Care.</span>
        </>
      }
      editorialQuote="We’ll gently guide you right back to your SUNFLORA account."
      kicker="Account Recovery"
      title={
        <>
          Forgot Your{' '}
          <span className="italic text-[#8C1D40]">Password?</span>
        </>
      }
      description="No worries. Enter your registered email address and we’ll help you get back to your SUNFLORA account."
      onBack={onClose}
    >
      <div className="space-y-4">
        <FormError message={error} />
        <FormSuccess message={success} />

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <AuthInput
            id="forgot-email"
            type="email"
            label="Registered Email Address"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setFieldError(undefined);
            }}
            error={fieldError}
            required
          />

          <AuthButton type="submit" loading={loading} loadingText="Sending reset link...">
            Send Reset Link
          </AuthButton>
        </form>

        <div className="pt-2 text-center">
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="text-[13px] font-semibold text-[#8C1D40] underline underline-offset-4 hover:text-[#4E0F24]"
          >
            Back to Sign In
          </button>
        </div>
      </div>
    </AuthLayout>
  );
}

export function ResetPasswordPage({ onNavigate, onClose }: CommonNavProps) {
  const { resetEmail, confirmPasswordReset } = useAuthContext();
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setFormError(null);
    setSuccess(null);

    const parsed = resetPasswordSchema.safeParse({ code, newPassword, confirmNewPassword });
    if (!parsed.success) {
      const nextErrs: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? '');
        if (key && !nextErrs[key]) nextErrs[key] = issue.message;
      }
      setFieldErrors(nextErrs);
      return;
    }

    setFieldErrors({});
    setLoading(true);
    const res = await confirmPasswordReset(parsed.data.code, parsed.data.newPassword);
    setLoading(false);

    if (!res.ok) {
      setFormError(res.message ?? 'Could not reset password. The code may be expired.');
      return;
    }

    setSuccess(res.message ?? 'Password updated successfully.');
    window.setTimeout(() => onNavigate('auth-success'), 600);
  };

  return (
    <AuthLayout
      image={RECOVERY_IMAGE}
      imageAlt="Fresh bouquet tied with silk ribbon"
      editorialHeadline={
        <>
          A Fresh Start,
          <br />
          <span className="italic text-[#F7C7D4]">Safe &amp; Secure.</span>
        </>
      }
      editorialQuote="Choose a strong new password to keep your gifts and surprises protected."
      kicker="Security Reset"
      title={
        <>
          Set a New{' '}
          <span className="italic text-[#8C1D40]">Password.</span>
        </>
      }
      description={
        resetEmail
          ? `Enter the reset code sent to ${maskEmail(resetEmail)} along with your new password.`
          : 'Enter the verification code from your email along with a new password.'
      }
      onBack={onClose}
    >
      <div className="space-y-4">
        <FormError message={formError} />
        <FormSuccess message={success} />

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <AuthInput
            id="reset-code"
            type="text"
            inputMode="numeric"
            label="Reset Verification Code"
            placeholder="6-digit code"
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              if (fieldErrors.code) setFieldErrors((p) => ({ ...p, code: '' }));
            }}
            error={fieldErrors.code}
            required
          />

          <div className="space-y-2">
            <PasswordInput
              id="reset-new-password"
              label="New Password"
              autoComplete="new-password"
              placeholder="Minimum 8 characters"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                if (fieldErrors.newPassword) setFieldErrors((p) => ({ ...p, newPassword: '' }));
              }}
              error={fieldErrors.newPassword}
              required
            />
            <PasswordStrength password={newPassword} />
          </div>

          <PasswordInput
            id="reset-confirm-password"
            label="Confirm New Password"
            autoComplete="new-password"
            placeholder="Re-enter your new password"
            value={confirmNewPassword}
            onChange={(e) => {
              setConfirmNewPassword(e.target.value);
              if (fieldErrors.confirmNewPassword) {
                setFieldErrors((p) => ({ ...p, confirmNewPassword: '' }));
              }
            }}
            error={fieldErrors.confirmNewPassword}
            required
          />

          <AuthButton type="submit" loading={loading} loadingText="Updating password...">
            Reset Password
          </AuthButton>
        </form>

        <div className="flex items-center justify-between pt-2 text-[12.5px]">
          <button
            type="button"
            onClick={() => onNavigate('forgot-password')}
            className="text-[#6B4350] hover:text-[#8C1D40]"
          >
            Request new code
          </button>
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="font-semibold text-[#8C1D40] underline underline-offset-4"
          >
            Back to Sign In
          </button>
        </div>
      </div>
    </AuthLayout>
  );
}

export function VerifyEmailPage({ onNavigate, onClose }: CommonNavProps) {
  const { pendingEmail, user, verifyEmailCode, resendVerificationCode } =
    useAuthContext();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [cooldown]);

  const targetEmail = pendingEmail || user?.email || '';
  const alreadyVerified = Boolean(user?.emailVerified);

  const handleVerify = async (e: FormEvent) => {
    e.preventDefault();
    if (loading || !code.trim()) {
      setError('Please enter the verification code from your email.');
      return;
    }
    setError(null);
    setSuccess(null);
    setLoading(true);
    const res = await verifyEmailCode(code);
    setLoading(false);

    if (!res.ok) {
      setError(res.message ?? 'Invalid or expired verification code.');
      return;
    }
    setSuccess('Email verified successfully!');
    window.setTimeout(() => onNavigate('account'), 450);
  };

  const handleResend = async () => {
    if (resending || cooldown > 0) return;
    setError(null);
    setSuccess(null);
    setResending(true);
    const res = await resendVerificationCode();
    setResending(false);
    if (!res.ok) {
      setError(res.message ?? 'Could not resend verification email.');
      return;
    }
    setSuccess(res.message ?? 'Verification email sent again.');
    setCooldown(30);
  };

  return (
    <AuthLayout
      image={VERIFY_IMAGE}
      imageAlt="Hand-tied bouquet prepared beside a cotton note card"
      editorialHeadline={
        <>
          Almost Ready
          <br />
          <span className="italic text-[#F7C7D4]">To Bloom.</span>
        </>
      }
      editorialQuote="Confirm your email so every delivery update and handwritten note reaches you."
      kicker="Email Verification"
      title={
        <>
          One Little Step Before{' '}
          <span className="italic text-[#8C1D40]">the Flowers.</span>
        </>
      }
      description="We’ve sent a verification code to your email address. Verify your email to complete your SUNFLORA account setup."
      onBack={onClose}
    >
      <div className="space-y-4">
        {alreadyVerified ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3 border border-[#8C1D40]/20 bg-[#FCE4EA]/60 p-4 text-[13px] text-[#4E0F24]">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#8C1D40]" />
              <div>
                <p className="font-semibold">Your email is already verified</p>
                <p className="mt-1 text-[12.5px] text-[#6B4350]">
                  {maskEmail(targetEmail)} is confirmed and ready for orders.
                </p>
              </div>
            </div>
            <AuthButton type="button" onClick={() => onNavigate('account')}>
              Open My Account
            </AuthButton>
          </div>
        ) : (
          <>
            <VerificationNotice
              email={targetEmail ? maskEmail(targetEmail) : undefined}
              title="Check your inbox"
              message="Enter the verification code sent to your email address."
            />
            <FormError message={error} />
            <FormSuccess message={success} />

            <form onSubmit={handleVerify} className="space-y-4">
              <AuthInput
                id="verify-code"
                type="text"
                inputMode="numeric"
                label="Verification Code"
                placeholder="Enter 6-digit code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
              />
              <AuthButton type="submit" loading={loading} loadingText="Verifying...">
                Verify Email
              </AuthButton>
            </form>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-[12.5px]">
              <button
                type="button"
                disabled={resending || cooldown > 0}
                onClick={handleResend}
                className="inline-flex items-center gap-1.5 font-medium text-[#8C1D40] hover:text-[#4E0F24] disabled:opacity-55"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${resending ? 'animate-spin' : ''}`} />
                <span>
                  {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend verification email'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('register')}
                className="text-[#6B4350] underline underline-offset-4 hover:text-[#8C1D40]"
              >
                Change email
              </button>
            </div>
          </>
        )}
      </div>
    </AuthLayout>
  );
}

export function VerificationStatusPage({ onNavigate, onClose }: CommonNavProps) {
  const { user } = useAuthContext();
  const verified = Boolean(user?.emailVerified);

  return (
    <AuthLayout
      image={VERIFY_IMAGE}
      imageAlt="SUNFLORA bouquet prepared for delivery"
      editorialHeadline={
        <>
          Trust in Every
          <br />
          <span className="italic text-[#F7C7D4]">Petal.</span>
        </>
      }
      editorialQuote="Verified accounts keep your addresses, wishes and surprises safe."
      kicker="Account Verification Status"
      title={
        verified ? (
          <>
            Your Account is <span className="italic text-[#8C1D40]">Verified.</span>
          </>
        ) : (
          <>
            Verification <span className="italic text-[#8C1D40]">Pending.</span>
          </>
        )
      }
      description={
        verified
          ? 'Everything looks wonderful — your email is confirmed and your SUNFLORA account is ready.'
          : 'Complete email verification to unlock order updates, saved addresses, and gift reminders.'
      }
      onBack={onClose}
    >
      <div className="space-y-5">
        <div className="flex items-start gap-3.5 border border-[#8C1D40]/18 bg-[#FFF5F7] p-5">
          {verified ? (
            <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-[#8C1D40]" />
          ) : (
            <Mail className="mt-0.5 h-6 w-6 shrink-0 text-[#B42E57]" />
          )}
          <div className="text-[13px]">
            <p className="font-semibold text-[#2D141C]">
              {verified ? 'Email Address Confirmed' : 'Email Confirmation Required'}
            </p>
            <p className="mt-1 text-[#6B4350]">
              {user?.email ? maskEmail(user.email) : 'Sign in to check your verification status.'}
            </p>
          </div>
        </div>

        <AuthButton
          type="button"
          onClick={() => onNavigate(verified ? 'account' : user ? 'verify-email' : 'login')}
        >
          {verified ? 'Go to My Account' : user ? 'Verify Now' : 'Sign In'}
        </AuthButton>
      </div>
    </AuthLayout>
  );
}

export function AuthSuccessPage({ onNavigate, onClose }: CommonNavProps) {
  const { user, returnTo, setReturnTo } = useAuthContext();

  const handleContinue = () => {
    const dest = returnTo;
    setReturnTo(null);
    if (dest === 'account') {
      onNavigate('account');
    } else {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex h-screen w-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#FFF5F7] via-white to-[#FCE4EA] px-5">
      <AuthPetalsCanvas density={38} />

      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-lg border border-[#8C1D40]/16 bg-white/95 p-8 text-center shadow-[0_32px_72px_-32px_rgba(140,29,64,0.34)] backdrop-blur-sm sm:p-12"
      >
        <div className="mx-auto mb-6 h-24 w-24 overflow-hidden rounded-full border-4 border-[#FCE4EA] shadow-md">
          <img
            src={SUCCESS_IMAGE}
            alt="Blush pink rose bouquet"
            className="h-full w-full object-cover"
          />
        </div>

        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.25, type: 'spring', stiffness: 260, damping: 18 }}
          className="mx-auto -mt-10 mb-5 flex h-10 w-10 items-center justify-center rounded-full bg-[#8C1D40] text-white shadow-lg"
        >
          <CheckCircle2 className="h-5 w-5" />
        </motion.div>

        <p className="text-[11px] font-semibold tracking-[0.22em] text-[#8C1D40] uppercase">
          {user ? `Signed in as ${user.firstName}` : 'All Set'}
        </p>
        <h1 className="font-editorial mt-2 text-[34px] leading-[1.1] text-[#2D141C] sm:text-[42px]">
          Welcome to <span className="italic text-[#8C1D40]">SUNFLORA.</span>
        </h1>
        <p className="mt-3 text-[15px] text-[#6B4350]">
          Your next beautiful moment starts here.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={handleContinue}
            className="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap bg-[#8C1D40] px-7 text-[12px] font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:bg-[#4E0F24]"
          >
            <span>{returnTo === 'account' ? 'Open My Account' : 'Explore Flowers'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('account')}
            className="inline-flex h-12 items-center justify-center whitespace-nowrap border border-[#8C1D40]/25 bg-white px-6 text-[12px] font-semibold tracking-[0.14em] text-[#8C1D40] uppercase transition-colors hover:bg-[#FFF5F7]"
          >
            My Account
          </button>
        </div>
      </motion.div>
    </div>
  );
}
