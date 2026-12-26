import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Flower2,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { APPROVED_LOGO_SRC } from '../../data/storeData';
import { sunfloraApi, type AdminSessionInfo } from '../../lib/api';
import { FloatingPetalsBackground } from '../editorial/FloatingPetalsBackground';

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
      className="fixed inset-0 z-50 flex h-screen w-screen flex-col items-center justify-center overflow-y-auto bg-[radial-gradient(ellipse_at_top,#243B73_0%,#11182E_48%,#0A0F1F_100%)] p-4 text-white sm:p-6"
    >
      {/* Drifting Botanical Petals across the Midnight Navy Backdrop */}
      <FloatingPetalsBackground mode="modal" intensity={0.95} className="opacity-85" />

      {/* Ambient luminous halos */}
      <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden">
        <motion.div
          animate={{ scale: [1, 1.1, 1], opacity: [0.16, 0.26, 0.16] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-40 -right-28 h-[460px] w-[460px] rounded-full bg-[#628DEB]/28 blur-3xl"
        />
        <motion.div
          animate={{ scale: [1, 1.12, 1], opacity: [0.14, 0.24, 0.14] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
          className="absolute -bottom-36 -left-24 h-[440px] w-[440px] rounded-full bg-[#F2A34A]/20 blur-3xl"
        />
        <motion.div
          animate={{ scale: [1, 1.08, 1], opacity: [0.12, 0.22, 0.12] }}
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut', delay: 4 }}
          className="absolute left-1/3 top-1/4 h-[320px] w-[320px] rounded-full bg-[#8274D8]/20 blur-3xl"
        />
      </div>

      {/* Split-Screen Editorial Portal Card */}
      <motion.div
        key={shakeKey}
        initial={{ opacity: 0, y: 26, scale: 0.96 }}
        animate={{
          opacity: 1,
          y: 0,
          scale: 1,
          x: shakeKey > 0 ? [0, -8, 8, -5, 5, 0] : 0,
        }}
        transition={{ duration: shakeKey > 0 ? 0.36 : 0.52, ease: GATE_EASE }}
        className="relative z-10 grid w-full max-w-[920px] grid-cols-1 overflow-hidden rounded-[30px] border border-white/18 bg-[#FAF9F5] text-[#192238] shadow-[0_48px_120px_-28px_rgba(4,7,18,0.86)] md:grid-cols-12"
      >
        {/* Left Botanical Editorial Showcase (Desktop) */}
        <div className="relative hidden overflow-hidden bg-[#11182E] md:col-span-6 md:flex md:flex-col md:justify-between">
          <motion.img
            initial={{ scale: 1.08 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.4, ease: GATE_EASE }}
            src="/src/assets/images/velvet_rose_korean_1798126023498.jpg"
            alt="SUNFLORA heirloom bouquet"
            className="absolute inset-0 h-full w-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0C1226]/75 via-[#11182E]/58 to-[#0B1022]/92" />

          {/* Floating mini sparkle badge */}
          <div className="relative z-10 flex items-center justify-between p-8">
            <div className="inline-flex items-center rounded-2xl bg-white/95 px-3.5 py-2 shadow-lg ring-1 ring-white/40">
              <img
                src={APPROVED_LOGO_SRC}
                alt="SUNFLORA"
                className="h-7 w-auto object-contain mix-blend-multiply"
              />
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F2A34A]/45 bg-[#11182E]/70 px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-[#F2A34A] uppercase backdrop-blur-xs">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#5C9D83]" />
              Mathura Hub
            </span>
          </div>

          <div className="relative z-10 p-8 pt-0">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.16, duration: 0.5, ease: GATE_EASE }}
              className="text-[10.5px] font-semibold tracking-[0.26em] text-[#F2A34A] uppercase"
            >
              SUNFLORA · Owner Atelier
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.24, duration: 0.55, ease: GATE_EASE }}
              className="font-editorial mt-2.5 text-[34px] leading-[1.1] font-normal text-white"
            >
              Every bloom, every order,{' '}
              <span className="italic text-[#F6D68B]">in quiet control.</span>
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.32, duration: 0.55, ease: GATE_EASE }}
              className="mt-3 text-[12.5px] leading-relaxed text-white/75"
            >
              Manage live floral catalogue, dynamic prices, stock freshness, customer orders, coupons, and homepage stories from one private workspace.
            </motion.p>

            {/* 3 Minimal Studio Highlights */}
            <div className="mt-6 grid grid-cols-3 gap-2.5 border-t border-white/14 pt-5">
              {[
                { label: 'Live Stems', value: '59+', icon: Flower2 },
                { label: 'Session', value: 'HttpOnly', icon: ShieldCheck },
                { label: 'Access', value: 'Owner', icon: Lock },
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.38 + idx * 0.06, duration: 0.45, ease: GATE_EASE }}
                    className="rounded-xl border border-white/12 bg-white/8 px-3 py-2.5 backdrop-blur-xs"
                  >
                    <Icon className="h-3.5 w-3.5 text-[#F6D68B]" strokeWidth={1.9} />
                    <p className="mt-1.5 text-[13px] font-bold text-white">{item.value}</p>
                    <p className="text-[9.5px] text-white/60 uppercase tracking-[0.08em]">
                      {item.label}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Porcelain Sign-In Form Panel */}
        <div className="relative flex flex-col justify-between bg-[#FAF9F5] md:col-span-6">
          {/* Compact Mobile Header */}
          <div className="relative flex flex-col items-center overflow-hidden bg-[#11182E] px-6 py-7 text-center text-white md:hidden">
            <img
              src="/src/assets/images/velvet_rose_korean_1798126023498.jpg"
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-30"
            />
            <div className="relative z-10 inline-flex items-center rounded-xl bg-white px-3.5 py-1.5 shadow-md">
              <img
                src={APPROVED_LOGO_SRC}
                alt="SUNFLORA"
                className="h-6 w-auto object-contain mix-blend-multiply"
              />
            </div>
            <span className="relative z-10 mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#F2A34A]/45 bg-[#11182E]/80 px-3 py-1 text-[9.5px] font-semibold tracking-[0.18em] text-[#F2A34A] uppercase">
              <Lock className="h-2.5 w-2.5" />
              Private Owner Portal
            </span>
          </div>

          <div className="flex flex-1 flex-col justify-center px-7 py-8 sm:px-10 sm:py-10">
            <div className="flex flex-col items-start">
              <span className="hidden items-center gap-1.5 rounded-full border border-[#E2DFD5] bg-white px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-[#243B73] uppercase shadow-xs md:inline-flex">
                <Lock className="h-3 w-3 text-[#F2A34A]" />
                <span>Private Owner Portal</span>
              </span>

              <h1 className="font-editorial mt-3 text-[34px] font-normal leading-tight text-[#192238]">
                Admin <span className="italic text-[#243B73]">Sign In</span>
              </h1>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#717886]">
                Enter your authorized fixed email and password to unlock the SUNFLORA control dashboard.
              </p>
            </div>

            {!configured && (
              <div className="mt-5 rounded-2xl border border-[#F2A34A]/45 bg-[#FEF5E9] p-4 text-[11.5px] leading-relaxed text-[#7E4D0D]">
                <p className="flex items-center gap-1.5 font-semibold text-[#5E3808]">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>Admin credentials not set yet</span>
                </p>
                <p className="mt-1.5">
                  Add your fixed <code className="rounded bg-white px-1 py-0.5 text-[10.5px]">ADMIN_EMAIL</code> and{' '}
                  <code className="rounded bg-white px-1 py-0.5 text-[10.5px]">ADMIN_PASSWORD</code> in{' '}
                  <code className="rounded bg-white px-1 py-0.5 text-[10.5px]">.env</code> and restart the backend server.
                </p>
              </div>
            )}

            <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="sf-admin-email"
                  className="text-[10.5px] font-semibold tracking-[0.12em] text-[#243B73] uppercase"
                >
                  Admin Email
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6479B8]" />
                  <input
                    id="sf-admin-email"
                    type="email"
                    autoComplete="username"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter authorized admin email"
                    className="admin-input h-11.5 w-full rounded-xl border border-[#E2E3DF] bg-white pl-10.5 pr-4 text-[13.5px] text-[#192238] placeholder:text-[#9CA2AE] shadow-[0_2px_6px_-4px_rgba(17,24,46,0.12)] transition-all focus:border-[#243B73] focus:outline-none focus:ring-3 focus:ring-[#628DEB]/18"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="sf-admin-password"
                  className="text-[10.5px] font-semibold tracking-[0.12em] text-[#243B73] uppercase"
                >
                  Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6479B8]" />
                  <input
                    id="sf-admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter admin password"
                    className="admin-input h-11.5 w-full rounded-xl border border-[#E2E3DF] bg-white pl-10.5 pr-11 text-[13.5px] text-[#192238] placeholder:text-[#9CA2AE] shadow-[0_2px_6px_-4px_rgba(17,24,46,0.12)] transition-all focus:border-[#243B73] focus:outline-none focus:ring-3 focus:ring-[#628DEB]/18"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-[#717886] transition-colors hover:bg-[#F1F2EE] hover:text-[#192238]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-start gap-2 rounded-xl border border-[#B43E54]/30 bg-[#FCEBED] px-3.5 py-2.5 text-[12px] font-medium text-[#8B2439]"
                >
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{error}</span>
                </motion.div>
              )}

              <button
                type="submit"
                disabled={busy || !configured}
                className="admin-shimmer mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#11182E] via-[#1D3162] to-[#243B73] text-[12px] font-semibold tracking-[0.1em] text-white uppercase shadow-[0_14px_28px_-12px_rgba(17,24,46,0.6)] transition-all hover:-translate-y-0.5 hover:shadow-[0_18px_34px_-12px_rgba(36,59,115,0.65)] disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:translate-y-0"
              >
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[#F2A34A]" />
                ) : (
                  <ShieldCheck className="h-4 w-4 text-[#F2A34A]" />
                )}
                <span>{busy ? 'Verifying…' : 'Unlock Admin Dashboard'}</span>
              </button>
            </form>

            {/* Explicit security assurance chips */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-2 border-t border-[#E6E5DF] pt-5 text-[10px] font-semibold tracking-[0.06em] text-[#717886] uppercase">
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 ring-1 ring-[#E6E5DF]">
                <Sparkles className="h-2.5 w-2.5 text-[#F2A34A]" />
                Email &amp; Password Only
              </span>
              <span className="rounded-full bg-white px-2.5 py-1 ring-1 ring-[#E6E5DF]">
                No Google Login
              </span>
              <span className="rounded-full bg-white px-2.5 py-1 ring-1 ring-[#E6E5DF]">
                No Sign Up
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="group mt-5 inline-flex w-full items-center justify-center gap-1.5 text-[12px] font-semibold text-[#243B73] transition-colors hover:text-[#11182E]"
            >
              <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
              <span>Return to Storefront</span>
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
