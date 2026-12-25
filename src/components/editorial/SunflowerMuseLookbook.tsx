import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Expand,
  Plus,
  Sparkles,
  X,
} from 'lucide-react';
import type { MenuSectionId, StoreProduct } from '../../data/storeData';

interface LookFrame {
  id: string;
  num: string;
  title: string;
  mood: string;
  caption: string;
  src: string;
  objectPos: string;
}

const LOOK_FRAMES: LookFrame[] = [
  {
    id: 'muse-hero',
    num: '01',
    title: 'Golden Gaze',
    mood: 'Cover Portrait',
    caption: 'A quiet glance held warm by one morning-cut golden sunflower.',
    src: '/src/assets/images/sunflora_muse_hero.jpg',
    objectPos: 'object-[54%_18%]',
  },
  {
    id: 'muse-closeup',
    num: '02',
    title: 'Quiet Bloom',
    mood: 'Editorial Close-Up',
    caption: 'Golden petals catching soft natural light — unhurried and personal.',
    src: '/src/assets/images/sunflora_muse_closeup.jpg',
    objectPos: 'object-[50%_28%]',
  },
  {
    id: 'muse-joy',
    num: '03',
    title: 'Pure Sunlight',
    mood: 'Candid Smile',
    caption: 'Sometimes a single wrapped stem says everything words cannot.',
    src: '/src/assets/images/sunflora_muse_joy.jpg',
    objectPos: 'object-[46%_20%]',
  },
  {
    id: 'muse-grace',
    num: '04',
    title: 'Soft Grace',
    mood: 'Studio Moment',
    caption: 'Pastel tones, delicate newsprint folds, and everyday warmth.',
    src: '/src/assets/images/sunflora_muse_grace.jpg',
    objectPos: 'object-[50%_20%]',
  },
  {
    id: 'muse-profile',
    num: '05',
    title: 'Golden Profile',
    mood: 'Side Silhouette',
    caption: 'Crafted to feel like a keepsake portrait, straight from the heart.',
    src: '/src/assets/images/sunflora_muse_profile.jpg',
    objectPos: 'object-[48%_22%]',
  },
];

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface SunflowerMuseLookbookProps {
  activeCityName: string;
  sunflowerProduct?: StoreProduct;
  onSelectProduct: (product: StoreProduct) => void;
  onQuickAdd: (product: StoreProduct) => void;
  onOpenBag: () => void;
  onOpenMenu: (opts?: { section?: MenuSectionId | 'all'; query?: string }) => void;
}

