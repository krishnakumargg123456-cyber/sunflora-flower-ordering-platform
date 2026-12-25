import { z } from 'zod';
import type { PasswordStrengthInfo } from './types';

export const emailSchema = z
  .string()
  .trim()
  .min(1, 'Please enter your email address.')
  .email('Please enter a valid email address.');

export const indianMobileSchema = z
  .string()
  .trim()
  .transform((val) => val.replace(/[\s\-()]/g, '').replace(/^\+?91/, ''))
  .refine((val) => /^[6-9]\d{9}$/.test(val), {
    message: 'Enter a valid 10-digit Indian mobile number (starting with 6–9).',
  });

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters long.')
  .max(128, 'Password must be under 128 characters.');

export const loginFormSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Please enter your password.'),
  rememberMe: z.boolean().optional(),
});

export const registerFormSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Please enter your full name (at least 2 characters).')
      .max(80, 'Name must be under 80 characters.')
      .refine((v) => /[a-zA-Z\u0900-\u097F]/.test(v), {
        message: 'Please enter a valid name.',
      }),
    email: emailSchema,
    mobile: indianMobileSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Please confirm your password.'),
    acceptedTerms: z.boolean().refine((v) => v === true, {
      message: 'Please accept the Terms & Conditions and Privacy Policy to continue.',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match.',
  });

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(4, 'Enter the verification code sent to your email.'),
    newPassword: passwordSchema,
    confirmNewPassword: z.string().min(1, 'Please confirm your new password.'),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    path: ['confirmNewPassword'],
    message: 'New passwords do not match.',
  });

export const addressSchema = z.object({
  fullName: z.string().trim().min(2, 'Recipient name is required.'),
  mobile: indianMobileSchema,
  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Enter a valid 6-digit Indian PIN code.'),
  flat: z.string().trim().min(2, 'House / Flat number is required.'),
  street: z.string().trim().min(3, 'Street / Area is required.'),
  landmark: z.string().trim().optional().default(''),
  city: z.string().trim().min(2, 'City is required.'),
  state: z.string().trim().min(2, 'State is required.'),
  type: z.enum(['Home', 'Work', 'Other']),
  isDefault: z.boolean().optional().default(false),
});

export const reminderSchema = z.object({
  title: z.string().trim().min(2, 'Please give this reminder a short title.').max(60),
  occasion: z.enum(['Birthday', 'Anniversary', 'Wedding', 'Other']),
  date: z.string().min(1, 'Please pick a date.'),
  recipientName: z.string().trim().max(60).optional().default(''),
  notes: z.string().trim().max(240).optional().default(''),
  channel: z.enum(['Email', 'SMS', 'In-app']),
});

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters.').max(80),
  mobile: z
    .string()
    .trim()
    .transform((val) => val.replace(/[\s\-()]/g, '').replace(/^\+?91/, ''))
    .refine((val) => val === '' || /^[6-9]\d{9}$/.test(val), {
      message: 'Enter a valid 10-digit Indian mobile number (or leave blank).',
    }),
  dateOfBirth: z.string().optional().default(''),
  anniversaryDate: z.string().optional().default(''),
  city: z.string().trim().max(60).optional().default('Mathura'),
  pincode: z
    .string()
    .trim()
    .refine((v) => v === '' || /^\d{6}$/.test(v), {
      message: 'Enter a valid 6-digit PIN code.',
    })
    .optional()
    .default('281001'),
  bio: z.string().trim().max(240).optional().default(''),
  favoriteFlower: z.string().trim().max(60).optional().default('Garden Roses'),
  defaultDeliveryNote: z.string().trim().max(180).optional().default(''),
});

export function evaluatePasswordStrength(password: string): PasswordStrengthInfo {
  const checks = {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSymbol: /[^A-Za-z0-9]/.test(password),
  };

  if (!password) {
    return {
      score: 0,
      label: 'Too short',
      colorClass: 'bg-[#8C1D40]/20',
      barWidthPct: 0,
      checks,
    };
  }

  let pts = 0;
  if (checks.minLength) pts += 1;
  if (checks.hasUpper && checks.hasLower) pts += 1;
  if (checks.hasNumber) pts += 1;
  if (checks.hasSymbol) pts += 1;
  if (password.length >= 12) pts += 1;

  const score = Math.min(4, Math.max(1, pts - (checks.minLength ? 0 : 1))) as 0 | 1 | 2 | 3 | 4;

  if (!checks.minLength) {
    return {
      score: 1,
      label: 'Too short',
      colorClass: 'bg-[#B42E57]/70',
      barWidthPct: 24,
      checks,
    };
  }

  switch (score) {
    case 1:
      return { score: 1, label: 'Weak', colorClass: 'bg-[#B42E57]', barWidthPct: 30, checks };
    case 2:
      return { score: 2, label: 'Fair', colorClass: 'bg-[#C95A7A]', barWidthPct: 55, checks };
    case 3:
      return { score: 3, label: 'Strong', colorClass: 'bg-[#8C1D40]', barWidthPct: 80, checks };
    default:
      return { score: 4, label: 'Very strong', colorClass: 'bg-[#4E0F24]', barWidthPct: 100, checks };
  }
}

export function maskEmail(email: string): string {
  const trimmed = email.trim();
  const atIdx = trimmed.indexOf('@');
  if (atIdx <= 1) return trimmed || 'your email';
  const local = trimmed.slice(0, atIdx);
  const domain = trimmed.slice(atIdx + 1);
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}${'•'.repeat(Math.max(3, local.length - visible.length))}@${domain}`;
}
