import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Cake,
  CalendarHeart,
  Check,
  Flower2,
  Gift,
  Heart,
  HeartHandshake,
  Palette,
  PartyPopper,
  Plus,
  RotateCcw,
  Sparkles,
  Star,
  Sun,
  UserRound,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import type { CityConfig, StoreProduct } from '../../data/storeData';
import { FloatingPetalsBackground } from '../editorial/FloatingPetalsBackground';

interface GiftFinderModalProps {
  open: boolean;
  products: StoreProduct[];
  activeCity: CityConfig;
  onClose: () => void;
  onSelectProduct: (p: StoreProduct) => void;
  onQuickAdd: (p: StoreProduct) => void;
}

type SlideId = 'occasion' | 'recipient' | 'budget' | 'color' | 'type' | 'results';

const SLIDES: { id: SlideId; num: string; label: string; icon: typeof Sparkles }[] = [
  { id: 'occasion', num: '01', label: 'Occasion', icon: CalendarHeart },
  { id: 'recipient', num: '02', label: 'For Whom', icon: HeartHandshake },
  { id: 'budget', num: '03', label: 'Budget', icon: Wallet },
  { id: 'color', num: '04', label: 'Palette', icon: Palette },
  { id: 'type', num: '05', label: 'Format', icon: Gift },
  { id: 'results', num: '06', label: 'Matches', icon: Sparkles },
];

const OCCASION_OPTIONS = [
  {
    id: 'Birthday',
    label: 'Birthday',
    hint: 'Red roses & dark truffle box',
    icon: Cake,
    image: '/src/assets/images/roses_truffle_combo_real_1798128232221.jpg',
  },
  {
    id: 'Anniversary',
    label: 'Anniversary',
    hint: 'Ruby roses, blush peonies & lilies',
    icon: Heart,
    image: '/src/assets/images/velvet_rose_korean_1798126023498.jpg',
  },
  {
    id: 'Thank You',
    label: 'Thank You',
    hint: 'Single golden sunflower stem',
    icon: Sun,
    image: '/src/assets/images/single_sunflower_stem.jpg',
  },
  {
    id: 'Congratulations',
    label: 'Congratulations',
    hint: 'Sunflowers, roses & ribbon gift box',
    icon: PartyPopper,
    image: '/src/assets/images/hero_sunflora_bouquet_1798097326986.jpg',
  },
  {
    id: 'Get Well Soon',
    label: 'Get Well Soon',
    hint: 'White tulips, lavender & daisies vase',
    icon: Flower2,
    image: '/src/assets/images/pastel_meadow_vase_1798126024947.jpg',
  },
  {
    id: 'Just Because',
    label: 'Just Because',
    hint: 'Single blush garden rose stem',
    icon: Sparkles,
    image: '/src/assets/images/single_blush_rose_stem.jpg',
  },
];

const RECIPIENT_OPTIONS = [
  {
    id: 'Partner',
    label: 'Partner',
    hint: 'Crimson & ivory garden rose duo',
    icon: Heart,
    image: '/src/assets/images/double_red_white_roses.jpg',
  },
  {
    id: 'Friend',
    label: 'Friend',
    hint: 'Golden sunflowers & chamomile spiral',
    icon: Users,
    image: '/src/assets/images/golden_sunshine_spiral_1798126025901.jpg',
  },
  {
    id: 'Parents',
    label: 'Parents',
    hint: 'Sacred lotus, marigold & jasmine',
    icon: HeartHandshake,
    image: '/src/assets/images/lotus_marigold_festive_1798128231219.jpg',
  },
  {
    id: 'Colleague',
    label: 'Colleague',
    hint: 'Minimal damask rose soy candle',
    icon: Gift,
    image: '/src/assets/images/rose_soy_candle_1798126042138.jpg',
  },
  {
    id: 'Self',
    label: 'Myself',
    hint: 'A bright sunflower just for you',
    icon: UserRound,
    image: '/src/assets/images/sunflora_muse_closeup.jpg',
  },
];

const BUDGET_OPTIONS = [
  {
    id: 'under-700',
    label: 'Under ₹700',
    hint: 'Single crimson rose, tulip & small gifts',
    max: 700,
    tag: 'Thoughtful',
    image: '/src/assets/images/single_red_rose_stem.jpg',
  },
  {
    id: 'under-1100',
    label: 'Under ₹1,100',
    hint: 'Golden sunflower & chamomile wrap',
    max: 1100,
    tag: 'Most Popular',
    image: '/src/assets/images/product_sunflower_radiance_1798097328262.jpg',
  },
  {
    id: 'any',
    label: 'Any Budget',
    hint: 'Blush velvet hatbox & couture hampers',
    max: 99999,
    tag: 'Couture Edit',
    image: '/src/assets/images/blush_garden_hatbox_1798126025038.jpg',
  },
];

