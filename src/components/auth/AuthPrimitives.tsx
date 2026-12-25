import { useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  MailCheck,
} from 'lucide-react';
import { evaluatePasswordStrength } from '../../auth/validation';

interface AuthInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
  prefixText?: string;
  id: string;
}

export function AuthInput({
  label,
  error,
  hint,
  prefixText,
  id,
  className = '',
  ...props
}: AuthInputProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label
          htmlFor={id}
          className="block text-[12px] font-medium tracking-[0.04em] text-[#2D141C]"
        >
          {label}
        </label>
        {hint && <span className="text-[11px] text-[#6B4350]">{hint}</span>}
      </div>
      <div
        className={`group flex h-12 items-center overflow-hidden rounded-xl border bg-[#FBF6F3]/80 transition-all duration-200 focus-within:bg-white ${
          error
            ? 'border-[#B42E57] ring-1 ring-[#B42E57]/25'
            : 'border-[#C89D7C]/38 hover:border-[#8C1D40]/45 focus-within:border-[#5E122C] focus-within:ring-2 focus-within:ring-[#8C1D40]/12'
        }`}
      >
        {prefixText && (
          <span className="flex h-full shrink-0 items-center border-r border-[#8C1D40]/16 bg-[#FCE4EA]/60 px-3 text-[13px] font-semibold tabular-nums text-[#8C1D40]">
            {prefixText}
          </span>
        )}
        <input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`h-full w-full bg-transparent px-3.5 text-[14px] text-[#2D141C] placeholder:text-[#6B4350]/60 focus:outline-none ${className}`}
          {...props}
        />
      </div>
      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            id={`${id}-error`}
            role="alert"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="flex items-center gap-1.5 text-[12px] text-[#8C1D40]"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>{error}</span>
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

interface PasswordInputProps extends Omit<AuthInputProps, 'type' | 'prefixText'> {
  rightLabel?: ReactNode;
}