export function SunflowerMuseLookbook({
  activeCityName,
  sunflowerProduct,
  onSelectProduct,
  onQuickAdd,
  onOpenBag,
  onOpenMenu,
}: SunflowerMuseLookbookProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const activeFrame = LOOK_FRAMES[activeIdx] ?? LOOK_FRAMES[0];

  const handlePrev = () =>
    setActiveIdx((prev) => (prev - 1 + LOOK_FRAMES.length) % LOOK_FRAMES.length);
  const handleNext = () =>
    setActiveIdx((prev) => (prev + 1) % LOOK_FRAMES.length);

  useEffect(() => {
    if (!lightboxOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [lightboxOpen]);

  return (
    <section
      aria-label="The Sunflower Muse Campaign Lookbook"
      className="relative overflow-hidden border-y border-[#C89D7C]/30 bg-gradient-to-br from-[#1F040D] via-[#400B1D] to-[#631530] py-20 text-[#FBF6F3] sm:py-28"
    >
      {/* Subtle Ambient Gold & Rose Glows */}
      <div className="pointer-events-none absolute -left-24 top-10 h-96 w-96 rounded-full bg-[#E5B84B]/12 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-[420px] w-[420px] rounded-full bg-[#E89EB6]/14 blur-3xl" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, #FBF6F3 1px, transparent 0)',
          backgroundSize: '28px 28px',
        }}
      />

      <div className="relative mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
        {/* Top Magazine Spread Grid */}
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Narrative Column */}
          <div className="order-2 flex flex-col lg:order-1 lg:col-span-5">
            <div className="flex items-center gap-3">
              <span className="h-px w-9 bg-[#D8B294]" />
              <p className="text-[10.5px] font-semibold tracking-[0.26em] text-[#E9CEB7] uppercase">
                Studio Campaign · {activeCityName}
              </p>
            </div>

            <h2 className="font-editorial mt-4 text-[40px] font-normal leading-[1.02] tracking-[-0.02em] text-white sm:text-[52px] lg:text-[58px]">
              The Sunflower{' '}
              <span className="italic text-[#F6D68B]">Muse.</span>
            </h2>

            <p className="mt-5 max-w-md text-[14.5px] leading-[1.75] text-[#FBF6F3]/82">
              Real smiles, morning light, and one fresh golden sunflower wrapped in
              vintage newsprint. Our seasonal lookbook captures how a single thoughtful
              bloom turns an everyday moment into something unforgettable.
            </p>

            {/* Active Look Caption Card */}
            <div className="mt-7 border-y border-[#E9CEB7]/22 py-5">
              <div className="flex items-center justify-between gap-3">
                <span className="font-editorial text-[14px] italic text-[#F6D68B]">
                  Look {activeFrame.num} · {activeFrame.mood}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous look"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E9CEB7]/35 bg-white/6 text-[#FBF6F3] transition-colors hover:border-[#E9CEB7] hover:bg-white/16"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next look"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E9CEB7]/35 bg-white/6 text-[#FBF6F3] transition-colors hover:border-[#E9CEB7] hover:bg-white/16"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeFrame.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                >
                  <h3 className="font-editorial mt-2 text-[26px] font-normal text-white">
                    {activeFrame.title}
                  </h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#F2DCE3]/85">
                    {activeFrame.caption}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* CTAs */}
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              {sunflowerProduct && (
                <button
                  type="button"
                  onClick={() => onSelectProduct(sunflowerProduct)}
                  className="inline-flex h-11 items-center gap-2.5 whitespace-nowrap rounded-full bg-[#FBF6F3] px-6 text-[11px] font-semibold tracking-[0.14em] text-[#3A0A1A] uppercase shadow-[0_14px_30px_-14px_rgba(0,0,0,0.6)] transition-all hover:-translate-y-0.5 hover:bg-[#F7E5B8]"
                >
                  <span>Shop This Sunflower · ₹{sunflowerProduct.price}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => onOpenMenu({ section: 'sunflowers-brights', query: 'sunflower' })}
                className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-full border border-[#E9CEB7]/45 bg-white/8 px-6 text-[11px] font-semibold tracking-[0.14em] text-[#FBF6F3] uppercase backdrop-blur-sm transition-all hover:border-[#E9CEB7] hover:bg-white/16"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#F6D68B]" />
                <span>Explore Sunflower Edit</span>
              </button>
            </div>
          </div>

          {/* Right Centerpiece Grand Cathedral Arch Model Portrait */}
          <div className="order-1 lg:order-2 lg:col-span-7">
            <div className="relative mx-auto max-w-[540px]">
              {/* Subtle Back Halo Arch */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-4 top-5 h-[94%] w-[94%] rounded-t-[999px] rounded-b-[28px] border border-[#E9CEB7]/28"
              />

              {/* Double-Bordered Museum Arch Portrait */}
              <div className="relative bg-gradient-to-b from-[#FFFFFF] via-[#FBF5F1] to-[#EEDFD8] p-3 shadow-[0_40px_80px_-28px_rgba(0,0,0,0.75)] ring-1 ring-[#E9CEB7]/65 rounded-t-[999px] rounded-b-[28px]">
                <div className="relative aspect-[4/4.65] overflow-hidden rounded-t-[999px] rounded-b-[20px] bg-[#2D141C]">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={activeFrame.id}
                      src={activeFrame.src}
                      alt={`${activeFrame.title} — SUNFLORA Sunflower Muse editorial portrait`}
                      initial={{ opacity: 0.25, scale: 1.05 }}
                      animate={{ opacity: 1, scale: 1.01 }}
                      exit={{ opacity: 0.25, scale: 0.99 }}
                      transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
                      style={{
                        filter:
                          'contrast(1.04) saturate(0.92) sepia(0.06) brightness(1.02)',
                      }}
                      className={`h-full w-full cursor-pointer object-cover transition-transform duration-700 hover:scale-[1.04] ${activeFrame.objectPos}`}
                      onClick={() => setLightboxOpen(true)}
                    />
                  </AnimatePresence>

                  {/* Soft Editorial Film Vignette (quietly melts background edges) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(ellipse at 54% 48%, rgba(255,245,240,0) 48%, rgba(36,6,16,0.42) 100%)',
                    }}
                  />

                  {/* Bottom Scrim + Caption inside Arch */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-[#1E040C]/75 via-[#1E040C]/20 to-transparent px-6 pb-5 pt-16">
                    <div>
                      <p className="text-[9.5px] font-semibold tracking-[0.24em] text-[#F6D68B] uppercase">
                        {activeFrame.mood}
                      </p>
                      <p className="font-editorial text-[21px] text-white">
                        {activeFrame.title}
                      </p>
                    </div>
                    <span className="font-editorial text-[15px] italic text-[#E9CEB7] tabular-nums">
                      {activeFrame.num} / 05
                    </span>
                  </div>
                </div>
              </div>

              {/* Floating Expand Lightbox Button — Outside Arch so Zero Clipping */}
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="Open full-screen lookbook portrait"
                className="absolute right-4 top-6 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E9CEB7]/55 bg-[#2A0612]/88 text-[#FBF6F3] shadow-lg backdrop-blur-md transition-transform hover:scale-105 hover:bg-[#4E0F24]"
              >
                <Expand className="h-4 w-4 text-[#F6D68B]" />
              </button>

              {/* Floating Shop-The-Look Product Inset Card */}
              {sunflowerProduct && (
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
                  className="mt-5 flex items-center gap-3.5 rounded-2xl border border-[#E9CEB7]/45 bg-[#FBF6F3] p-2.5 text-[#2A1019] shadow-[0_24px_48px_-16px_rgba(0,0,0,0.65)] sm:absolute sm:-left-10 sm:bottom-8 sm:mt-0 sm:w-[278px]"
                >
                  <button
                    type="button"
                    onClick={() => onSelectProduct(sunflowerProduct)}
                    className="h-16 w-14 shrink-0 overflow-hidden rounded-t-full rounded-b-md bg-[#EFE8E2]"
                  >
                    <img
                      src={sunflowerProduct.image}
                      alt={sunflowerProduct.imageAlt}
                      className="h-full w-full object-contain p-0.5"
                    />
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="text-[9px] font-semibold tracking-[0.16em] text-[#9E6B4F] uppercase">
                      In This Look
                    </p>
                    <button
                      type="button"
                      onClick={() => onSelectProduct(sunflowerProduct)}
                      className="truncate text-left font-editorial text-[15px] leading-tight text-[#2A1019] hover:text-[#701633]"
                    >
                      {sunflowerProduct.name}
                    </button>
                    <p className="mt-0.5 text-[11px] font-semibold tabular-nums text-[#5B112A]">
                      ₹{sunflowerProduct.price}{' '}
                      <span className="font-normal text-[#6B4350]">· 1 stem</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onQuickAdd(sunflowerProduct);
                      onOpenBag();
                    }}
                    aria-label={`Add ${sunflowerProduct.name} to bag`}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#3A0A1A] text-white transition-transform hover:scale-105 hover:bg-[#6E1734]"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </motion.div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom 5-Portrait Interactive Magazine Filmstrip */}
        <div className="mt-16 border-t border-[#E9CEB7]/20 pt-10">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[10.5px] font-semibold tracking-[0.24em] text-[#E9CEB7] uppercase">
              ◆ Complete Lookbook Series (5 Portraits) ◆
            </p>
            <p className="text-[11px] italic text-[#F2DCE3]/75">
              Tap any portrait to inspect in full frame
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 lg:gap-5">
            {LOOK_FRAMES.map((frame, idx) => {
              const isActive = idx === activeIdx;
              return (
                <button
                  key={frame.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`group flex flex-col text-left transition-all duration-300 ${
                    isActive ? '-translate-y-1.5' : 'opacity-80 hover:opacity-100'
                  }`}
                >
                  <div
                    className={`overflow-hidden rounded-t-[999px] rounded-b-xl p-1.5 transition-all ${
                      isActive
                        ? 'bg-gradient-to-b from-[#F6D68B] to-[#C89D7C] shadow-[0_20px_38px_-16px_rgba(0,0,0,0.65)]'
                        : 'bg-white/15 ring-1 ring-white/25 group-hover:ring-[#E9CEB7]/65'
                    }`}
                  >
                    <div className="relative aspect-[3/3.45] overflow-hidden rounded-t-[999px] rounded-b-lg bg-[#2D141C]">
                      <img
                        src={frame.src}
                        alt={frame.title}
                        loading="lazy"
                        style={{
                          filter:
                            'contrast(1.04) saturate(0.92) sepia(0.06) brightness(1.02)',
                        }}
                        className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06] ${frame.objectPos}`}
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background:
                            'radial-gradient(ellipse at 50% 45%, transparent 52%, rgba(30,4,12,0.34) 100%)',
                        }}
                      />
                    </div>
                  </div>
                  <div className="mt-2.5 flex items-baseline justify-between gap-2 px-1">
                    <span
                      className={`font-editorial text-[16px] ${
                        isActive ? 'text-[#F6D68B]' : 'text-white'
                      }`}
                    >
                      {frame.title}
                    </span>
                    <span className="text-[10px] font-medium tracking-[0.12em] text-[#E9CEB7]/75 tabular-nums">
                      {frame.num}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Full-Screen Editorial Lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            role="dialog"
            aria-modal="true"
            aria-label={`${activeFrame.title} lookbook portrait`}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-[#140308]/94 p-4 backdrop-blur-md sm:p-8"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[92vh] w-full max-w-4xl flex-col items-center gap-5 md:flex-row md:gap-8"
            >
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close lookbook"
                className="absolute -top-2 right-0 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20 md:-right-4 md:-top-4"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="w-full max-w-[460px] shrink-0 overflow-hidden rounded-t-[999px] rounded-b-2xl bg-[#FBF6F3] p-2.5 shadow-2xl">
                <div className="aspect-[4/4.65] overflow-hidden rounded-t-[999px] rounded-b-xl bg-[#24050F]">
                  <img
                    src={activeFrame.src}
                    alt={activeFrame.title}
                    style={{
                      filter: 'contrast(1.04) saturate(0.92) sepia(0.06) brightness(1.02)',
                    }}
                    className={`h-full w-full object-cover ${activeFrame.objectPos}`}
                  />
                </div>
              </div>

              <div className="flex flex-1 flex-col text-center text-[#FBF6F3] md:text-left">
                <p className="text-[10.5px] font-semibold tracking-[0.26em] text-[#F6D68B] uppercase">
                  Look {activeFrame.num} / 05 · {activeFrame.mood}
                </p>
                <h3 className="font-editorial mt-2 text-4xl font-normal text-white">
                  {activeFrame.title}
                </h3>
                <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#F2DCE3]/85">
                  {activeFrame.caption}
                </p>

                <div className="mt-6 flex items-center justify-center gap-3 md:justify-start">
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="inline-flex h-10 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 text-xs font-medium text-white hover:bg-white/20"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex h-10 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 text-xs font-medium text-white hover:bg-white/20"
                  >
                    <span>Next</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                {sunflowerProduct && (
                  <button
                    type="button"
                    onClick={() => {
                      setLightboxOpen(false);
                      onSelectProduct(sunflowerProduct);
                    }}
                    className="mt-6 inline-flex h-11 items-center justify-center gap-2 self-center rounded-full bg-[#FBF6F3] px-6 text-[11px] font-semibold tracking-[0.14em] text-[#3A0A1A] uppercase hover:bg-[#F7E5B8] md:self-start"
                  >
                    <span>Shop {sunflowerProduct.name} · ₹{sunflowerProduct.price}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
