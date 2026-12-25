import { type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { APPROVED_LOGO_SRC } from '../../data/storeData';
import { FloatingPetalsBackground } from '../editorial/FloatingPetalsBackground';

const AUTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function AuthPetalsCanvas({ density = 26 }: { density?: number }) {
  const intensity = Math.max(0.55, Math.min(1.35, density / 24));
  return <FloatingPetalsBackground mode="modal" intensity={intensity} />;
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
  /** Render the left stage as a decorated velvet-wine museum arch portrait showcase */
  portraitMode?: boolean;
  /** Optional accent companion photos displayed softly beside the centerpiece arch */
  companionImages?: [string, string];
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
  portraitMode = false,
  companionImages,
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
    <div className="fixed inset-0 z-[70] flex h-screen w-screen flex-col overflow-y-auto bg-[#FBF6F3] text-[#2D141C] lg:overflow-hidden">
      {/* Mobile / Compact Header */}
      <div className="lg:hidden">
        <AuthHeader onBack={onBack} rightSlot={headerAction} />
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-12">
        {/* LEFT SIDE: ~58% Velvet Wine Museum Stage (Portrait Mode) or Full-Bleed Floral Photo */}
        <section
          className={`relative flex flex-col justify-between overflow-hidden text-white lg:col-span-7 lg:h-screen ${
            portraitMode
              ? 'min-h-[420px] bg-gradient-to-br from-[#1C040B] via-[#3F0B1D] to-[#681632] sm:min-h-[480px]'
              : 'min-h-[260px] bg-[#4E0F24] sm:min-h-[320px]'
          }`}
        >
          {portraitMode ? (
            <>
              {/* Ambient Gold & Rose Silk Glows */}
              <div className="pointer-events-none absolute -left-24 -top-16 h-96 w-96 rounded-full bg-[#E5B84B]/14 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-24 right-0 h-[420px] w-[420px] rounded-full bg-[#E89EB6]/16 blur-3xl" />
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.045]"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 1px 1px, #FBF6F3 1px, transparent 0)',
                  backgroundSize: '26px 26px',
                }}
              />
            </>
          ) : (
            <>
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
            </>
          )}

          {/* Multi-flower petals drifting gently across the portrait stage */}
          <div className="absolute inset-0 z-10 overflow-hidden opacity-80">
            <AuthPetalsCanvas density={portraitMode ? 24 : 22} />
          </div>

          {/* Desktop Top Back Link */}
          <div className="relative z-20 hidden items-center justify-between px-10 pt-7 lg:flex">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[#E9CEB7]/40 bg-[#2A0612]/45 px-4 py-2 text-[11.5px] font-medium tracking-[0.1em] text-[#FBF6F3] uppercase backdrop-blur-sm transition-colors hover:bg-[#FBF6F3] hover:text-[#3A0A1A]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to SUNFLORA</span>
            </button>
            <div className="rounded-full bg-white/95 px-4 py-1.5 shadow-sm ring-1 ring-[#E9CEB7]/45">
              <img
                src={APPROVED_LOGO_SRC}
                alt="SUNFLORA"
                className="h-6 w-auto object-contain mix-blend-multiply"
              />
            </div>
          </div>

          {/* Centerpiece Decorated Cathedral Arch Portrait Showcase */}
          {portraitMode && (
            <div className="relative z-20 flex flex-1 items-center justify-center px-6 pt-6 pb-2 sm:px-10 lg:pt-2">
              <div className="relative flex items-center justify-center">
                {/* Soft Companion Portrait Left (Desktop) */}
                {companionImages?.[0] && (
                  <motion.div
                    initial={{ opacity: 0, x: -16, rotate: -7 }}
                    animate={{ opacity: 0.72, x: 0, rotate: -7 }}
                    transition={{ duration: 0.9, delay: 0.25, ease: AUTH_EASE }}
                    className="hidden -mr-10 mt-14 w-[148px] shrink-0 overflow-hidden rounded-t-[999px] rounded-b-xl bg-[#FBF6F3]/92 p-1.5 shadow-[0_26px_48px_-20px_rgba(0,0,0,0.65)] ring-1 ring-[#E9CEB7]/45 xl:block"
                  >
                    <div className="aspect-[3/3.8] overflow-hidden rounded-t-[999px] rounded-b-lg bg-[#2D141C]">
                      <img
                        src={companionImages[0]}
                        alt=""
                        aria-hidden="true"
                        style={{
                          filter: 'contrast(1.04) saturate(0.9) sepia(0.08) brightness(1.0)',
                        }}
                        className="h-full w-full object-cover object-[50%_26%]"
                      />
                    </div>
                  </motion.div>
                )}

                {/* Main Hero Cathedral Arch Frame */}
                <motion.div
                  initial={{ opacity: 0, y: 26, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.8, ease: AUTH_EASE }}
                  className="relative z-10 w-[270px] sm:w-[320px] lg:w-[348px] xl:w-[372px]"
                >
                  {/* Delicate Outer Champagne Halo Arch */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-3.5 -top-3.5 h-[98%] w-[98%] rounded-t-[999px] rounded-b-[28px] border border-[#E9CEB7]/38"
                  />

                  {/* Subtle Double-Bordered Ivory & Gold Arch Frame */}
                  <div className="relative overflow-hidden rounded-t-[999px] rounded-b-[26px] bg-gradient-to-b from-[#FFFFFF] via-[#FBF5F0] to-[#EADAD2] p-2.5 shadow-[0_38px_80px_-24px_rgba(0,0,0,0.82)] ring-1 ring-[#E9CEB7]/75">
                    <div className="relative aspect-[3.7/4.55] overflow-hidden rounded-t-[999px] rounded-b-[18px] bg-[#2D141C]">
                      <motion.img
                        src={image}
                        alt={imageAlt}
                        initial={{ scale: 1.06 }}
                        animate={{ scale: 1.01 }}
                        transition={{ duration: 1.25, ease: AUTH_EASE }}
                        style={{
                          filter:
                            'contrast(1.05) saturate(0.94) sepia(0.06) brightness(1.03)',
                        }}
                        className="h-full w-full object-cover object-[56%_18%]"
                      />
                      {/* Soft Wine-Rose Vignette to blend edges seamlessly */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background:
                            'radial-gradient(ellipse at 55% 46%, rgba(255,246,240,0) 48%, rgba(34,6,15,0.38) 100%)',
                        }}
                      />
                      {/* Gentle Bottom Label Scrim */}
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-[#1E040C]/72 via-[#1E040C]/16 to-transparent px-4 pb-3.5 pt-10">
                        <span className="text-[9.5px] font-semibold tracking-[0.22em] text-[#F6D68B] uppercase">
                          Sunflower Muse
                        </span>
                        <span className="font-editorial text-[13px] italic text-[#FBF6F3]">
                          Est. Mathura
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Floating Champagne Pill Badge */}
                  <motion.div
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#E9CEB7]/70 bg-[#2A0612]/95 px-4 py-1 text-[9.5px] font-semibold tracking-[0.22em] text-[#F6D68B] uppercase shadow-lg backdrop-blur-md"
                  >
                    ◆ Hand-Tied With Love ◆
                  </motion.div>
                </motion.div>

                {/* Soft Companion Portrait Right (Desktop) */}
                {companionImages?.[1] && (
                  <motion.div
                    initial={{ opacity: 0, x: 16, rotate: 7 }}
                    animate={{ opacity: 0.72, x: 0, rotate: 7 }}
                    transition={{ duration: 0.9, delay: 0.32, ease: AUTH_EASE }}
                    className="hidden -ml-10 mt-16 w-[142px] shrink-0 overflow-hidden rounded-t-[999px] rounded-b-xl bg-[#FBF6F3]/92 p-1.5 shadow-[0_26px_48px_-20px_rgba(0,0,0,0.65)] ring-1 ring-[#E9CEB7]/45 xl:block"
                  >
                    <div className="aspect-[3/3.8] overflow-hidden rounded-t-[999px] rounded-b-lg bg-[#2D141C]">
                      <img
                        src={companionImages[1]}
                        alt=""
                        aria-hidden="true"
                        style={{
                          filter: 'contrast(1.04) saturate(0.9) sepia(0.08) brightness(1.0)',
                        }}
                        className="h-full w-full object-cover object-[46%_20%]"
                      />
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          )}

          {/* Editorial Copy Overlay */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.14, ease: AUTH_EASE }}
            className={`relative z-20 flex flex-col px-6 sm:px-10 lg:px-14 ${
              portraitMode
                ? 'items-center pb-7 pt-7 text-center lg:pb-8 lg:pt-5'
                : 'flex-1 justify-end py-8 sm:py-10 lg:py-12'
            }`}
          >
            {!portraitMode && (
              <p className="text-[11px] font-semibold tracking-[0.22em] text-[#FCE4EA] uppercase">
                Mathura · Floral Boutique
              </p>
            )}
            <h2
              className={`font-editorial leading-[1.08] tracking-[-0.02em] text-white ${
                portraitMode
                  ? 'text-[26px] sm:text-[32px] lg:text-[36px]'
                  : 'mt-3 text-[28px] sm:text-[38px] lg:text-[50px]'
              }`}
              style={{ textWrap: 'balance' }}
            >
              {editorialHeadline}
            </h2>
            <p
              className={`font-editorial mt-2 italic leading-relaxed text-[#F2DCE3] ${
                portraitMode
                  ? 'max-w-md text-[14.5px] sm:text-[16px]'
                  : 'max-w-lg text-[16px] sm:text-[19px]'
              }`}
            >
              “{editorialQuote}”
            </p>

            {/* Bottom Signature */}
            <div
              className={`flex w-full items-center justify-between border-t border-[#E9CEB7]/25 pt-3.5 ${
                portraitMode ? 'mt-5 max-w-xl' : 'mt-6 lg:mt-10 lg:pt-5'
              }`}
            >
              <div className="text-left">
                <p className="text-[12px] font-semibold tracking-[0.2em] text-white uppercase">
                  {editorialBottomTitle}
                </p>
                <p className="mt-0.5 text-[11.5px] text-[#E9CEB7]/90">
                  {editorialBottomSubtitle}
                </p>
              </div>
              <p className="hidden text-[11px] italic text-white/75 sm:block">
                Every Bloom Has a Story.
              </p>
            </div>
          </motion.div>
        </section>

        {/* RIGHT SIDE: ~42% (5 cols on 12) Crisp Porcelain & Blush Form Sanctuary */}
        <section className="relative flex min-h-0 flex-col overflow-x-clip bg-gradient-to-b from-[#FFFFFF] via-[#FBF6F3] to-[#F4E4E9]/55 px-5 py-8 sm:px-10 lg:col-span-5 lg:h-screen lg:overflow-y-auto lg:px-12 lg:py-10">
          {/* Soft ambient floating petals behind the form card */}
          <div className="pointer-events-none fixed inset-y-0 right-0 z-0 hidden opacity-45 lg:block lg:w-[41.6667%]">
            <AuthPetalsCanvas density={12} />
          </div>
          <div className="pointer-events-none absolute inset-0 z-0 opacity-45 lg:hidden">
            <AuthPetalsCanvas density={10} />
          </div>

          {/* Botanical Corner Flourish */}
          <BotanicalRoseSprig className="pointer-events-none absolute -right-8 -top-6 z-0 h-44 w-44 opacity-90 sm:h-52 sm:w-52" />
          <BotanicalRoseSprig className="pointer-events-none absolute -bottom-10 -left-10 z-0 h-40 w-40 rotate-180 opacity-65" />

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: AUTH_EASE }}
            className="relative z-10 mx-auto my-auto w-full max-w-[440px] rounded-2xl border border-[#C89D7C]/32 bg-white/96 p-6 shadow-[0_30px_68px_-30px_rgba(68,14,32,0.28)] backdrop-blur-sm sm:p-8"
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