export function PasswordInput({
  label,
  error,
  id,
  rightLabel,
  className = '',
  ...props
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label
          htmlFor={id}
          className="block text-[12px] font-medium tracking-[0.04em] text-[#2D141C]"
        >
          {label}
        </label>
        {rightLabel}
      </div>
      <div
        className={`flex h-12 items-center overflow-hidden rounded-xl border bg-[#FBF6F3]/80 transition-all duration-200 focus-within:bg-white ${
          error
            ? 'border-[#B42E57] ring-1 ring-[#B42E57]/25'
            : 'border-[#C89D7C]/38 hover:border-[#8C1D40]/45 focus-within:border-[#5E122C] focus-within:ring-2 focus-within:ring-[#8C1D40]/12'
        }`}
      >
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`h-full w-full bg-transparent px-3.5 text-[14px] text-[#2D141C] placeholder:text-[#6B4350]/60 focus:outline-none ${className}`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className="flex h-full w-11 shrink-0 items-center justify-center text-[#6B4350] transition-colors hover:text-[#8C1D40]"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={visible ? 'hide' : 'show'}
              initial={{ opacity: 0, scale: 0.78, rotate: -10 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.78, rotate: 10 }}
              transition={{ duration: 0.16 }}
              className="inline-flex"
            >
              {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>
      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            id={`${id}-error`}
            role="alert"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="flex items-center gap-1.5 text-[12px] text-[#8C1D40]"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>{error}</span>
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

export function PasswordStrength({ password }: { password: string }) {
  const info = evaluatePasswordStrength(password);
  if (!password) return null;

  const items = [
    { label: '8+ chars', ok: info.checks.minLength },
    { label: 'Uppercase', ok: info.checks.hasUpper },
    { label: 'Number', ok: info.checks.hasNumber },
    { label: 'Symbol', ok: info.checks.hasSymbol },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-2 pt-0.5"
    >
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-[#6B4350]">Password strength</span>
        <span className="font-semibold text-[#8C1D40]">{info.label}</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden bg-[#FCE4EA]">
        <motion.div
          className={`h-full ${info.colorClass}`}
          initial={{ width: 0 }}
          animate={{ width: `${info.barWidthPct}%` }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      <div className="flex flex-wrap gap-x-3.5 gap-y-1 text-[11px]">
        {items.map((item) => (
          <span
            key={item.label}
            className={`inline-flex items-center gap-1 transition-colors ${
              item.ok ? 'font-medium text-[#8C1D40]' : 'text-[#6B4350]/70'
            }`}
          >
            <Check className={`h-3 w-3 ${item.ok ? 'opacity-100' : 'opacity-30'}`} />
            {item.label}
          </span>
        ))}
      </div>
    </motion.div>
  );
}

interface AuthButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  loadingText?: string;
  showArrow?: boolean;
  variant?: 'primary' | 'secondary' | 'outline';
}

export function AuthButton({
  children,
  loading = false,
  loadingText,
  showArrow = true,
  variant = 'primary',
  disabled,
  className = '',
  ...props
}: AuthButtonProps) {
  const styles =
    variant === 'primary'
      ? 'bg-gradient-to-r from-[#2D0613] via-[#5E122C] to-[#8C1D40] text-white hover:brightness-110 shadow-[0_14px_30px_-14px_rgba(78,15,36,0.65)]'
      : variant === 'secondary'
        ? 'bg-[#FCE4EA] text-[#4E0F24] hover:bg-[#F7D1DC]'
        : 'border border-[#C89D7C]/50 bg-white text-[#450D20] hover:border-[#450D20] hover:bg-[#FBF6F3]';

  return (
    <motion.button
      whileTap={disabled || loading ? undefined : { scale: 0.99 }}
      disabled={disabled || loading}
      className={`group inline-flex h-12 w-full items-center justify-center gap-2.5 whitespace-nowrap rounded-full px-6 text-[12px] font-semibold tracking-[0.14em] uppercase transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${styles} ${className}`}
      {...(props as object)}
    >
      {loading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>{loadingText || 'Please wait...'}</span>
        </>
      ) : (
        <>
          <span>{children}</span>
          {showArrow && (
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          )}
        </>
      )}
    </motion.button>
  );
}

export function GoogleAuthButton({
  label = 'Continue with Google',
  loading = false,
  onClick,
}: {
  label?: string;
  loading?: boolean;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      whileTap={loading ? undefined : { scale: 0.99 }}
      disabled={loading}
      onClick={onClick}
      className="inline-flex h-12 w-full items-center justify-center gap-3 whitespace-nowrap rounded-full border border-[#C89D7C]/45 bg-white px-5 text-[13px] font-medium text-[#2D141C] shadow-xs transition-all duration-200 hover:border-[#450D20]/45 hover:bg-[#FBF6F3] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin text-[#8C1D40]" />
      ) : (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          />
        </svg>
      )}
      <span>{label}</span>
    </motion.button>
  );
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <motion.div
      role="alert"
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-start gap-2.5 border border-[#8C1D40]/30 bg-[#FCE4EA]/80 px-3.5 py-3 text-[12.5px] leading-relaxed text-[#4E0F24]"
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#8C1D40]" />
      <span>{message}</span>
    </motion.div>
  );
}

export function FormSuccess({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <motion.div
      role="status"
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-start gap-2.5 border border-[#8C1D40]/22 bg-[#FFF5F7] px-3.5 py-3 text-[12.5px] leading-relaxed text-[#8C1D40]"
    >
      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </motion.div>
  );
}

export function VerificationNotice({
  email,
  title = 'Verification email required',
  message,
}: {
  email?: string;
  title?: string;
  message: string;
}) {
  return (
    <div className="flex items-start gap-3 border border-[#8C1D40]/20 bg-[#FCE4EA]/60 px-4 py-3.5 text-[12.5px] text-[#4E0F24]">
      <MailCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#8C1D40]" />
      <div>
        <p className="font-semibold text-[#8C1D40]">{title}</p>
        <p className="mt-0.5 leading-relaxed text-[#6B4350]">
          {message}
          {email ? ` (${email})` : ''}
        </p>
      </div>
    </div>
  );
}

export function AuthDivider({ label = 'or' }: { label?: string }) {
  return (
    <div className="relative my-5 flex items-center justify-center">
      <div className="h-px w-full bg-[#8C1D40]/14" />
      <span className="relative bg-white px-3.5 text-[11px] font-medium tracking-[0.14em] text-[#6B4350] uppercase">
        {label}
      </span>
      <div className="h-px w-full bg-[#8C1D40]/14" />
    </div>
  );
}
