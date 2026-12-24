import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Flower2,
  Heart,
  MapPin,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { getSellerById, resolveDeliveryLabel } from '../../data/cities';
import {
  FLOWER_MENU_SECTIONS,
  type CartItem,
  type CityConfig,
  type MenuSectionId,
  type PinZoneInfo,
  type StoreProduct,
} from '../../data/storeData';
import { AuthPetalsCanvas } from '../auth/AuthLayout';

type ColorFilter = 'all' | 'red-pink' | 'yellow' | 'white' | 'lavender-blue';

interface FlowerMenuModalProps {
  open: boolean;
  initialQuery?: string;
  initialOccasion?: string | null;
  initialSection?: MenuSectionId | 'all';
  activeCity: CityConfig;
  selectedPinZone: PinZoneInfo | null;
  products: StoreProduct[];
  cartItems: CartItem[];
  wishlistIds: string[];
  onClose: () => void;
  onOpenLocation: () => void;
  onOpenBag: () => void;
  onOpenBuilder: () => void;
  onSelectProduct: (product: StoreProduct) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (product: StoreProduct) => void;
  onUpdateProductQty: (productId: string, delta: number) => void;
}

const COLOR_FILTERS: { id: ColorFilter; label: string; dotHex?: string }[] = [
  { id: 'all', label: 'All Shades' },
  { id: 'red-pink', label: 'Rose & Pink', dotHex: '#C2355F' },
  { id: 'yellow', label: 'Golden & Yellow', dotHex: '#E7B02E' },
  { id: 'white', label: 'White & Ivory', dotHex: '#F7EFEF' },
  { id: 'lavender-blue', label: 'Blue & Lavender', dotHex: '#8469BA' },
];

const HERO_TRIPTYCH = [
  {
    src: '/src/assets/images/velvet_rose_korean_1798126023498.jpg',
    label: 'Korean Rose Wrap',
    rotate: -4,
    offsetY: 14,
  },
  {
    src: '/src/assets/images/peony_blush_white_bouquet_1798128228564.jpg',
    label: 'Blush Peonies',
    rotate: 0,
    offsetY: -8,
  },
  {
    src: '/src/assets/images/lotus_marigold_festive_1798128231219.jpg',
    label: 'Lotus & Marigold',
    rotate: 4,
    offsetY: 16,
  },
];