const COLOR_OPTIONS = [
  {
    id: 'any',
    label: 'Any Colour',
    hint: 'Mixed roses, sunflowers, lilies & lavender',
    swatches: ['#8C1D40', '#F5B51B', '#FAF5F0', '#8469BA'],
    image: '/src/assets/images/sunflora_editorial_hero_1798115308305.jpg',
  },
  {
    id: 'red-pink',
    label: 'Red & Blush',
    hint: 'Crimson red & blush pink garden roses',
    swatches: ['#8C1D40', '#C94E77', '#F7C7D4'],
    image: '/src/assets/images/red_blush_roses_bouquet.jpg',
  },
  {
    id: 'yellow',
    label: 'Golden Yellow',
    hint: 'Sunlit golden sunflowers & chamomile',
    swatches: ['#D98A00', '#F5B51B', '#FFE58F'],
    image: '/src/assets/images/product_sunflower_radiance_1798097328262.jpg',
  },
  {
    id: 'white',
    label: 'White & Ivory',
    hint: 'Pearl ivory roses, white lilies & orchids',
    swatches: ['#FAF7F5', '#EDE2DC', '#D8C7BC'],
    image: '/src/assets/images/pure_white_dome_1798126025813.jpg',
  },
  {
    id: 'lavender-blue',
    label: 'Lavender & Blue',
    hint: 'Purple French lavender & woodland bluebells',
    swatches: ['#637ED1', '#8A70BD', '#C7B8EA'],
    image: '/src/assets/images/lavender_bluebell_bouquet.jpg',
  },
];

const GIFT_TYPE_OPTIONS = [
  {
    id: 'any',
    label: 'Surprise Me',
    hint: 'Fresh bouquet, gift box & note card',
    image: '/src/assets/images/sunflora_delivery_prep_1798115304839.jpg',
  },
  {
    id: 'flowers',
    label: 'Bouquets & Stems',
    hint: 'Blush & white peonies, roses & single stems',
    image: '/src/assets/images/peony_blush_white_bouquet_1798128228564.jpg',
  },
  {
    id: 'gifts',
    label: 'Chocolates & Candles',
    hint: 'Dark truffles, gold pralines & rose candle',
    image: '/src/assets/images/chocolates_and_candle.jpg',
  },
  {
    id: 'combos',
    label: 'Combos & Hampers',
    hint: 'Red roses, cream teddy & gift box trio',
    image: '/src/assets/images/product_rose_teddy_combo_1798097328481.jpg',
  },
  {
    id: 'plants',
    label: 'Vases & Plants',
    hint: 'Pothos, peace lily & ceramic planters',
    image: '/src/assets/images/sunflora_green_living_1798115308061.jpg',
  },
];

const DARK_IMAGES = new Set([
  '/src/assets/images/natural_bouquet_daisies_1798103518593.jpg',
  '/src/assets/images/real_bouquet_daisies_1798097743761.jpg',
]);

const DRAWER_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Floating luxury Gift Finder icon button anchored on the homepage.
 * Opens the animated slide-over Gift Finder Studio.
 */
