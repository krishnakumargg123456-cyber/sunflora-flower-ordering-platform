import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { APPROVED_LOGO_SRC } from '../../data/storeData';
import { sunfloraApi, type AdminSessionInfo } from '../../lib/api';

const GATE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface AdminLoginGateProps {
  configured: boolean;
  onSuccess: (admin: AdminSessionInfo) => void;
  onClose: () => void;
}

export function AdminLoginGate({
  configured,
  onSuccess,
  onClose,
}: AdminLoginGateProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Enter both your admin email and password.');
      setShakeKey((k) => k + 1);
      return;
    }

    setBusy(true);
    const res = await sunfloraApi.adminAuthLogin(email.trim(), password);
    setBusy(false);

    if (!res.ok || !res.data?.admin) {
      setError(res.error ?? 'Access denied. Invalid admin credentials.');
      setShakeKey((k) => k + 1);
      return;
    }

    setPassword('');
    onSuccess(res.data.admin);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="dialog"
      aria-modal="true"
      aria-label="SUNFLORA Private Admin Login"
      className="fixed inset-0 z-50 flex h-screen w-screen flex-col items-center justify-center overflow-y-auto bg-[#11182E] p-4 text-white sm:p-6"
    >
      {/* Subtle ambient navy & blue glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <motion.div
          animate={{ scale: [1, 1.08, 1], opacity: [0.16, 0.24, 0.16] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-32 -right-24 h-96 w-96 rounded-full bg-[#628DEB]/25 blur-3xl"
        />
        <motion.div
          animate={{ scale: [1, 1.1, 1], opacity: [0.14, 0.22, 0.14] }}
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
          className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-[#8274D8]/25 blur-3xl"
        />
      </div>

      <motion.div
        key={shakeKey}
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{
          opacity: 1,
          y: 0,
          scale: 1,
          x: shakeKey > 0 ? [0, -8, 8, -5, 5, 0] : 0,
        }}
        transition={{ duration: shakeKey > 0 ? 0.36 : 0.45, ease: GATE_EASE }}
        className="relative z-10 w-full max-w-[440px] overflow-hidden rounded-3xl border border-[#E9EAE7]/20 bg-[#F5F5F0] text-[#192238] shadow-[0_40px_100px_-24px_rgba(0,0,0,0.72)]"
      >
        {/* Navy Header */}
        <div className="relative bg-[#11182E] px-7 pb-7 pt-8 text-center text-white">
          <div className="mx-auto inline-flex items-center rounded-xl bg-white px-3.5 py-2 shadow-sm">
            <img
              src={APPROVED_LOGO_SRC}
              alt="SUNFLORA"
              className="h-7 w-auto object-contain mix-blend-multiply"
            />
          </div>

          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#628DEB]/35 bg-[#243B73]/60 px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-[#F2A34A] uppercase">
            <Lock className="h-3 w-3" />
            <span>Private Owner Portal</span>
          </div>

          <h1 className="mt-3 text-[26px] font-semibold tracking-[-0.02em] text-white">
            Admin Sign In
          </h1>
          <p className="mt-1.5 text-[12px] text-white/65">
            Restricted command center. Only the authorized owner email &amp; password can enter.
          </p>
        </div>

        {/* Form Body — Strictly Email + Password ONLY */}
        <div className="px-7 py-7">
          {!configured && (
            <div className="mb-5 rounded-2xl border border-[#C89D7C]/55 bg-[#FFF7EC] p-4 text-[11.5px] leading-relaxed text-[#6E3B08]">
              <p className="flex items-center gap-1.5 font-semibold text-[#5C2E04]">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>Admin credentials not set yet</span>
              </p>
              <p className="mt-1.5">
                Add your fixed <code className="rounded bg-[#F2E5D2] px-1 py-0.5 text-[10.5px]">ADMIN_EMAIL</code> and{' '}
                <code className="rounded bg-[#F2E5D2] px-1 py-0.5 text-[10.5px]">ADMIN_PASSWORD</code> in{' '}
                <code className="rounded bg-[#F2E5D2] px-1 py-0.5 text-[10.5px]">.env</code> and restart the backend server.
              </p>
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <div>
              <label
                htmlFor="sf-admin-email"
                className="text-[11px] font-semibold tracking-[0.08em] text-[#450D20] uppercase"
              >
                Admin Email
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9E6B4F]" />
                <input
                  id="sf-admin-email"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter authorized admin email"
                  className="h-11 w-full rounded-xl border border-[#D9C7BC] bg-white pl-10 pr-4 text-[13px] text-[#2A1019] placeholder:text-[#9A848C] focus:border-[#450D20] focus:outline-none focus:ring-2 focus:ring-[#6E1734]/15"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="sf-admin-password"
                className="text-[11px] font-semibold tracking-[0.08em] text-[#450D20] uppercase"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9E6B4F]" />
                <input
                  id="sf-admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="h-11 w-full rounded-xl border border-[#D9C7BC] bg-white pl-10 pr-11 text-[13px] text-[#2A1019] placeholder:text-[#9A848C] focus:border-[#450D20] focus:outline-none focus:ring-2 focus:ring-[#6E1734]/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#7A5461] hover:bg-[#F3E9E3] hover:text-[#450D20]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-[#8C1D40]/30 bg-[#FCE4EA] px-3.5 py-2.5 text-[12px] font-medium text-[#5A0E27]">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={busy || !configured}
              className="mt-1 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#243B73] text-[12.5px] font-semibold tracking-[0.06em] text-white uppercase shadow-md transition-all hover:bg-[#1b2e5a] disabled:cursor-not-allowed disabled:opacity-55"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4 text-[#F2A34A]" />}
              <span>{busy ? 'Verifying…' : 'Unlock Admin Dashboard'}</span>
            </button>
          </form>

          {/* Explicit security assurance — NO Google, NO Sign Up */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 border-t border-[#EAE0D8] pt-4 text-[10.5px] font-medium text-[#7A5461]">
            <span className="inline-flex items-center gap-1">
              <Sparkles className="h-3 w-3 text-[#C89D7C]" />
              Email &amp; Password Only
            </span>
            <span>·</span>
            <span>No Google Login</span>
            <span>·</span>
            <span>No Public Sign Up</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="mt-5 inline-flex w-full items-center justify-center gap-1.5 text-[11.5px] font-semibold text-[#6E1734] transition-colors hover:text-[#2A1019]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to Storefront</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
