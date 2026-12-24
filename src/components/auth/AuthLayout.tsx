import { useEffect, useRef, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { APPROVED_LOGO_SRC } from '../../data/storeData';

const AUTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface AuthPetal {
  x: number;
  y: number;
  size: number;
  vx: number;
  vy: number;
  rot: number;
  rotSpeed: number;
  tilt: number;
  tiltSpeed: number;
  swayPhase: number;
  swayAmp: number;
  opacity: number;
  inner: string;
  mid: string;
  outer: string;
}

const AUTH_PETAL_COLORS = [
  { inner: '#d94f75', mid: '#a6264b', outer: '#6f132e' },
  { inner: '#ffe5ec', mid: '#f3adc1', outer: '#d57491' },
  { inner: '#ffffff', mid: '#fef0f4', outer: '#ecc8d4' },
  { inner: '#f4c7d3', mid: '#d4859a', outer: '#a44d66' },
  { inner: '#e56f90', mid: '#b42e57', outer: '#7c1937' },
];

export function AuthPetalsCanvas({ density = 26 }: { density?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = canvas.parentElement?.clientWidth || window.innerWidth;
    let height = canvas.parentElement?.clientHeight || window.innerHeight;
    let dpr = Math.min(2, window.devicePixelRatio || 1);
    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;

    const makePetal = (scatterY = true): AuthPetal => {
      const pal = AUTH_PETAL_COLORS[Math.floor(Math.random() * AUTH_PETAL_COLORS.length)];
      return {
        x: Math.random() * width,
        y: scatterY ? Math.random() * height : -40 - Math.random() * 60,
        size: 13 + Math.random() * 20,
        vx: (Math.random() - 0.35) * 16,
        vy: 14 + Math.random() * 22,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.9,
        tilt: Math.random() * Math.PI * 2,
        tiltSpeed: 0.6 + Math.random() * 0.9,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 12 + Math.random() * 20,
        opacity: 0.35 + Math.random() * 0.42,
        ...pal,
      };
    };

    let petals: AuthPetal[] = [];

    const resize = () => {
      width = canvas.parentElement?.clientWidth || window.innerWidth;
      height = canvas.parentElement?.clientHeight || window.innerHeight;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (petals.length === 0) {
        petals = Array.from({ length: width < 640 ? Math.min(14, density) : density }, () =>
          makePetal(true)
        );
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const draw = (p: AuthPetal) => {
      const s = p.size;
      const fx = 0.38 + 0.62 * Math.abs(Math.cos(p.tilt));
      const fy = 0.85 + 0.15 * Math.sin(p.tilt * 1.2);

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(fx, fy);
      ctx.globalAlpha = p.opacity;

      const grad = ctx.createRadialGradient(-s * 0.08, -s * 0.16, s * 0.04, 0, s * 0.12, s * 0.82);
      grad.addColorStop(0, p.inner);
      grad.addColorStop(0.55, p.mid);
      grad.addColorStop(1, p.outer);
      ctx.fillStyle = grad;

      ctx.beginPath();
      ctx.moveTo(0, s * 0.5);
      ctx.bezierCurveTo(-s * 0.58, s * 0.28, -s * 0.54, -s * 0.34, -s * 0.08, -s * 0.46);
      ctx.quadraticCurveTo(0, -s * 0.36, s * 0.08, -s * 0.46);
      ctx.bezierCurveTo(s * 0.54, -s * 0.34, s * 0.58, s * 0.28, 0, s * 0.5);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.lineWidth = Math.max(0.5, s * 0.024);
      ctx.stroke();

      ctx.restore();
    };

    if (prefersReduced) {
      ctx.clearRect(0, 0, width, height);
      petals.forEach(draw);
      return () => ro.disconnect();
    }

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      elapsed += dt;
      ctx.clearRect(0, 0, width, height);

      const breeze = Math.sin(elapsed * 0.4) * 10;
      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.x += (p.vx + breeze + Math.sin(elapsed * 0.85 + p.swayPhase) * p.swayAmp) * dt;
        p.y += p.vy * dt;
        p.rot += p.rotSpeed * dt;
        p.tilt += p.tiltSpeed * dt;

        if (p.y > height + 50) {
          petals[i] = makePetal(false);
        }
        if (p.x > width + 50) p.x = -35;
        if (p.x < -50) p.x = width + 35;

        draw(p);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [density]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

/** Delicate inline botanical rose SVG accent gently swaying on form panel corners */
export function BotanicalRoseSprig({ className = '' }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 180 180"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      animate={{ rotate: [-1.5, 1.5, -1.5] }}
      transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
    >
      {/* Graceful stem curve */}
      <path
        d="M160 18C126 52 94 94 56 150"
        stroke="#8C1D40"
        strokeOpacity="0.16"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Leaves */}
      <path
        d="M118 60C98 54 88 42 84 30C102 32 114 42 118 60Z"
        fill="#FCE4EA"
        stroke="#8C1D40"
        strokeOpacity="0.22"
        strokeWidth="1"
      />
      <path
        d="M94 96C114 96 128 106 134 120C114 120 100 112 94 96Z"
        fill="#FCE4EA"
        stroke="#8C1D40"
        strokeOpacity="0.22"
        strokeWidth="1"
      />
      {/* Stylized layered rose bloom */}
      <g transform="translate(128,44)">
        <circle r="24" fill="#FCE4EA" fillOpacity="0.72" />
        <path
          d="M0 -20C12 -18 22 -8 18 6C14 18 -2 22 -12 16C-22 8 -20 -10 -10 -16C-6 -19 -2 -20 0 -20Z"
          fill="#F7D1DC"
          stroke="#8C1D40"
          strokeOpacity="0.22"
          strokeWidth="1"
        />
        <path
          d="M0 -12C8 -10 12 -2 8 6C4 12 -6 12 -10 6C-14 -2 -8 -10 0 -12Z"
          fill="#E598AE"
          fillOpacity="0.55"
        />
        <path
          d="M-3 -4C1 -8 7 -5 6 1C5 6 -2 7 -5 3C-7 0 -5 -3 -3 -4Z"
          fill="#8C1D40"
          fillOpacity="0.45"
        />
      </g>
      {/* Secondary bud */}
      <g transform="translate(76,120)">
        <circle r="13" fill="#FCE4EA" fillOpacity="0.65" />
        <path
          d="M0 -10C7 -7 9 3 4 9C-2 12 -9 7 -8 0C-8 -6 -4 -10 0 -10Z"
          fill="#F2BACB"
          fillOpacity="0.7"
          stroke="#8C1D40"
          strokeOpacity="0.2"
          strokeWidth="0.9"
        />
      </g>
    </motion.svg>
  );
}

interface AuthHeaderProps {
  onBack: () => void;
  rightSlot?: ReactNode;
}

export function AuthHeader({ onBack, rightSlot }: AuthHeaderProps) {
  return (
    <div className="relative z-20 flex items-center justify-between gap-4 border-b border-[#8C1D40]/12 bg-white/88 px-5 py-3.5 backdrop-blur-md sm:px-8">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 whitespace-nowrap text-[12px] font-medium text-[#8C1D40] transition-colors hover:text-[#4E0F24]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Store</span>
      </button>

      <button
        type="button"
        onClick={onBack}
        aria-label="SUNFLORA Home"
        className="flex shrink-0 items-center"
      >
        <img
          src={APPROVED_LOGO_SRC}
          alt="SUNFLORA — Flowers, Gifts & Happiness"
          className="h-8 w-auto object-contain mix-blend-multiply sm:h-9"
        />
      </button>

      <div className="flex items-center justify-end">{rightSlot}</div>
    </div>
  );
}

interface AuthLayoutProps {
  image: string;
  imageAlt: string;
  editorialHeadline: ReactNode;
  editorialQuote: string;
  editorialBottomTitle?: string;
  editorialBottomSubtitle?: string;
  kicker: string;
  title: ReactNode;
  description: string;
  onBack: () => void;
  headerAction?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthLayout({
  image,
  imageAlt,
  editorialHeadline,
  editorialQuote,
  editorialBottomTitle = 'SUNFLORA',
  editorialBottomSubtitle = 'Flowers, Gifts & Happiness.',
  kicker,
  title,
  description,
  onBack,
  headerAction,
  children,
  footer,
}: AuthLayoutProps) {
  return (
    <div className="fixed inset-0 z-[70] flex h-screen w-screen flex-col overflow-y-auto bg-[#FFF5F7] text-[#2D141C] lg:overflow-hidden">
      {/* Mobile / Compact Header */}
      <div className="lg:hidden">
        <AuthHeader onBack={onBack} rightSlot={headerAction} />
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-12">
        {/* LEFT SIDE: ~55% (7 cols on 12) Full-Height Floral Photography + Animated Petals */}
        <section className="relative flex min-h-[260px] flex-col justify-between overflow-hidden bg-[#4E0F24] text-white sm:min-h-[320px] lg:col-span-7 lg:h-screen">
          <motion.img
            src={image}
            alt={imageAlt}
            referrerPolicy="no-referrer"
            initial={{ scale: 1.07, opacity: 0.82 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.15, ease: AUTH_EASE }}
            className="absolute inset-0 h-full w-full object-cover"
          />

          {/* Measured Wine-Rose Scrim for luxurious readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#3A091A]/88 via-[#4E0F24]/45 to-[#4E0F24]/28" />

          {/* Gently drifting crimson, blush & white rose petals over photograph */}
          <div className="absolute inset-0 z-10 overflow-hidden opacity-85">
            <AuthPetalsCanvas density={22} />
          </div>

          {/* Desktop Top Back Link */}
          <div className="relative z-20 hidden items-center justify-between px-10 pt-8 lg:flex">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 whitespace-nowrap border border-white/30 bg-[#4E0F24]/35 px-4 py-2 text-[12px] font-medium tracking-[0.08em] text-white backdrop-blur-sm transition-colors hover:bg-white hover:text-[#4E0F24]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to SUNFLORA</span>
            </button>
            <div className="bg-white/95 px-3 py-1.5 shadow-sm">
              <img
                src={APPROVED_LOGO_SRC}
                alt="SUNFLORA"
                className="h-7 w-auto object-contain mix-blend-multiply"
              />
            </div>
          </div>

          {/* Editorial Copy Overlay */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.12, ease: AUTH_EASE }}
            className="relative z-20 flex flex-1 flex-col justify-end px-6 py-8 sm:px-10 sm:py-10 lg:px-14 lg:py-12"
          >
            <p className="text-[11px] font-semibold tracking-[0.22em] text-[#FCE4EA] uppercase">
              Mathura · Floral Boutique
            </p>
            <h2
              className="font-editorial mt-3 text-[28px] leading-[1.08] tracking-[-0.02em] text-white sm:text-[38px] lg:text-[50px]"
              style={{ textWrap: 'balance' }}
            >
              {editorialHeadline}
            </h2>
            <p className="font-editorial mt-3 max-w-lg text-[16px] italic leading-relaxed text-[#FCE4EA] sm:text-[19px]">
              “{editorialQuote}”
            </p>

            {/* Bottom Signature */}
            <div className="mt-6 flex items-center justify-between border-t border-white/25 pt-4 lg:mt-10 lg:pt-5">
              <div>
                <p className="text-[13px] font-semibold tracking-[0.18em] text-white uppercase">
                  {editorialBottomTitle}
                </p>
                <p className="mt-0.5 text-[12px] text-[#FCE4EA]/90">
                  {editorialBottomSubtitle}
                </p>
              </div>
              <p className="hidden text-[11.5px] italic text-white/80 sm:block">
                Every Bloom Has a Story.
              </p>
            </div>
          </motion.div>
        </section>

        {/* RIGHT SIDE: ~45% (5 cols on 12) Crisp White & Blush Form Sanctuary */}
        <section className="relative flex min-h-0 flex-col overflow-x-clip bg-gradient-to-b from-white via-[#FFF9FA] to-[#FCE4EA]/45 px-5 py-8 sm:px-10 lg:col-span-5 lg:h-screen lg:overflow-y-auto lg:px-12 lg:py-10">
          {/* Soft ambient floating petals behind the form card */}
          <div className="pointer-events-none fixed inset-y-0 right-0 z-0 hidden opacity-40 lg:block lg:w-[41.6667%]">
            <AuthPetalsCanvas density={12} />
          </div>
          <div className="pointer-events-none absolute inset-0 z-0 opacity-40 lg:hidden">
            <AuthPetalsCanvas density={10} />
          </div>

          {/* Botanical Corner Flourish */}
          <BotanicalRoseSprig className="pointer-events-none absolute -right-8 -top-6 z-0 h-44 w-44 opacity-90 sm:h-52 sm:w-52" />
          <BotanicalRoseSprig className="pointer-events-none absolute -bottom-10 -left-10 z-0 h-40 w-40 rotate-180 opacity-65" />

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: AUTH_EASE }}
            className="relative z-10 mx-auto my-auto w-full max-w-[440px] border border-[#8C1D40]/14 bg-white/95 p-6 shadow-[0_28px_64px_-32px_rgba(140,29,64,0.28)] backdrop-blur-sm sm:p-8"
          >
            {/* Desktop quick link row */}
            {headerAction && (
              <div className="mb-4 hidden items-center justify-end lg:flex">
                {headerAction}
              </div>
            )}

            <p className="text-[11px] font-semibold tracking-[0.2em] text-[#8C1D40] uppercase">
              {kicker}
            </p>
            <h1
              className="font-editorial mt-2 text-[28px] leading-[1.12] tracking-[-0.02em] text-[#2D141C] sm:text-[34px]"
              style={{ textWrap: 'balance' }}
            >
              {title}
            </h1>
            <p className="mt-2.5 text-[14px] leading-[1.6] text-[#6B4350]">
              {description}
            </p>

            <div className="mt-6">{children}</div>

            {footer && (
              <div className="mt-6 border-t border-[#8C1D40]/12 pt-4 text-center text-[11.5px] leading-relaxed text-[#6B4350]">
                {footer}
              </div>
            )}
          </motion.div>
        </section>
      </div>
    </div>
  );
}