/** Delicate rose petal burst emitted directly from the + Add button */
function AddPetalBurst({ burstId }: { burstId: number }) {
  const petals = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => {
        const angle = (i / 10) * Math.PI * 2 + 0.25;
        const dist = 34 + (i % 3) * 16;
        return {
          key: `${burstId}-${i}`,
          dx: Math.cos(angle) * dist,
          dy: Math.sin(angle) * dist - 14,
          rot: (i % 2 === 0 ? 1 : -1) * (120 + i * 28),
          color: i % 3 === 0 ? '#8C1D40' : i % 3 === 1 ? '#F1A6BC' : '#FFFFFF',
        };
      }),
    [burstId]
  );

  return (
    <span className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-visible">
      <AnimatePresence>
        {petals.map((pt) => (
          <motion.span
            key={pt.key}
            initial={{ opacity: 0.95, x: 0, y: 0, scale: 0.55, rotate: 0 }}
            animate={{
              opacity: 0,
              x: pt.dx,
              y: pt.dy,
              scale: 1.05,
              rotate: pt.rot,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="absolute h-2.5 w-3.5 rounded-[55%_12%_55%_12%] border border-[#8C1D40]/15 shadow-xs"
            style={{ backgroundColor: pt.color }}
          />
        ))}
      </AnimatePresence>
    </span>
  );
}

/** Resilient product image frame honoring Zero-Broken-Image Policy */
function MenuProductImage({
  product,
}: {
  product: StoreProduct;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#FCE4EA] via-[#FFF5F7] to-[#F7D1DC] px-4 text-center text-[#8C1D40]">
        <Flower2 className="h-9 w-9 stroke-[1.4] opacity-70" />
        <span className="font-editorial text-sm">{product.name}</span>
      </div>
    );
  }

  return (
    <img
      src={product.image}
      alt={product.imageAlt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.06] ${
        product.blendMultiply
          ? 'object-contain p-5 mix-blend-multiply'
          : 'object-cover'
      }`}
    />
  );
}

export function FlowerMenuModal({
  open,
  initialQuery = '',
  initialOccasion = null,
  initialSection = 'all',
  activeCity,
  selectedPinZone,
  products,
  cartItems,
  wishlistIds,
  onClose,
  onOpenLocation,
  onOpenBag,
  onOpenBuilder,
  onSelectProduct,
  onToggleWishlist,
  onQuickAdd,
  onUpdateProductQty,
}: FlowerMenuModalProps) {
  const [activeSection, setActiveSection] = useState<MenuSectionId | 'all'>(initialSection);
  const [query, setQuery] = useState(initialQuery);
  const [occasionFilter, setOccasionFilter] = useState<string | null>(initialOccasion);
  const [colorFilter, setColorFilter] = useState<ColorFilter>('all');
  const [sameDayOnly, setSameDayOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');
  const [burstMap, setBurstMap] = useState<Record<string, number>>({});
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setQuery(initialQuery);
      setOccasionFilter(initialOccasion);
      setColorFilter('all');
      setSameDayOnly(false);
      setActiveSection(initialQuery.trim() || initialOccasion ? 'all' : initialSection);
    }
  }, [open, initialQuery, initialOccasion, initialSection]);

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

  const handleSelectSection = (id: MenuSectionId | 'all') => {
    setActiveSection(id);
    if (scrollRef.current && scrollRef.current.scrollTop > 360) {
      scrollRef.current.scrollTo({ top: 320, behavior: 'smooth' });
    }
  };

  const handleAddWithPetals = (product: StoreProduct) => {
    setBurstMap((prev) => ({ ...prev, [product.id]: (prev[product.id] ?? 0) + 1 }));
    onQuickAdd(product);
  };

  const sectionCounts = useMemo(() => {
    const map: Record<string, number> = { all: products.length };
    for (const sec of FLOWER_MENU_SECTIONS) {
      map[sec.id] = products.filter((p) => p.menuSection === sec.id).length;
    }
    return map;
  }, [products]);

  const startingPrice = useMemo(() => {
    if (products.length === 0) return 499;
    return Math.min(...products.map((p) => p.price));
  }, [products]);

  const visibleProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchSec = activeSection === 'all' || p.menuSection === activeSection;
      const matchOcc = !occasionFilter || p.occasions.includes(occasionFilter);
      const matchColor =
        colorFilter === 'all' || (p.colors && p.colors.includes(colorFilter));
      const cityAvail = p.cityAvailability[activeCity.id];
      const matchSameDay = !sameDayOnly || Boolean(cityAvail?.sameDayEligible);
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.sizeLabel.toLowerCase().includes(q) ||
        (p.fragrance ?? '').toLowerCase().includes(q) ||
        p.sourceLabel.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q)) ||
        p.occasions.some((o) => o.toLowerCase().includes(q));
      return matchSec && matchOcc && matchColor && matchSameDay && matchQ;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') return [...list].sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    return list;
  }, [products, activeSection, occasionFilter, colorFilter, sameDayOnly, activeCity.id, query, sortBy]);

  const cartQtyByProduct = useMemo(() => {
    const map: Record<string, number> = {};
    for (const item of cartItems) {
      map[item.productId] = (map[item.productId] ?? 0) + item.quantity;
    }
    return map;
  }, [cartItems]);

  const totalCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );
  const totalAmount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cartItems]
  );

  const hasExtraFilters =
    Boolean(query.trim()) ||
    Boolean(occasionFilter) ||
    colorFilter !== 'all' ||
    sameDayOnly ||
    activeSection !== 'all';

  const resetAllFilters = () => {
    setQuery('');
    setOccasionFilter(null);
    setColorFilter('all');
    setSameDayOnly(false);
    setActiveSection('all');
  };

  if (!open) return null;

  const groupedSections =
    activeSection === 'all'
      ? FLOWER_MENU_SECTIONS.map((sec) => ({
          section: sec,
          items: visibleProducts.filter((p) => p.menuSection === sec.id),
        })).filter((g) => g.items.length > 0)
      : FLOWER_MENU_SECTIONS.filter((sec) => sec.id === activeSection).map((sec) => ({
          section: sec,
          items: visibleProducts,
        }));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.28 }}
      role="dialog"
      aria-modal="true"
      aria-label="SUNFLORA Flower Menu"
      className="fixed inset-0 z-50 flex h-screen w-screen flex-col overflow-hidden bg-[#FFF5F7] text-[#2D141C]"
    >
      {/* Subtle Ambient Falling Rose Petals Across the Whole Catalogue Viewport */}
      <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden opacity-45">
        <AuthPetalsCanvas density={16} />
      </div>

      {/* Full-width Minimal Luxury Navigation Bar */}
      <header className="relative z-30 shrink-0 border-b border-[#8C1D40]/12 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
          <div className="flex min-w-0 items-center gap-4">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-xs font-medium tracking-[0.04em] text-[#8C1D40] transition-colors hover:text-[#B42E57]"
            >
              <ArrowLeft className="h-4 w-4 stroke-[1.6]" />
              <span className="hidden sm:inline">Back to Home</span>
            </button>
            <span className="hidden h-4 w-px bg-[#8C1D40]/18 sm:block" />
            <button
              type="button"
              onClick={onClose}
              className="font-editorial shrink-0 text-2xl font-medium tracking-[-0.02em] text-[#8C1D40]"
            >
              sunflora.
            </button>
          </div>

          <div className="hidden items-center gap-7 text-xs font-medium tracking-[0.04em] text-[#2D141C]/80 md:flex">
            <span className="whitespace-nowrap border-b border-[#8C1D40] pb-0.5 text-[#8C1D40]">
              Flower Menu ({products.length})
            </span>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenBuilder();
              }}
              className="whitespace-nowrap transition-colors hover:text-[#8C1D40]"
            >
              Make a Bunch
            </button>
          </div>

          <div className="flex shrink-0 items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={onOpenLocation}
              className="hidden items-center gap-1.5 whitespace-nowrap border border-[#8C1D40]/20 bg-[#FFF5F7] px-3 py-1.5 text-[11px] font-medium text-[#8C1D40] transition-colors hover:border-[#8C1D40] sm:inline-flex"
            >
              <MapPin className="h-3.5 w-3.5 text-[#B42E57]" />
              <span className="tabular-nums">
                {activeCity.name} · {selectedPinZone?.pincode ?? activeCity.defaultPincode}
              </span>
            </button>

            <motion.button
              key={totalCount}
              type="button"
              initial={totalCount > 0 ? { scale: 1.12 } : false}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 420, damping: 18 }}
              onClick={onOpenBag}
              aria-label={`Open bag (${totalCount} items)`}
              className="inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap bg-[#8C1D40] px-4 text-xs font-medium text-white shadow-[0_8px_20px_-10px_rgba(140,29,64,0.7)] transition-colors hover:bg-[#4E0F24]"
            >
              <ShoppingBag className="h-3.5 w-3.5 stroke-[1.7]" />
              <span className="tabular-nums">{totalCount}</span>
            </motion.button>
          </div>
        </div>
      </header>

      {/* Full-Page Scrollable Catalogue Canvas */}
      <div ref={scrollRef} className="relative z-10 flex-1 overflow-y-auto scroll-smooth">
        {/* Lush Rose & White Editorial Banner with Live Falling Petals + Floating Bouquet Triptych */}
        <div className="relative overflow-hidden border-b border-[#8C1D40]/12 bg-gradient-to-br from-[#FFFFFF] via-[#FFF0F4] to-[#FCE4EA]">
          <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-80">
            <AuthPetalsCanvas density={26} />
          </div>

          <div className="relative mx-auto max-w-[1440px] px-5 py-10 sm:px-8 lg:px-12 lg:py-12">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-7"
              >
                <p className="text-[11px] font-medium tracking-[0.22em] text-[#8C1D40] uppercase">
                  {activeCity.name} Studio Edit · Every Bloom Matched to Its Real Photo
                </p>
                <h1 className="font-editorial mt-2 text-balance text-4xl font-normal leading-[1.03] tracking-[-0.02em] text-[#8C1D40] sm:text-5xl lg:text-[62px]">
                  The Flower <span className="italic text-[#B42E57]">Menu</span>
                </h1>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#4A2532] sm:text-[15px]">
                  From Korean pleated roses, ruffled peonies, cloud hydrangeas, and sacred lotus
                  wraps to fragrant damask candles and exact-matched truffle combos.
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#6B4350]">
                  <span className="tabular-nums text-[#8C1D40]">{products.length} Arrangements</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{FLOWER_MENU_SECTIONS.length} Collections</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">Starting ₹{startingPrice}</span>
                  <span aria-hidden="true">·</span>
                  <span>Free handwritten card</span>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenBuilder();
                    }}
                    className="inline-flex h-10 items-center gap-2 whitespace-nowrap bg-[#8C1D40] px-5 text-xs font-semibold tracking-[0.1em] text-white uppercase shadow-[0_12px_24px_-12px_rgba(140,29,64,0.65)] transition-colors hover:bg-[#4E0F24]"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Make a Custom Bunch</span>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenLocation}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap border-b border-[#8C1D40]/45 pb-0.5 text-xs font-medium text-[#8C1D40] transition-colors hover:border-[#8C1D40] sm:hidden"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#B42E57]" />
                    <span>
                      {activeCity.name} · {selectedPinZone?.pincode ?? activeCity.defaultPincode}
                    </span>
                  </button>
                </div>
              </motion.div>

              {/* Floating Real Bouquet Photo Triptych */}
              <div className="hidden items-center justify-end gap-3 lg:col-span-5 lg:flex">
                {HERO_TRIPTYCH.map((item, idx) => (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, y: item.offsetY + 26, rotate: item.rotate }}
                    animate={{
                      opacity: 1,
                      y: [item.offsetY, item.offsetY - 6, item.offsetY],
                      rotate: item.rotate,
                    }}
                    transition={{
                      opacity: { duration: 0.6, delay: 0.12 * idx },
                      y: {
                        duration: 4.8 + idx * 0.7,
                        repeat: Infinity,
                        ease: 'easeInOut',
                        delay: idx * 0.4,
                      },
                    }}
                    className="group relative w-[150px] overflow-hidden border-[3px] border-white bg-white shadow-[0_22px_38px_-18px_rgba(78,15,36,0.38)]"
                  >
                    <div className="aspect-[3/3.6] overflow-hidden bg-[#FCE4EA]/40">
                      <img
                        src={item.src}
                        alt={item.label}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                    <p className="bg-white px-2 py-1.5 text-center font-editorial text-[12px] text-[#8C1D40]">
                      {item.label}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Visual Collection Preview Story Strip (Jump Straight to Any Flower Family) */}
            <div className="mt-9 -mx-1 overflow-x-auto pb-2">
              <div className="flex min-w-max items-stretch gap-3 px-1">
                <button
                  type="button"
                  onClick={() => handleSelectSection('all')}
                  className={`group relative flex w-[116px] flex-col overflow-hidden border bg-white text-left transition-all ${
                    activeSection === 'all'
                      ? 'border-[#8C1D40] shadow-[0_12px_24px_-14px_rgba(140,29,64,0.45)]'
                      : 'border-[#8C1D40]/14 hover:border-[#8C1D40]/50'
                  }`}
                >
                  <div className="flex aspect-[4/3] w-full flex-col items-center justify-center bg-gradient-to-br from-[#8C1D40] to-[#B42E57] text-white">
                    <Flower2 className="h-6 w-6 stroke-[1.5]" />
                    <span className="mt-1 text-[10px] font-medium tabular-nums opacity-90">
                      {products.length} blooms
                    </span>
                  </div>
                  <span className="truncate px-2.5 py-2 text-[11px] font-semibold text-[#8C1D40]">
                    All Flowers
                  </span>
                  {activeSection === 'all' && (
                    <motion.span
                      layoutId="menu-story-bar"
                      className="absolute inset-x-0 bottom-0 h-0.5 bg-[#8C1D40]"
                    />
                  )}
                </button>

                {FLOWER_MENU_SECTIONS.map((sec) => {
                  const active = activeSection === sec.id;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => handleSelectSection(sec.id)}
                      className={`group relative flex w-[124px] flex-col overflow-hidden border bg-white text-left transition-all ${
                        active
                          ? 'border-[#8C1D40] shadow-[0_12px_24px_-14px_rgba(140,29,64,0.45)]'
                          : 'border-[#8C1D40]/14 hover:border-[#8C1D40]/50'
                      }`}
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#FCE4EA]/40">
                        <img
                          src={sec.previewImage}
                          alt={sec.label}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-1 px-2.5 py-2">
                        <span className="truncate text-[11px] font-medium text-[#2D141C]">
                          {sec.shortLabel}
                        </span>
                        <span className="shrink-0 text-[10px] tabular-nums text-[#8C1D40]/70">
                          {sectionCounts[sec.id] ?? 0}
                        </span>
                      </div>
                      {active && (
                        <motion.span
                          layoutId="menu-story-bar"
                          className="absolute inset-x-0 bottom-0 h-0.5 bg-[#8C1D40]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Clean Search + Color / Same-Day Interactive Filters + Sort Toolbar */}
            <div className="mt-6 flex flex-col gap-3 border-t border-[#8C1D40]/10 pt-5 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex flex-1 flex-wrap items-center gap-2.5">
                <div className="relative min-w-[230px] max-w-sm flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8C1D40]/55" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search peonies, hydrangeas, lotus, roses, candles..."
                    className="h-10 w-full border border-[#8C1D40]/22 bg-white pl-10 pr-8 text-xs text-[#2D141C] placeholder:text-[#6B4350]/65 focus:border-[#8C1D40] focus:outline-none"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8C1D40]/60 hover:text-[#8C1D40]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* Color Shade Interactive Filter Buttons */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {COLOR_FILTERS.map((cf) => {
                    const active = colorFilter === cf.id;
                    return (
                      <button
                        key={cf.id}
                        type="button"
                        onClick={() => setColorFilter(cf.id)}
                        className={`inline-flex h-10 items-center gap-1.5 whitespace-nowrap border px-3 text-[11px] font-medium transition-colors ${
                          active
                            ? 'border-[#8C1D40] bg-[#8C1D40] text-white'
                            : 'border-[#8C1D40]/18 bg-white text-[#4A2532] hover:border-[#8C1D40]/55'
                        }`}
                      >
                        {cf.dotHex && (
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full border border-[#8C1D40]/25"
                            style={{ backgroundColor: cf.dotHex }}
                          />
                        )}
                        <span>{cf.label}</span>
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => setSameDayOnly((v) => !v)}
                    className={`inline-flex h-10 items-center whitespace-nowrap border px-3 text-[11px] font-medium transition-colors ${
                      sameDayOnly
                        ? 'border-[#8C1D40] bg-[#FCE4EA] text-[#8C1D40]'
                        : 'border-[#8C1D40]/18 bg-white text-[#4A2532] hover:border-[#8C1D40]/55'
                    }`}
                  >
                    Same-Day Only
                  </button>
                </div>

                {occasionFilter && (
                  <button
                    type="button"
                    onClick={() => setOccasionFilter(null)}
                    className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap bg-[#B42E57] px-3.5 text-xs font-medium text-white"
                  >
                    <span>Occasion: {occasionFilter}</span>
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <span className="text-[11px] tabular-nums text-[#6B4350]">
                  {visibleProducts.length} shown
                </span>
                {hasExtraFilters && (
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="whitespace-nowrap text-[11px] font-medium text-[#B42E57] underline-offset-2 hover:underline"
                  >
                    Reset
                  </button>
                )}
                <label className="sr-only" htmlFor="full-menu-sort">
                  Sort items
                </label>
                <select
                  id="full-menu-sort"
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(
                      e.target.value as 'featured' | 'price-asc' | 'price-desc' | 'rating'
                    )
                  }
                  className="h-10 border border-[#8C1D40]/22 bg-white px-3 text-xs text-[#8C1D40] focus:border-[#8C1D40] focus:outline-none"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="rating">Highest Rated</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width Editorial Body: Sticky Category Sidebar + Spacious Animated Grid */}
        <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-5 py-8 sm:px-8 lg:flex-row lg:gap-12 lg:px-12 lg:py-12">
          {/* Category Rail */}
          <aside className="shrink-0 lg:w-64">
            <nav
              aria-label="Flower Menu Categories"
              className="hidden lg:sticky lg:top-6 lg:block"
            >
              <p className="mb-3 text-[10.5px] font-semibold tracking-[0.18em] text-[#8C1D40] uppercase">
                Browse Collections
              </p>
              <div className="divide-y divide-[#8C1D40]/10 border-y border-[#8C1D40]/10 bg-white/75 backdrop-blur-xs">
                <button
                  type="button"
                  onClick={() => handleSelectSection('all')}
                  className={`relative flex w-full items-center justify-between gap-3 px-3 py-3 text-left text-xs transition-colors ${
                    activeSection === 'all'
                      ? 'font-semibold text-[#8C1D40]'
                      : 'text-[#4A2532] hover:text-[#8C1D40]'
                  }`}
                >
                  {activeSection === 'all' && (
                    <motion.span
                      layoutId="menu-rail-active"
                      className="absolute inset-0 bg-[#FCE4EA]/65"
                      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center border border-[#8C1D40]/20 bg-white text-[#8C1D40]">
                      <Flower2 className="h-3.5 w-3.5" />
                    </span>
                    <span className={activeSection === 'all' ? 'font-editorial text-[17px] italic' : ''}>
                      All Arrangements
                    </span>
                  </span>
                  <span className="relative z-10 tabular-nums opacity-75">
                    {sectionCounts.all ?? 0}
                  </span>
                </button>

                {FLOWER_MENU_SECTIONS.map((sec) => {
                  const active = activeSection === sec.id;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => handleSelectSection(sec.id)}
                      className={`relative flex w-full items-center justify-between gap-2.5 px-3 py-3 text-left text-xs transition-colors ${
                        active
                          ? 'font-semibold text-[#8C1D40]'
                          : 'text-[#4A2532] hover:text-[#8C1D40]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="menu-rail-active"
                          className="absolute inset-0 bg-[#FCE4EA]/65"
                          transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                        />
                      )}
                      <span className="relative z-10 flex min-w-0 items-center gap-2.5">
                        <img
                          src={sec.previewImage}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="h-7 w-7 shrink-0 border border-[#8C1D40]/15 object-cover"
                        />
                        <span
                          className={`truncate ${
                            active ? 'font-editorial text-[16px] italic' : ''
                          }`}
                        >
                          {sec.shortLabel}
                        </span>
                      </span>
                      <span className="relative z-10 shrink-0 tabular-nums opacity-75">
                        {sectionCounts[sec.id] ?? 0}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-7 border-t border-[#8C1D40]/12 pt-5 text-[11px] leading-relaxed text-[#6B4350]">
                <p className="font-semibold tracking-[0.12em] text-[#8C1D40] uppercase">
                  Delivery Note
                </p>
                <p className="mt-1.5">
                  {selectedPinZone
                    ? `Checking ${selectedPinZone.area.split('/')[0].trim()} (${selectedPinZone.pincode}). ${
                        selectedPinZone.sameDay
                          ? 'Same-day eligible on selected morning-stock stems before cut-off.'
                          : 'Scheduled next-day delivery slot.'
                      }`
                    : 'Select a Mathura PIN code to preview delivery eligibility.'}
                </p>
                <button
                  type="button"
                  onClick={onOpenLocation}
                  className="mt-2.5 border-b border-[#8C1D40]/40 pb-0.5 text-[11px] font-medium text-[#8C1D40] hover:border-[#B42E57] hover:text-[#B42E57]"
                >
                  Change PIN / City
                </button>
              </div>
            </nav>
          </aside>

          {/* Editorial Product Grid */}
          <main className="min-w-0 flex-1 pb-28">
            <AnimatePresence mode="wait">
              {groupedSections.length === 0 || visibleProducts.length === 0 ? (
                <motion.div
                  key="empty-state"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center border-y border-[#8C1D40]/12 bg-white/70 py-24 text-center"
                >
                  <Flower2 className="h-9 w-9 text-[#8C1D40]/45" />
                  <p className="font-editorial mt-3 text-3xl text-[#8C1D40]">
                    No arrangements matched your filter
                  </p>
                  <p className="mt-2 text-xs text-[#6B4350]">
                    Try clearing search or viewing all {products.length} fresh arrangements.
                  </p>
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="mt-6 border border-[#8C1D40] bg-white px-6 py-2.5 text-xs font-semibold tracking-[0.1em] text-[#8C1D40] uppercase transition-colors hover:bg-[#8C1D40] hover:text-white"
                  >
                    Show All Items
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key={`${activeSection}-${colorFilter}-${sameDayOnly}-${sortBy}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-16"
                >
                  {groupedSections.map(({ section, items }) => (
                    <section key={section.id} id={`menu-sec-${section.id}`}>
                      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#8C1D40]/18 pb-3.5">
                        <div>
                          <h2 className="font-editorial text-3xl font-normal text-[#8C1D40] sm:text-[34px]">
                            {section.label}
                          </h2>
                          <p className="mt-0.5 text-xs text-[#6B4350]">{section.note}</p>
                        </div>
                        <span className="text-[11px] font-medium tracking-[0.08em] text-[#8C1D40]/65 uppercase tabular-nums">
                          {items.length} {items.length === 1 ? 'arrangement' : 'arrangements'}
                        </span>
                      </div>

                      <div className="mt-7 grid grid-cols-1 gap-x-7 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
                        {items.map((product, cardIdx) => {
                          const qty = cartQtyByProduct[product.id] ?? 0;
                          const wishlisted = wishlistIds.includes(product.id);
                          const burstId = burstMap[product.id] ?? 0;
                          const cityAvail = product.cityAvailability[activeCity.id];
                          const seller = cityAvail
                            ? getSellerById(activeCity, cityAvail.sellerId)
                            : undefined;
                          const delivery = resolveDeliveryLabel(
                            activeCity,
                            selectedPinZone,
                            cityAvail?.sameDayEligible ?? false
                          );

                          return (
                            <motion.article
                              key={product.id}
                              initial={{ opacity: 0, y: 18 }}
                              whileInView={{ opacity: 1, y: 0 }}
                              viewport={{ once: true, amount: 0.12 }}
                              transition={{
                                duration: 0.45,
                                delay: Math.min(cardIdx * 0.05, 0.25),
                                ease: [0.22, 1, 0.36, 1],
                              }}
                              className="group flex flex-col border border-[#8C1D40]/12 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#8C1D40]/35 hover:shadow-[0_20px_36px_-22px_rgba(78,15,36,0.28)]"
                            >
                              {/* Visual-first Editorial Image Frame */}
                              <div className="relative aspect-[4/3.6] overflow-hidden bg-[#FCE4EA]/40">
                                <button
                                  type="button"
                                  onClick={() => onSelectProduct(product)}
                                  aria-label={`View details for ${product.name}`}
                                  className="h-full w-full"
                                >
                                  <MenuProductImage product={product} />
                                </button>

                                {/* Subtle Hover Scrim Reveal */}
                                <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-center bg-gradient-to-t from-[#2D141C]/55 via-[#2D141C]/15 to-transparent p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                                  <span className="text-[10.5px] font-semibold tracking-[0.16em] text-white uppercase">
                                    View Details
                                  </span>
                                </div>

                                <motion.button
                                  type="button"
                                  whileTap={{ scale: 0.85 }}
                                  onClick={() => onToggleWishlist(product.id)}
                                  aria-label={
                                    wishlisted ? 'Remove from wishlist' : 'Save to wishlist'
                                  }
                                  className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center bg-white/92 text-[#8C1D40] shadow-xs transition-colors hover:text-[#B42E57]"
                                >
                                  <Heart
                                    className={`h-3.5 w-3.5 transition-transform ${
                                      wishlisted ? 'scale-110 fill-[#B42E57] text-[#B42E57]' : ''
                                    }`}
                                  />
                                </motion.button>
                              </div>

                              {/* Clean Unboxed Luxury Details */}
                              <div className="flex flex-1 flex-col p-4 sm:p-5">
                                <div className="flex items-center justify-between gap-2 text-[11px] text-[#6B4350]">
                                  <span className="truncate">
                                    {seller ? seller.name : product.sourceLabel}
                                  </span>
                                  <span className="flex shrink-0 items-center gap-1 tabular-nums text-[#8C1D40]">
                                    <Star className="h-3 w-3 fill-[#D99B26] text-[#D99B26]" />
                                    {product.rating.toFixed(1)}
                                  </span>
                                </div>

                                <h3 className="font-editorial mt-1.5 text-[21px] font-normal leading-snug text-[#2D141C]">
                                  <button
                                    type="button"
                                    onClick={() => onSelectProduct(product)}
                                    className="text-left transition-colors hover:text-[#8C1D40]"
                                  >
                                    {product.name}
                                  </button>
                                </h3>

                                <p className="mt-1 line-clamp-2 text-[12.5px] leading-relaxed text-[#6B4350]">
                                  {product.description}
                                </p>

                                {/* Unboxed Quiet Botanical Spec Line */}
                                <p className="mt-2.5 text-[11px] text-[#8C1D40]/80">
                                  <span>{product.sizeLabel}</span>
                                  {product.fragrance && (
                                    <>
                                      <span className="mx-1.5 opacity-45">·</span>
                                      <span>{product.fragrance}</span>
                                    </>
                                  )}
                                  {product.vaseLife && (
                                    <>
                                      <span className="mx-1.5 opacity-45">·</span>
                                      <span>{product.vaseLife}</span>
                                    </>
                                  )}
                                </p>

                                {product.isSeasonal && (
                                  <p className="mt-1.5 text-[10.5px] font-medium text-[#B42E57]">
                                    Seasonal bloom · verify daily stock
                                  </p>
                                )}

                                <div className="mt-auto flex items-end justify-between gap-3 border-t border-[#8C1D40]/10 pt-4">
                                  <div>
                                    <div className="flex items-baseline gap-2">
                                      <span className="text-[15px] font-semibold tabular-nums text-[#2D141C]">
                                        ₹{product.price}
                                      </span>
                                      {product.mrp && (
                                        <span className="text-[11px] tabular-nums text-[#6B4350]/65 line-through">
                                          ₹{product.mrp}
                                        </span>
                                      )}
                                    </div>
                                    <p
                                      className={`mt-0.5 text-[10.5px] ${
                                        delivery.isSameDay
                                          ? 'text-[#8C1D40]'
                                          : 'text-[#6B4350]'
                                      }`}
                                    >
                                      {delivery.text}
                                    </p>
                                  </div>

                                  <div className="relative shrink-0">
                                    {burstId > 0 && <AddPetalBurst burstId={burstId} />}
                                    {qty > 0 ? (
                                      <motion.div
                                        initial={{ scale: 0.92 }}
                                        animate={{ scale: 1 }}
                                        className="inline-flex h-9 items-center bg-[#8C1D40] px-1 text-white"
                                      >
                                        <button
                                          type="button"
                                          onClick={() => onUpdateProductQty(product.id, -1)}
                                          aria-label={`Remove one ${product.name}`}
                                          className="flex h-7 w-7 items-center justify-center hover:bg-white/15"
                                        >
                                          <Minus className="h-3 w-3" />
                                        </button>
                                        <span className="w-6 text-center text-xs font-semibold tabular-nums">
                                          {qty}
                                        </span>
                                        <button
                                          type="button"
                                          onClick={() => handleAddWithPetals(product)}
                                          aria-label={`Add one more ${product.name}`}
                                          className="flex h-7 w-7 items-center justify-center hover:bg-white/15"
                                        >
                                          <Plus className="h-3 w-3" />
                                        </button>
                                      </motion.div>
                                    ) : (
                                      <motion.button
                                        type="button"
                                        whileTap={{ scale: 0.94 }}
                                        onClick={() => handleAddWithPetals(product)}
                                        className="inline-flex h-9 items-center gap-1.5 border border-[#8C1D40] bg-white px-4 text-[11px] font-semibold tracking-[0.08em] text-[#8C1D40] uppercase transition-colors hover:bg-[#8C1D40] hover:text-white"
                                      >
                                        <Plus className="h-3 w-3" /> Add
                                      </motion.button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </motion.article>
                          );
                        })}
                      </div>
                    </section>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </main>
        </div>
      </div>

      {/* Spring Slide-Up Sticky Order Bar */}
      <AnimatePresence>
        {totalCount > 0 && (
          <motion.div
            initial={{ y: 72, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 72, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="relative z-30 shrink-0 border-t border-white/15 bg-[#8C1D40] text-white shadow-[0_-12px_28px_-14px_rgba(78,15,36,0.45)]"
          >
            <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-3.5 sm:px-8 lg:px-12">
              <div>
                <p className="text-xs font-semibold tabular-nums">
                  {totalCount} {totalCount === 1 ? 'item' : 'items'} in your bag · ₹{totalAmount.toLocaleString('en-IN')}
                </p>
                <p className="text-[11px] text-[#FCE4EA]/85">
                  {selectedPinZone
                    ? `${selectedPinZone.area.split('/')[0].trim()} (${selectedPinZone.pincode}) · Free delivery above ₹${selectedPinZone.freeAbove}`
                    : `Mathura Launch Preview · ${activeCity.name}`}
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenBag}
                className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap bg-white px-6 text-xs font-semibold tracking-[0.06em] text-[#8C1D40] uppercase transition-colors hover:bg-[#FCE4EA]"
              >
                <span>Review Bag</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