export function GiftFinderFab({ onClick }: { onClick: () => void }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={{ opacity: 0, y: 24, scale: 0.88 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 0.6, duration: 0.55, ease: DRAWER_EASE }}
      whileHover={{ y: -4, scale: 1.03 }}
      whileTap={{ scale: 0.96 }}
      aria-label="Open SUNFLORA Gift Finder"
      className="group fixed bottom-5 right-5 z-40 flex items-center gap-3 rounded-full border border-[#F6D68B]/60 bg-gradient-to-r from-[#20040D] via-[#4A0F24] to-[#7A1937] p-1.5 pr-2 text-left text-white shadow-[0_22px_50px_-14px_rgba(45,6,19,0.75)] ring-1 ring-white/15 backdrop-blur-md transition-shadow hover:shadow-[0_28px_60px_-12px_rgba(122,25,55,0.8)] sm:bottom-7 sm:right-7 sm:pr-5"
    >
      {/* Gentle breathing champagne halo */}
      <motion.span
        aria-hidden="true"
        animate={{ scale: [1, 1.18, 1], opacity: [0.45, 0.08, 0.45] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute inset-0 rounded-full border border-[#F6D68B]/65"
      />

      {/* Real bouquet thumbnail orb */}
      <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border-2 border-[#F6D68B]/85 shadow-inner sm:h-12 sm:w-12">
        <img
          src="/src/assets/images/velvet_rose_korean_1798126023498.jpg"
          alt="Gift Finder"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <span className="absolute inset-0 flex items-center justify-center bg-[#2D0613]/28">
          <Gift className="h-4 w-4 text-[#FFF4D6] drop-shadow" strokeWidth={2} />
        </span>
      </span>

      {/* Expandable label */}
      <span className="hidden flex-col sm:flex">
        <span className="inline-flex items-center gap-1 text-[9.5px] font-semibold tracking-[0.2em] text-[#F6D68B] uppercase">
          <Sparkles className="h-2.5 w-2.5" />
          Curated Guide
        </span>
        <span className="font-editorial flex items-center gap-1.5 text-[18px] leading-tight text-white">
          Gift Finder
          <ArrowRight className="h-3.5 w-3.5 text-[#F6D68B] transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      </span>
    </motion.button>
  );
}

export function GiftFinderModal({
  open,
  products,
  activeCity,
  onClose,
  onSelectProduct,
  onQuickAdd,
}: GiftFinderModalProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [direction, setDirection] = useState(1);

  const [occasion, setOccasion] = useState('Birthday');
  const [relation, setRelation] = useState('Partner');
  const [budgetId, setBudgetId] = useState('any');
  const [colorId, setColorId] = useState('any');
  const [giftType, setGiftType] = useState('any');
  const [apiMatches, setApiMatches] = useState<StoreProduct[] | null>(null);

  // Close with Escape + lock background scroll while slide drawer is open
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  // Fetch live matches from Express backend API when user views results slide
  useEffect(() => {
    if (!open || stepIdx !== 5) return;
    let cancelled = false;
    fetch('/api/gift-finder', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ occasion, recipient: relation, budgetId, colorId, giftType }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { ok?: boolean; products?: StoreProduct[] } | null) => {
        if (!cancelled && data?.ok && Array.isArray(data.products) && data.products.length > 0) {
          setApiMatches(data.products);
        }
      })
      .catch(() => {
        // gracefully keep local matches
      });
    return () => {
      cancelled = true;
    };
  }, [open, stepIdx, occasion, relation, budgetId, colorId, giftType]);

  const goToStep = (next: number) => {
    setApiMatches(null);
    setDirection(next >= stepIdx ? 1 : -1);
    setStepIdx(Math.max(0, Math.min(SLIDES.length - 1, next)));
  };

  const resetAll = () => {
    setOccasion('Birthday');
    setRelation('Partner');
    setBudgetId('any');
    setColorId('any');
    setGiftType('any');
    setApiMatches(null);
    goToStep(0);
  };

  const localRecommendations = useMemo(() => {
    const budget = BUDGET_OPTIONS.find((b) => b.id === budgetId)?.max ?? 99999;
    const strict = products.filter((p) => {
      const okBudget = p.price <= budget;
      const okOcc =
        p.occasions.some((o) => o.toLowerCase() === occasion.toLowerCase()) ||
        (occasion === 'Just Because' && p.category === 'flowers');
      const okColor =
        colorId === 'any' ||
        (p.colors?.includes(
          colorId as 'red-pink' | 'yellow' | 'white' | 'lavender-blue'
        ) ??
          false);
      const okType =
        giftType === 'any' ||
        p.category === giftType ||
        (giftType === 'plants' &&
          (p.menuSection === 'plants-vases' || p.menuSection === 'lilies-orchids'));
      return okBudget && okOcc && okColor && okType;
    });
    if (strict.length > 0) return { list: strict.slice(0, 8), isExact: true };
    const relaxed = products.filter(
      (p) =>
        p.price <= budget &&
        (giftType === 'any' ||
          p.category === giftType ||
          (giftType === 'plants' && p.menuSection === 'plants-vases'))
    );
    const pool = relaxed.length > 0 ? relaxed : products.filter((p) => p.price <= budget);
    return { list: pool.slice(0, 8), isExact: false };
  }, [products, occasion, budgetId, colorId, giftType]);

  const activeList = apiMatches && apiMatches.length > 0 ? apiMatches : localRecommendations.list;
  const activeSlide = SLIDES[stepIdx];
  const progressPct = ((stepIdx + 1) / SLIDES.length) * 100;
  const activeBudgetLabel = BUDGET_OPTIONS.find((b) => b.id === budgetId)?.label ?? 'Any Budget';
  const activeColorLabel = COLOR_OPTIONS.find((c) => c.id === colorId)?.label ?? 'Any Colour';
  const activeTypeLabel = GIFT_TYPE_OPTIONS.find((t) => t.id === giftType)?.label ?? 'Surprise Me';

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="SUNFLORA Gift Finder Slide Studio"
          className="fixed inset-0 z-[75] flex justify-end"
        >
          {/* Frosted Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#1B030A]/65 backdrop-blur-sm"
          />

          {/* Right-Side Animated Slide-Over Studio */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 280, damping: 32, mass: 0.9 }}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 flex h-full w-full max-w-[820px] flex-col overflow-hidden border-l border-[#E9CEB7]/40 bg-[#FBF6F3] text-[#2A1019] shadow-[-28px_0_80px_-20px_rgba(20,3,9,0.65)]"
          >
            {/* Subtle drifting botanical petals inside the slide drawer */}
            <FloatingPetalsBackground mode="modal" intensity={0.35} />

            {/* Velvet Wine-Noir Slide Header */}
            <div className="relative z-10 shrink-0 overflow-hidden bg-gradient-to-br from-[#20040D] via-[#450D20] to-[#741835] px-5 pt-5 pb-4 text-[#FBF6F3] sm:px-8 sm:pt-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-[#F6D68B]/14 blur-3xl"
              />

              <div className="relative flex items-start justify-between gap-4">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.26em] text-[#F6D68B] uppercase">
                    <Sparkles className="h-3.5 w-3.5" />
                    Gift Concierge · {activeCity.name}
                  </p>
                  <h2 className="font-editorial mt-1 text-[30px] leading-[1.06] text-white sm:text-[38px]">
                    Find the perfect{' '}
                    <span className="italic text-[#F6D68B]">surprise.</span>
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => goToStep(5)}
                    className="hidden items-center gap-1.5 rounded-full border border-[#F6D68B]/40 bg-[#F6D68B]/15 px-3.5 py-1.5 text-[10.5px] font-semibold text-[#FFF4D6] transition-colors hover:bg-[#F6D68B] hover:text-[#2D0613] sm:inline-flex"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#F6D68B]" />
                    <span className="tabular-nums">{localRecommendations.list.length} matches</span>
                  </button>
                  <button
                    type="button"
                    onClick={resetAll}
                    title="Reset preferences"
                    aria-label="Reset Gift Finder"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close Gift Finder"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors hover:bg-white hover:text-[#2D0613]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Clickable 6-Icon Slide Navigation Rail */}
              <div className="relative mt-5 grid grid-cols-6 gap-1.5 sm:gap-2">
                {SLIDES.map((s, idx) => {
                  const Icon = s.icon;
                  const isCurrent = idx === stepIdx;
                  const isDone = idx < stepIdx;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => goToStep(idx)}
                      className={`group relative flex flex-col items-center gap-1.5 rounded-2xl border px-1 py-2 text-center transition-all ${
                        isCurrent
                          ? 'border-[#F6D68B] bg-white/14 text-white shadow-sm'
                          : isDone
                            ? 'border-white/20 bg-white/8 text-[#F2DCE3] hover:bg-white/14'
                            : 'border-white/12 bg-transparent text-white/55 hover:border-white/25 hover:text-white/90'
                      }`}
                    >
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-full transition-all ${
                          isCurrent
                            ? 'scale-105 bg-[#F6D68B] text-[#2D0613] shadow-md'
                            : isDone
                              ? 'bg-[#F2CFD9]/25 text-[#F6D68B]'
                              : 'bg-white/10 text-white/75'
                        }`}
                      >
                        {isDone && !isCurrent ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Icon className="h-3.5 w-3.5" />
                        )}
                      </span>
                      <span className="hidden text-[9.5px] font-semibold tracking-[0.06em] uppercase sm:block">
                        {s.label}
                      </span>
                      <span className="text-[9.5px] font-semibold opacity-80 sm:hidden">
                        {s.num}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Smooth Champagne Progress Bar */}
              <div className="relative mt-3.5 h-1 w-full overflow-hidden rounded-full bg-white/15">
                <motion.div
                  animate={{ width: `${progressPct}%` }}
                  transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                  className="h-full rounded-full bg-gradient-to-r from-[#F2CFD9] via-[#F6D68B] to-[#FFF2C6]"
                />
              </div>
            </div>

            {/* Scrollable Real-Photo Content Area */}
            <div className="relative z-10 min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-8 sm:py-7">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={activeSlide.id}
                  custom={direction}
                  initial={{ opacity: 0, x: direction > 0 ? 34 : -34 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: direction > 0 ? -34 : 34 }}
                  transition={{ duration: 0.28, ease: DRAWER_EASE }}
                >
                  {/* SLIDE 01 · OCCASION */}
                  {activeSlide.id === 'occasion' && (
                    <div>
                      <p className="text-[10.5px] font-semibold tracking-[0.22em] text-[#9E6B4F] uppercase">
                        Step 01 of 05 · Pick the Moment
                      </p>
                      <h3 className="font-editorial mt-1 text-[28px] text-[#2A1019] sm:text-[32px]">
                        What are we{' '}
                        <span className="italic text-[#7A1937]">celebrating?</span>
                      </h3>
                      <div className="mt-5 grid grid-cols-2 gap-3.5 sm:grid-cols-3">
                        {OCCASION_OPTIONS.map((opt, i) => {
                          const Icon = opt.icon;
                          const active = occasion === opt.id;
                          return (
                            <motion.button
                              key={opt.id}
                              type="button"
                              initial={{ opacity: 0, y: 14 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: i * 0.04, duration: 0.32, ease: DRAWER_EASE }}
                              whileHover={{ y: -3 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => {
                                setOccasion(opt.id);
                                goToStep(1);
                              }}
                              className={`group relative flex flex-col overflow-hidden rounded-t-[999px] rounded-b-2xl border bg-white p-1.5 text-center shadow-xs transition-all ${
                                active
                                  ? 'border-[#3A0A1A] ring-2 ring-[#C89D7C]/75'
                                  : 'border-[#C89D7C]/35 hover:border-[#8C1D40]/60 hover:shadow-md'
                              }`}
                            >
                              <div className="relative aspect-[4/4.3] overflow-hidden rounded-t-[999px] rounded-b-xl bg-[#F5E8EC]">
                                <img
                                  src={opt.image}
                                  alt={opt.label}
                                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                                />
                                <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#240610]/70 to-transparent" />
                                <span
                                  className={`absolute bottom-2 left-1/2 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full shadow-md transition-colors ${
                                    active
                                      ? 'bg-[#F6D68B] text-[#2D0613]'
                                      : 'bg-white/95 text-[#7A1937] group-hover:bg-[#3A0A1A] group-hover:text-[#F6D68B]'
                                  }`}
                                >
                                  <Icon className="h-3.5 w-3.5" />
                                </span>
                              </div>
                              <div className="px-2 pt-2.5 pb-2">
                                <p className="font-editorial text-[19px] leading-tight text-[#2A1019]">
                                  {opt.label}
                                </p>
                                <p className="mt-0.5 text-[10.5px] leading-snug text-[#6B4350]">
                                  {opt.hint}
                                </p>
                              </div>
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* SLIDE 02 · RECIPIENT */}
                  {activeSlide.id === 'recipient' && (
                    <div>
                      <p className="text-[10.5px] font-semibold tracking-[0.22em] text-[#9E6B4F] uppercase">
                        Step 02 of 05 · Someone Special
                      </p>
                      <h3 className="font-editorial mt-1 text-[28px] text-[#2A1019] sm:text-[32px]">
                        Who is this{' '}
                        <span className="italic text-[#7A1937]">for?</span>
                      </h3>
                      <div className="mt-5 grid grid-cols-2 gap-3.5 sm:grid-cols-3">
                        {RECIPIENT_OPTIONS.map((opt, i) => {
                          const Icon = opt.icon;
                          const active = relation === opt.id;
                          return (
                            <motion.button
                              key={opt.id}
                              type="button"
                              initial={{ opacity: 0, y: 14 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: i * 0.045, duration: 0.32, ease: DRAWER_EASE }}
                              whileHover={{ y: -3 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => {
                                setRelation(opt.id);
                                goToStep(2);
                              }}
                              className={`group overflow-hidden rounded-t-[999px] rounded-b-2xl border bg-white p-1.5 text-center shadow-xs transition-all ${
                                active
                                  ? 'border-[#3A0A1A] ring-2 ring-[#C89D7C]/75'
                                  : 'border-[#C89D7C]/35 hover:border-[#8C1D40]/60 hover:shadow-md'
                              }`}
                            >
                              <div className="relative aspect-[4/4.3] overflow-hidden rounded-t-[999px] rounded-b-xl bg-[#F5E8EC]">
                                <img
                                  src={opt.image}
                                  alt={opt.label}
                                  className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-110"
                                />
                                <span
                                  className={`absolute bottom-2 left-1/2 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full shadow-md ${
                                    active
                                      ? 'bg-[#F6D68B] text-[#2D0613]'
                                      : 'bg-white/95 text-[#7A1937] group-hover:bg-[#3A0A1A] group-hover:text-[#F6D68B]'
                                  }`}
                                >
                                  <Icon className="h-3.5 w-3.5" />
                                </span>
                              </div>
                              <div className="px-2 pt-2.5 pb-2">
                                <p className="font-editorial text-[19px] leading-tight text-[#2A1019]">
                                  {opt.label}
                                </p>
                                <p className="mt-0.5 text-[10.5px] text-[#6B4350]">
                                  {opt.hint}
                                </p>
                              </div>
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* SLIDE 03 · BUDGET */}
                  {activeSlide.id === 'budget' && (
                    <div>
                      <p className="text-[10.5px] font-semibold tracking-[0.22em] text-[#9E6B4F] uppercase">
                        Step 03 of 05 · Comfortable Range
                      </p>
                      <h3 className="font-editorial mt-1 text-[28px] text-[#2A1019] sm:text-[32px]">
                        Choose your{' '}
                        <span className="italic text-[#7A1937]">budget.</span>
                      </h3>
                      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                        {BUDGET_OPTIONS.map((opt, i) => {
                          const active = budgetId === opt.id;
                          return (
                            <motion.button
                              key={opt.id}
                              type="button"
                              initial={{ opacity: 0, y: 14 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: i * 0.06, duration: 0.34, ease: DRAWER_EASE }}
                              whileHover={{ y: -4 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => {
                                setBudgetId(opt.id);
                                goToStep(3);
                              }}
                              className={`group flex flex-col overflow-hidden rounded-3xl border bg-white p-2 text-left shadow-xs transition-all ${
                                active
                                  ? 'border-[#3A0A1A] ring-2 ring-[#C89D7C]/75'
                                  : 'border-[#C89D7C]/35 hover:border-[#8C1D40]/60 hover:shadow-lg'
                              }`}
                            >
                              <div className="relative aspect-[4/3.6] overflow-hidden rounded-2xl bg-[#F5E8EC]">
                                <img
                                  src={opt.image}
                                  alt={opt.label}
                                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-108"
                                />
                                <span className="absolute left-2.5 top-2.5 rounded-full bg-[#2D0613]/85 px-2.5 py-0.5 text-[9.5px] font-semibold tracking-[0.14em] text-[#F6D68B] uppercase backdrop-blur-xs">
                                  {opt.tag}
                                </span>
                              </div>
                              <div className="p-3">
                                <span className="font-editorial block text-[26px] text-[#2A1019] tabular-nums">
                                  {opt.label}
                                </span>
                                <span className="mt-1 block text-[11.5px] leading-relaxed text-[#6B4350]">
                                  {opt.hint}
                                </span>
                              </div>
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* SLIDE 04 · COLOUR PALETTE */}
                  {activeSlide.id === 'color' && (
                    <div>
                      <p className="text-[10.5px] font-semibold tracking-[0.22em] text-[#9E6B4F] uppercase">
                        Step 04 of 05 · Visual Mood
                      </p>
                      <h3 className="font-editorial mt-1 text-[28px] text-[#2A1019] sm:text-[32px]">
                        Pick a colour{' '}
                        <span className="italic text-[#7A1937]">palette.</span>
                      </h3>
                      <div className="mt-5 grid grid-cols-2 gap-3.5 sm:grid-cols-3">
                        {COLOR_OPTIONS.map((opt, i) => {
                          const active = colorId === opt.id;
                          return (
                            <motion.button
                              key={opt.id}
                              type="button"
                              initial={{ opacity: 0, y: 14 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: i * 0.045, duration: 0.32, ease: DRAWER_EASE }}
                              whileHover={{ y: -3 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => {
                                setColorId(opt.id);
                                goToStep(4);
                              }}
                              className={`group overflow-hidden rounded-2xl border bg-white p-1.5 text-left shadow-xs transition-all ${
                                active
                                  ? 'border-[#3A0A1A] ring-2 ring-[#C89D7C]/75'
                                  : 'border-[#C89D7C]/35 hover:border-[#8C1D40]/60 hover:shadow-md'
                              }`}
                            >
                              <div className="relative aspect-[16/11] overflow-hidden rounded-xl bg-[#F5E8EC]">
                                <img
                                  src={opt.image}
                                  alt={opt.label}
                                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                                />
                                <div className="absolute bottom-2 left-2 flex items-center -space-x-1.5">
                                  {opt.swatches.map((hex) => (
                                    <span
                                      key={hex}
                                      className="h-5 w-5 rounded-full border-2 border-white shadow-sm"
                                      style={{ backgroundColor: hex }}
                                    />
                                  ))}
                                </div>
                              </div>
                              <div className="px-2 pt-2.5 pb-1.5">
                                <span className="font-editorial block text-[19px] text-[#2A1019]">
                                  {opt.label}
                                </span>
                                <span className="block text-[10.5px] text-[#6B4350]">
                                  {opt.hint}
                                </span>
                              </div>
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* SLIDE 05 · GIFT FORMAT */}
                  {activeSlide.id === 'type' && (
                    <div>
                      <p className="text-[10.5px] font-semibold tracking-[0.22em] text-[#9E6B4F] uppercase">
                        Step 05 of 05 · Final Touch
                      </p>
                      <h3 className="font-editorial mt-1 text-[28px] text-[#2A1019] sm:text-[32px]">
                        What kind of{' '}
                        <span className="italic text-[#7A1937]">gift?</span>
                      </h3>
                      <div className="mt-5 grid grid-cols-2 gap-3.5 sm:grid-cols-3">
                        {GIFT_TYPE_OPTIONS.map((opt, i) => {
                          const active = giftType === opt.id;
                          return (
                            <motion.button
                              key={opt.id}
                              type="button"
                              initial={{ opacity: 0, y: 14 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: i * 0.045, duration: 0.32, ease: DRAWER_EASE }}
                              whileHover={{ y: -3 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => {
                                setGiftType(opt.id);
                                goToStep(5);
                              }}
                              className={`group overflow-hidden rounded-2xl border bg-white p-1.5 text-left shadow-xs transition-all ${
                                active
                                  ? 'border-[#3A0A1A] ring-2 ring-[#C89D7C]/75'
                                  : 'border-[#C89D7C]/35 hover:border-[#8C1D40]/60 hover:shadow-md'
                              }`}
                            >
                              <div className="aspect-[4/3.3] overflow-hidden rounded-xl bg-[#F5E8EC]">
                                <img
                                  src={opt.image}
                                  alt={opt.label}
                                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                                />
                              </div>
                              <div className="px-2 pt-2.5 pb-1.5">
                                <p className="font-editorial text-[19px] text-[#2A1019]">
                                  {opt.label}
                                </p>
                                <p className="text-[10.5px] text-[#6B4350]">
                                  {opt.hint}
                                </p>
                              </div>
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* SLIDE 06 · CURATED MATCHES */}
                  {activeSlide.id === 'results' && (
                    <div>
                      <div className="flex flex-wrap items-end justify-between gap-3">
                        <div>
                          <p className="text-[10.5px] font-semibold tracking-[0.22em] text-[#9E6B4F] uppercase">
                            {localRecommendations.isExact
                              ? 'Handpicked For You'
                              : 'Closest Curated Picks'}
                          </p>
                          <h3 className="font-editorial mt-1 text-[28px] text-[#2A1019] sm:text-[32px]">
                            For <span className="italic text-[#7A1937]">{relation}</span> ·{' '}
                            {occasion}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={resetAll}
                          className="rounded-full border border-[#C89D7C]/45 bg-white px-4 py-1.5 text-[11px] font-semibold text-[#7A1937] hover:bg-[#450D20] hover:text-white"
                        >
                          Start Over
                        </button>
                      </div>

                      {/* Editable Preference Pills */}
                      <div className="mt-3.5 flex flex-wrap gap-1.5 text-[10.5px]">
                        {[
                          { label: occasion, step: 0 },
                          { label: relation, step: 1 },
                          { label: activeBudgetLabel, step: 2 },
                          { label: activeColorLabel, step: 3 },
                          { label: activeTypeLabel, step: 4 },
                        ].map((chip) => (
                          <button
                            key={`${chip.step}-${chip.label}`}
                            type="button"
                            onClick={() => goToStep(chip.step)}
                            className="rounded-full border border-[#C89D7C]/45 bg-white px-3 py-1 font-medium text-[#450D20] transition-colors hover:border-[#7A1937] hover:bg-[#F5E8EC]"
                          >
                            {chip.label} ✎
                          </button>
                        ))}
                      </div>

                      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {activeList.map((item, i) => {
                          const isDark = DARK_IMAGES.has(item.image);
                          const savings = item.mrp && item.mrp > item.price ? Math.round(((item.mrp - item.price) / item.mrp) * 100) : 0;
                          return (
                            <motion.article
                              key={item.id}
                              initial={{ opacity: 0, y: 16 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: i * 0.05, duration: 0.34, ease: DRAWER_EASE }}
                              className="group flex flex-col overflow-hidden rounded-3xl border border-[#C89D7C]/35 bg-white p-2 shadow-xs transition-all hover:-translate-y-1 hover:shadow-xl"
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  onClose();
                                  onSelectProduct(item);
                                }}
                                className={`relative aspect-[4/3.8] overflow-hidden rounded-t-[999px] rounded-b-2xl ${
                                  isDark ? 'bg-[#23282B]' : 'bg-[#F8F3F0]'
                                }`}
                              >
                                <img
                                  src={item.image}
                                  alt={item.imageAlt}
                                  className={`h-full w-full transition-transform duration-700 group-hover:scale-108 ${
                                    isDark
                                      ? 'object-contain p-2'
                                      : item.blendMultiply
                                        ? 'object-contain p-3 mix-blend-multiply'
                                        : 'object-cover'
                                  }`}
                                />
                                {savings > 0 && (
                                  <span className="absolute left-3 top-3 rounded-full bg-[#3A0A1A]/88 px-2.5 py-0.5 text-[9.5px] font-semibold text-[#F6D68B] shadow-xs">
                                    Save {savings}%
                                  </span>
                                )}
                              </button>

                              <div className="flex flex-1 flex-col px-2 pt-3 pb-2">
                                <div className="flex items-center justify-between gap-2">
                                  <p className="truncate text-[9.5px] font-semibold tracking-[0.14em] text-[#9E6B4F] uppercase">
                                    {item.flowerName || item.sourceLabel}
                                  </p>
                                  <span className="inline-flex shrink-0 items-center gap-0.5 text-[10.5px] font-semibold text-[#450D20]">
                                    <Star className="h-3 w-3 fill-[#F5B51B] text-[#F5B51B]" />
                                    {item.rating.toFixed(1)}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    onClose();
                                    onSelectProduct(item);
                                  }}
                                  className="mt-1 line-clamp-2 text-left font-editorial text-[20px] leading-snug text-[#2A1019] hover:text-[#7A1937]"
                                >
                                  {item.name}
                                </button>
                                <p className="mt-0.5 text-[11px] text-[#6B4350]">
                                  {item.sizeLabel} · {item.deliveryText}
                                </p>

                                <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#C89D7C]/20 pt-3">
                                  <div className="flex items-baseline gap-1.5">
                                    <span className="font-editorial text-[22px] font-medium tabular-nums text-[#2A1019]">
                                      ₹{item.price}
                                    </span>
                                    {item.mrp && item.mrp > item.price && (
                                      <span className="text-[11px] text-[#6B4350]/65 line-through tabular-nums">
                                        ₹{item.mrp}
                                      </span>
                                    )}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => onQuickAdd(item)}
                                    className="inline-flex h-9 items-center gap-1 rounded-full bg-gradient-to-r from-[#2D0613] to-[#6E1734] px-4 text-[10.5px] font-semibold tracking-[0.08em] text-white uppercase shadow-sm transition-all hover:brightness-110"
                                  >
                                    <Plus className="h-3.5 w-3.5" /> Add
                                  </button>
                                </div>
                              </div>
                            </motion.article>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Bottom Navigation Dock */}
            <div className="relative z-10 flex shrink-0 items-center justify-between gap-3 border-t border-[#C89D7C]/28 bg-white/95 px-5 py-3.5 backdrop-blur-md sm:px-8">
              <button
                type="button"
                disabled={stepIdx === 0}
                onClick={() => goToStep(stepIdx - 1)}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#C89D7C]/45 bg-[#FBF6F3] px-4 text-xs font-semibold text-[#450D20] transition-colors hover:border-[#450D20] disabled:opacity-35"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back</span>
              </button>

              <p className="hidden truncate text-[11px] font-medium text-[#6B4350] sm:block">
                {occasion} · {relation} · {activeBudgetLabel}
              </p>

              {stepIdx < SLIDES.length - 1 ? (
                <button
                  type="button"
                  onClick={() => goToStep(stepIdx + 1)}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#2D0613] via-[#5E122C] to-[#8C1D40] px-6 text-xs font-semibold tracking-[0.08em] text-white uppercase shadow-md transition-all hover:brightness-110"
                >
                  <span>{stepIdx === 4 ? 'Show Matches' : 'Next Slide'}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#3A0A1A] px-6 text-xs font-semibold tracking-[0.08em] text-white uppercase hover:bg-[#5E122C]"
                >
                  <span>Done</span>
                </button>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
