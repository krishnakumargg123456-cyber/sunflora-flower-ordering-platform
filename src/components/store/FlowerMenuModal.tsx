import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Flower2,
  Gift,
  Heart,
  MapPin,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  X,
} from 'lucide-react';
import { getSellerById, resolveDeliveryLabel } from '../../data/cities';
import {
  FLOWER_MENU_SECTIONS,
  OCCASIONS_LIST,
  type CartItem,
  type CityConfig,
  type MenuSectionId,
  type PinZoneInfo,
  type StemFormatType,
  type StoreProduct,
} from '../../data/storeData';
import { FloatingPetalsBackground } from '../editorial/FloatingPetalsBackground';

type ColorFilter = 'all' | 'red-pink' | 'yellow' | 'white' | 'lavender-blue';
type FormatFilter = 'all' | StemFormatType;

interface FlowerMenuModalProps {
  open: boolean;
  initialQuery?: string;
  initialOccasion?: string | null;
  initialSection?: MenuSectionId | 'all';
  activeCity: CityConfig;
  selectedPinZone: PinZoneInfo | null;
  products: StoreProduct[];
  categories?: Array<{
    id: string;
    label: string;
    shortLabel: string;
    note?: string;
    eyebrow?: string;
    previewImage?: string;
  }>;
  cartItems: CartItem[];
  wishlistIds: string[];
  onClose: () => void;
  onOpenLocation: () => void;
  onOpenBag: () => void;
  onOpenBuilder: () => void;
  onOpenGiftFinder?: () => void;
  onOpenInfo?: (tab: 'about' | 'contact' | 'policies') => void;
  onSelectProduct: (product: StoreProduct) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (product: StoreProduct) => void;
  onUpdateProductQty: (productId: string, delta: number) => void;
}

const FORMAT_TABS: { id: FormatFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'single', label: 'Single Stems' },
  { id: 'double', label: 'Double Sets' },
  { id: 'bouquet', label: 'Bouquets' },
  { id: 'vase', label: 'Vases' },
  { id: 'plant', label: 'Plants' },
  { id: 'gift', label: 'Gifts' },
  { id: 'combo', label: 'Combos' },
];

/** Exact 1:1 studio single/double photo IDs (no variety disclaimer needed) */
const EXACT_STEM_PHOTO_IDS = new Set([
  'single-crimson-rose',
  'single-golden-sunflower',
  'single-pink-lotus',
  'double-crimson-ivory-roses',
  'double-blush-cream-peonies',
  'double-white-pink-lilies',
]);

const STUDIO_ARCH_CONTAIN_IDS = new Set([
  'single-crimson-rose',
  'single-golden-sunflower',
  'single-pink-lotus',
  'double-crimson-ivory-roses',
  'double-blush-cream-peonies',
  'double-white-pink-lilies',
  'double-lotus-pair',
]);

function getFormatPillLabel(product: StoreProduct): string {
  if (product.stemType === 'single') {
    return EXACT_STEM_PHOTO_IDS.has(product.id)
      ? '1 Stem · Exact Photo'
      : '1 Stem · Variety Preview';
  }
  if (product.stemType === 'double') {
    if (product.id === 'double-white-pink-lilies') return '3 Stems · Exact Photo';
    return EXACT_STEM_PHOTO_IDS.has(product.id)
      ? '2 Stems · Exact Photo'
      : '2 Stems · Variety Preview';
  }
  switch (product.stemType) {
    case 'bouquet':
      return 'Hand-Tied Bouquet';
    case 'vase':
      return 'Vase & Hatbox';
    case 'plant':
      return 'Living Plant';
    case 'gift':
      return 'Artisan Gift';
    case 'combo':
      return 'Flower Combo';
  }
}

const COLOR_FILTERS: { id: ColorFilter; label: string; dotHex?: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'red-pink', label: 'Rose', dotHex: '#AE2B54' },
  { id: 'yellow', label: 'Gold', dotHex: '#E0A422' },
  { id: 'white', label: 'Ivory', dotHex: '#F7F0EA' },
  { id: 'lavender-blue', label: 'Violet', dotHex: '#7A63BA' },
];

const ARCH_HERO_CARDS = [
  {
    id: 'single-crimson-rose',
    src: '/src/assets/images/single_red_rose_stem.jpg',
    label: 'Crimson Rose',
    tag: '1 Stem · ₹149',
    className: 'w-[162px] -translate-y-4',
    delay: 0.08,
  },
  {
    id: 'double-blush-cream-peonies',
    src: '/src/assets/images/double_peony_pair.jpg',
    label: 'Peony Duo',
    tag: '2 Stems · ₹549',
    className: 'w-[178px] translate-y-6',
    delay: 0.16,
  },
  {
    id: 'single-pink-lotus',
    src: '/src/assets/images/single_pink_lotus_stem.jpg',
    label: 'Sacred Lotus',
    tag: '1 Stem · ₹199',
    className: 'w-[164px] -translate-y-1',
    delay: 0.24,
  },
];

/** Champagne & multi-flower petal burst emitted from Add button */
function AddPetalBurst({ burstId }: { burstId: number }) {
  const petals = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => {
        const angle = (i / 12) * Math.PI * 2 + 0.18;
        const dist = 36 + (i % 3) * 16;
        const palette = ['#8C1D40', '#E8B8A2', '#F4AFC3', '#EBB83E', '#A88BD8', '#FFFFFF'];
        return {
          key: `${burstId}-${i}`,
          dx: Math.cos(angle) * dist,
          dy: Math.sin(angle) * dist - 14,
          rot: (i % 2 === 0 ? 1 : -1) * (105 + i * 28),
          color: palette[i % palette.length],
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
              scale: 1.08,
              rotate: pt.rot,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="absolute h-2.5 w-3.5 rounded-[60%_10%_60%_10%] border border-[#6E1733]/15 shadow-xs"
            style={{ backgroundColor: pt.color }}
          />
        ))}
      </AnimatePresence>
    </span>
  );
}

/** Museum-grade image frame keeping every petal visible & zero-broken-image protected */
function AtelierProductImage({
  product,
  useContain,
}: {
  product: StoreProduct;
  useContain?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#F9ECEF] via-[#FBF7F4] to-[#F2DCE3] px-4 text-center text-[#701633]">
        <Flower2 className="h-9 w-9 stroke-[1.3] opacity-65" />
        <span className="font-editorial text-sm">{product.flowerName}</span>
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
      className={`h-full w-full transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06] ${
        product.blendMultiply
          ? 'object-contain p-7 mix-blend-multiply'
          : useContain
            ? 'object-contain p-1.5'
            : 'object-cover object-center'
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
  categories,
  cartItems,
  wishlistIds,
  onClose,
  onOpenLocation,
  onOpenBag,
  onOpenBuilder,
  onOpenGiftFinder,
  onOpenInfo,
  onSelectProduct,
  onToggleWishlist,
  onQuickAdd,
  onUpdateProductQty,
}: FlowerMenuModalProps) {
  const [activeSection, setActiveSection] = useState<MenuSectionId | 'all'>(initialSection);
  const [formatFilter, setFormatFilter] = useState<FormatFilter>('all');
  const [query, setQuery] = useState(initialQuery);
  const [occasionFilter, setOccasionFilter] = useState<string | null>(initialOccasion);
  const [colorFilter, setColorFilter] = useState<ColorFilter>('all');
  const [sameDayOnly, setSameDayOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');
  const [burstMap, setBurstMap] = useState<Record<string, number>>({});
  const [recentAddedId, setRecentAddedId] = useState<string | null>(null);
  const [scrollRatio, setScrollRatio] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setQuery(initialQuery);
      setOccasionFilter(initialOccasion);
      setFormatFilter('all');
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

  const scrollToGallery = () => {
    if (scrollRef.current && scrollRef.current.scrollTop > 520) {
      scrollRef.current.scrollTo({ top: 470, behavior: 'smooth' });
    }
  };

  const handleSelectSection = (id: MenuSectionId | 'all') => {
    setActiveSection(id);
    setFormatFilter('all');
    scrollToGallery();
  };

  const handleSelectFormat = (id: FormatFilter) => {
    setFormatFilter(id);
    if (id !== 'all') setActiveSection('all');
    scrollToGallery();
  };

  const handleAddWithPetals = (product: StoreProduct) => {
    setBurstMap((prev) => ({ ...prev, [product.id]: (prev[product.id] ?? 0) + 1 }));
    setRecentAddedId(product.id);
    window.setTimeout(() => {
      setRecentAddedId((curr) => (curr === product.id ? null : curr));
    }, 900);
    onQuickAdd(product);
  };

  const handleShopScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    setScrollRatio(maxScroll > 0 ? Math.min(1, Math.max(0, el.scrollTop / maxScroll)) : 0);
  };

  const menuSections = useMemo(() => {
    if (!categories || categories.length === 0) return FLOWER_MENU_SECTIONS;
    return categories.map((c) => {
      const base = FLOWER_MENU_SECTIONS.find((s) => s.id === c.id);
      return {
        id: c.id as MenuSectionId,
        label: c.label || base?.label || c.id,
        shortLabel: c.shortLabel || c.label || base?.shortLabel || c.id,
        note: c.note || base?.note || 'Hand-tied fresh blooms from SUNFLORA Mathura',
        eyebrow: c.eyebrow || base?.eyebrow || 'Curated Collection',
        previewImage:
          c.previewImage ||
          base?.previewImage ||
          '/src/assets/images/natural_bouquet_roses_1798103517664.jpg',
      };
    });
  }, [categories]);

  const sectionCounts = useMemo(() => {
    const map: Record<string, number> = { all: products.length };
    for (const sec of menuSections) {
      map[sec.id] = products.filter((p) => p.menuSection === sec.id).length;
    }
    return map;
  }, [products, menuSections]);

  const formatCounts = useMemo(() => {
    const map: Record<string, number> = { all: products.length };
    for (const p of products) {
      map[p.stemType] = (map[p.stemType] ?? 0) + 1;
    }
    return map;
  }, [products]);

  const sameDayCount = useMemo(
    () => products.filter((p) => p.cityAvailability[activeCity.id]?.sameDayEligible).length,
    [products, activeCity.id]
  );

  const startingPrice = useMemo(() => {
    if (products.length === 0) return 99;
    return Math.min(...products.map((p) => p.price));
  }, [products]);

  const visibleProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchSec = activeSection === 'all' || p.menuSection === activeSection;
      const matchFormat = formatFilter === 'all' || p.stemType === formatFilter;
      const matchOcc = !occasionFilter || p.occasions.includes(occasionFilter);
      const matchColor =
        colorFilter === 'all' || (p.colors && p.colors.includes(colorFilter));
      const cityAvail = p.cityAvailability[activeCity.id];
      const matchSameDay = !sameDayOnly || Boolean(cityAvail?.sameDayEligible);
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.flowerName ?? '').toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.sizeLabel.toLowerCase().includes(q) ||
        (p.fragrance ?? '').toLowerCase().includes(q) ||
        p.sourceLabel.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q)) ||
        p.occasions.some((o) => o.toLowerCase().includes(q));
      return matchSec && matchFormat && matchOcc && matchColor && matchSameDay && matchQ;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') {
      return [...list].sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    }
    return list;
  }, [products, activeSection, formatFilter, occasionFilter, colorFilter, sameDayOnly, activeCity.id, query, sortBy]);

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
    formatFilter !== 'all' ||
    colorFilter !== 'all' ||
    sameDayOnly ||
    activeSection !== 'all';

  const resetAllFilters = () => {
    setQuery('');
    setOccasionFilter(null);
    setFormatFilter('all');
    setColorFilter('all');
    setSameDayOnly(false);
    setActiveSection('all');
  };

  if (!open) return null;

  const groupedSections =
    activeSection === 'all'
      ? menuSections.map((sec) => ({
          section: sec,
          items: visibleProducts.filter((p) => p.menuSection === sec.id),
        })).filter((g) => g.items.length > 0)
      : menuSections.filter((sec) => sec.id === activeSection).map((sec) => ({
          section: sec,
          items: visibleProducts,
        }));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.32 }}
      role="dialog"
      aria-modal="true"
      aria-label="SUNFLORA Flower Shop"
      className="fixed inset-0 z-50 flex h-screen w-screen flex-col overflow-hidden bg-[#FBF6F3] text-[#2A1019]"
    >
      {/* Multi-flower botanical petals drifting gently from every direction across the entire Flower Shop */}
      <FloatingPetalsBackground mode="modal" intensity={0.85} className="opacity-65" />

      {/* Solid-Frosted Luxury Atelier Header (zero bleed-through) */}
      <header className="relative z-30 shrink-0 border-b border-[#C89D7C]/28 bg-[#FBF6F3]/98 backdrop-blur-xl">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gradient-to-r from-[#8C1D40] via-[#C89D7C] to-[#F6D68B] transition-transform duration-100"
          style={{ transform: `scaleX(${scrollRatio})` }}
        />
        <div className="mx-auto flex h-16 max-w-[1480px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-14">
          <div className="flex min-w-0 items-center gap-4">
            <button
              type="button"
              onClick={onClose}
              className="group inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-[11px] font-semibold tracking-[0.16em] text-[#4E0F24] uppercase transition-colors hover:text-[#9E6B4F]"
            >
              <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
              <span className="hidden sm:inline">Home</span>
            </button>
            <span className="hidden h-4 w-px bg-[#C89D7C]/45 sm:block" />
            <button
              type="button"
              onClick={onClose}
              className="font-editorial shrink-0 text-[27px] font-normal tracking-[-0.03em] text-[#450D20]"
            >
              sunflora<span className="text-[#C89D7C]">.</span>
            </button>
          </div>

          <nav className="hidden items-center gap-8 text-[10.5px] font-semibold tracking-[0.2em] text-[#4E2232] uppercase lg:flex">
            <button
              type="button"
              onClick={() => handleSelectFormat('single')}
              className={`whitespace-nowrap pb-0.5 transition-colors ${
                formatFilter === 'single'
                  ? 'border-b border-[#C89D7C] text-[#450D20]'
                  : 'hover:text-[#8C1D40]'
              }`}
            >
              Single Stems
            </button>
            <button
              type="button"
              onClick={() => handleSelectFormat('double')}
              className={`whitespace-nowrap pb-0.5 transition-colors ${
                formatFilter === 'double'
                  ? 'border-b border-[#C89D7C] text-[#450D20]'
                  : 'hover:text-[#8C1D40]'
              }`}
            >
              Double Sets
            </button>
            <button
              type="button"
              onClick={() => handleSelectFormat('bouquet')}
              className={`whitespace-nowrap pb-0.5 transition-colors ${
                formatFilter === 'bouquet'
                  ? 'border-b border-[#C89D7C] text-[#450D20]'
                  : 'hover:text-[#8C1D40]'
              }`}
            >
              Bouquets
            </button>
            <button
              type="button"
              onClick={() => handleSelectSection('combos')}
              className={`whitespace-nowrap pb-0.5 transition-colors ${
                activeSection === 'combos'
                  ? 'border-b border-[#C89D7C] text-[#450D20]'
                  : 'hover:text-[#8C1D40]'
              }`}
            >
              Combos
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenBuilder();
              }}
              className="whitespace-nowrap border-b border-[#C89D7C]/65 pb-0.5 text-[#7B1839] transition-colors hover:border-[#450D20] hover:text-[#450D20]"
            >
              Bespoke Bunch
            </button>
          </nav>

          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={onOpenLocation}
              className="hidden items-center gap-1.5 whitespace-nowrap rounded-full border border-[#C89D7C]/45 bg-white px-3.5 py-1.5 text-[11px] font-medium text-[#450D20] shadow-xs transition-colors hover:border-[#450D20]/45 sm:inline-flex"
            >
              <MapPin className="h-3 w-3 text-[#B47D5C]" />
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
              className="inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-[#2D0613] to-[#5B112A] px-4.5 text-xs font-medium text-[#FBF6F3] shadow-[0_10px_24px_-12px_rgba(40,6,17,0.8)] transition-all hover:brightness-110"
            >
              <ShoppingBag className="h-3.5 w-3.5 stroke-[1.7] text-[#E6C5AC]" />
              <span className="tabular-nums">{totalCount}</span>
            </motion.button>
          </div>
        </div>
      </header>

      {/* Main Scrollable Boutique World */}
      <div
        ref={scrollRef}
        onScroll={handleShopScroll}
        className="atelier-scroll relative z-10 flex-1 overflow-y-auto scroll-smooth"
      >
        {/* 1. Velvet Wine-Noir Cinematic Editorial Hero */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#20040D] via-[#3F0B1D] to-[#681632] text-[#FBF6F3]">
          <div className="pointer-events-none absolute -left-24 top-0 h-96 w-96 rounded-full bg-[#C89D7C]/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 right-12 h-96 w-96 rounded-full bg-[#E59CB4]/18 blur-3xl" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#E6C5AC]/55 to-transparent" />
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.045]"
            style={{
              backgroundImage:
                'radial-gradient(circle at 1px 1px, #FBF6F3 1px, transparent 0)',
              backgroundSize: '26px 26px',
            }}
          />

          <div className="relative mx-auto max-w-[1480px] px-5 py-12 sm:px-8 lg:px-14 lg:py-16">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-6"
              >
                <div className="flex items-center gap-3">
                  <span className="h-px w-10 bg-[#D8B294]" />
                  <p className="text-[10.5px] font-semibold tracking-[0.28em] text-[#E9CEB7] uppercase">
                    SUNFLORA Atelier · {activeCity.name}
                  </p>
                </div>

                <h1 className="font-editorial mt-4 text-balance text-[46px] font-normal leading-[1.0] tracking-[-0.025em] text-white sm:text-[62px] lg:text-[74px]">
                  The Flower <span className="italic text-[#F2CFD9]">Shop</span>
                </h1>

                <p className="mt-5 max-w-lg text-[14.5px] leading-[1.75] text-[#FBF6F3]/82">
                  Curated like a Parisian floral gallery — from single dew-kissed stems and
                  romantic double duos to grand Korean pleated bouquets, every flower is
                  clearly named and framed in full.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-2 border-y border-[#E6C5AC]/22 py-4 text-[11px] tracking-[0.12em] text-[#F2DCE3] uppercase">
                  <span>
                    <strong className="font-editorial mr-1.5 text-[23px] font-normal text-white tabular-nums">
                      {products.length}
                    </strong>
                    Creations
                  </span>
                  <span>
                    <strong className="font-editorial mr-1.5 text-[23px] font-normal text-white tabular-nums">
                      {formatCounts.single ?? 0}
                    </strong>
                    Single Stems
                  </span>
                  <span>
                    <strong className="font-editorial mr-1.5 text-[23px] font-normal text-white tabular-nums">
                      {formatCounts.double ?? 0}
                    </strong>
                    Double Duos
                  </span>
                  <span>
                    From{' '}
                    <strong className="font-editorial ml-1 text-[23px] font-normal text-[#F6D68B] tabular-nums">
                      ₹{startingPrice}
                    </strong>
                  </span>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => handleSelectFormat('single')}
                    className="inline-flex h-11 items-center gap-2.5 whitespace-nowrap rounded-full bg-[#FBF6F3] px-7 text-[11px] font-semibold tracking-[0.14em] text-[#3A0A1A] uppercase shadow-[0_14px_30px_-14px_rgba(0,0,0,0.6)] transition-all hover:-translate-y-0.5 hover:bg-[#F5E1E7]"
                  >
                    <span>Explore Single Stems</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenBuilder();
                    }}
                    className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-full border border-[#E9CEB7]/50 bg-white/8 px-6 text-[11px] font-semibold tracking-[0.14em] text-[#FBF6F3] uppercase backdrop-blur-sm transition-all hover:border-[#E9CEB7] hover:bg-white/16"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#E9CEB7]" />
                    <span>Design Your Bunch</span>
                  </button>
                </div>
              </motion.div>

              {/* Grand Cathedral Arch Showcase — Clickable to inspect exact stem */}
              <div className="hidden items-center justify-end gap-5 lg:col-span-6 lg:flex">
                {ARCH_HERO_CARDS.map((card, idx) => {
                  const target = products.find((p) => p.id === card.id);
                  return (
                    <motion.button
                      key={card.label}
                      type="button"
                      onClick={() => {
                        if (target) onSelectProduct(target);
                      }}
                      initial={{ opacity: 0, y: 34 }}
                      animate={{
                        opacity: 1,
                        y: [0, idx % 2 === 0 ? -8 : 8, 0],
                      }}
                      transition={{
                        opacity: { duration: 0.7, delay: card.delay },
                        y: { duration: 6 + idx, repeat: Infinity, ease: 'easeInOut' },
                      }}
                      className={`group shrink-0 text-left ${card.className}`}
                    >
                      <div className="overflow-hidden rounded-t-[999px] rounded-b-xl bg-gradient-to-b from-[#FFFFFF] to-[#F3E9E5] p-2 shadow-[0_34px_60px_-22px_rgba(0,0,0,0.72)] ring-1 ring-[#E9CEB7]/55 transition-shadow group-hover:ring-[#F6D68B]">
                        <div className="aspect-[4/4.3] overflow-hidden rounded-t-[999px] rounded-b-md bg-gradient-to-b from-[#F4EEEC] to-[#E6DCD6]">
                          <img
                            src={card.src}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-contain p-1 transition-transform duration-700 group-hover:scale-105"
                          />
                        </div>
                        <div className="px-2 py-3 text-center">
                          <p className="font-editorial text-[15px] text-[#3A0A1A] group-hover:text-[#8C1D40]">
                            {card.label}
                          </p>
                          <p className="mt-0.5 text-[9.5px] font-semibold tracking-[0.16em] text-[#9E6B4F] uppercase">
                            {card.tag}
                          </p>
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 2. Solid Frosted Porcelain Sticky Filter Dock (ZERO Ghost Text Bleed-Through!) */}
        <div className="sticky top-0 z-20 border-b border-[#C89D7C]/30 bg-[#FBF6F3] shadow-[0_14px_30px_-26px_rgba(42,16,25,0.35)]">
          <div className="mx-auto max-w-[1480px] px-5 py-2.5 sm:px-8 lg:px-14">
            {/* Compact Row 1: Format Switcher + Search + Sort */}
            <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-center gap-1 overflow-x-auto pb-0.5 lg:pb-0">
                {FORMAT_TABS.map((tab) => {
                  const active = formatFilter === tab.id;
                  const count = formatCounts[tab.id] ?? 0;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleSelectFormat(tab.id)}
                      className={`relative inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[10.5px] font-semibold tracking-[0.09em] uppercase transition-colors ${
                        active ? 'text-white' : 'text-[#4A2230] hover:text-[#450D20]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="atelier-format-pill"
                          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-gradient-to-r from-[#2D0613] to-[#5E122C] shadow-[0_8px_18px_-10px_rgba(58,10,26,0.75)]"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                      <span
                        className={`relative z-10 tabular-nums text-[9.5px] ${
                          active ? 'text-[#E9CEB7]' : 'text-[#8C1D40]/60'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <div className="relative w-full min-w-[200px] max-w-[260px]">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#701633]/55" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search flower name..."
                    className="h-8 w-full rounded-full border border-[#C89D7C]/40 bg-white pl-8 pr-7 text-[11.5px] text-[#2A1019] placeholder:text-[#6B4350]/55 focus:border-[#5B112A] focus:outline-none"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#701633]/60 hover:text-[#3A0A1A]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>

                <label className="sr-only" htmlFor="atelier-occasion">
                  Filter by occasion
                </label>
                <select
                  id="atelier-occasion"
                  value={occasionFilter ?? ''}
                  onChange={(e) => setOccasionFilter(e.target.value || null)}
                  className="hidden h-8 rounded-full border border-[#C89D7C]/40 bg-white px-3 text-[11px] font-medium text-[#4A2230] focus:border-[#5B112A] focus:outline-none sm:block"
                >
                  <option value="">All Occasions</option>
                  {OCCASIONS_LIST.map((occ) => (
                    <option key={occ.id} value={occ.label}>
                      {occ.label}
                    </option>
                  ))}
                </select>

                <label className="sr-only" htmlFor="atelier-sort">
                  Sort arrangements
                </label>
                <select
                  id="atelier-sort"
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(
                      e.target.value as 'featured' | 'price-asc' | 'price-desc' | 'rating'
                    )
                  }
                  className="h-8 rounded-full border border-[#C89D7C]/40 bg-white px-3 text-[11px] font-medium text-[#4A2230] focus:border-[#5B112A] focus:outline-none"
                >
                  <option value="featured">Featured</option>
                  <option value="rating">Top Rated</option>
                  <option value="price-asc">Price ↑</option>
                  <option value="price-desc">Price ↓</option>
                </select>
              </div>
            </div>

            {/* Compact Row 2: Section Jump Pills + Color Dots + Same-Day */}
            <div className="mt-2 flex items-center justify-between gap-3 border-t border-[#C89D7C]/18 pt-2">
              <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto pb-0.5">
                <button
                  type="button"
                  onClick={() => handleSelectSection('all')}
                  className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.04em] transition-colors ${
                    activeSection === 'all' && formatFilter === 'all'
                      ? 'bg-[#EFE0E5] text-[#450D20]'
                      : 'text-[#6B4350] hover:bg-white hover:text-[#450D20]'
                  }`}
                >
                  All ({products.length})
                </button>
                {menuSections.map((sec) => {
                  const active = activeSection === sec.id;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => handleSelectSection(sec.id)}
                      className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-medium transition-colors ${
                        active
                          ? 'bg-[#EFE0E5] font-semibold text-[#450D20]'
                          : 'text-[#6B4350] hover:bg-white hover:text-[#450D20]'
                      }`}
                    >
                      {sec.shortLabel}{' '}
                      <span className="tabular-nums opacity-60">{sectionCounts[sec.id] ?? 0}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSameDayOnly((v) => !v)}
                  className={`h-6 whitespace-nowrap rounded-full border px-3 text-[9.5px] font-semibold tracking-[0.06em] uppercase transition-colors ${
                    sameDayOnly
                      ? 'border-[#450D20] bg-[#450D20] text-white'
                      : 'border-[#E2D6CE] bg-white text-[#5B112A] hover:border-[#450D20]'
                  }`}
                >
                  Same-Day
                </button>

                {hasExtraFilters && (
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="whitespace-nowrap text-[10px] font-semibold text-[#8C1D40] underline-offset-2 hover:underline"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            {occasionFilter && (
              <div className="mt-1.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setOccasionFilter(null)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#701633] px-3 py-0.5 text-[10px] font-medium text-white"
                >
                  <span>Occasion: {occasionFilter}</span>
                  <X className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 3. Museum Editorial Alternating Silk Chapters */}
        <main className="pb-28">
          <AnimatePresence mode="wait">
            {groupedSections.length === 0 || visibleProducts.length === 0 ? (
              <div className="mx-auto max-w-[1480px] px-5 py-20 sm:px-8 lg:px-14">
                <motion.div
                  key="empty"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center rounded-3xl border border-[#C89D7C]/35 bg-white/80 py-24 text-center"
                >
                  <Flower2 className="h-10 w-10 text-[#701633]/40" />
                  <h2 className="font-editorial mt-4 text-3xl text-[#3A0A1A]">
                    No blooms match this view
                  </h2>
                  <p className="mt-2 text-xs text-[#6B4350]">
                    Reset your filters to explore all {products.length} flowers &amp; gifts.
                  </p>
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="mt-6 rounded-full bg-[#3A0A1A] px-7 py-2.5 text-[11px] font-semibold tracking-[0.14em] text-white uppercase hover:bg-[#5B112A]"
                  >
                    Show All Creations
                  </button>
                </motion.div>
              </div>
            ) : (
              <motion.div
                key={`${activeSection}-${formatFilter}-${colorFilter}-${sameDayOnly}-${sortBy}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28 }}
              >
                {groupedSections.map(({ section, items }, secIdx) => {
                  const isSoftBlushBand = secIdx % 2 === 1;

                  return (
                    <section
                      key={section.id}
                      id={`shop-sec-${section.id}`}
                      className={`border-b border-[#C89D7C]/20 py-16 sm:py-20 lg:py-24 ${
                        isSoftBlushBand ? 'bg-[#F5E8EC]/55' : 'bg-[#FBF6F3]/45'
                      }`}
                    >
                      <div className="mx-auto max-w-[1480px] px-5 sm:px-8 lg:px-14">
                        {/* Centered Luxury Magazine Chapter Divider */}
                        <div className="mx-auto mb-14 max-w-2xl text-center">
                          <div className="flex items-center justify-center gap-4">
                            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#C89D7C]/75" />
                            <span className="text-[10.5px] font-semibold tracking-[0.28em] text-[#9E6B4F] uppercase">
                              {section.eyebrow}
                            </span>
                            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#C89D7C]/75" />
                          </div>
                          <h2 className="font-editorial mt-3.5 text-[38px] font-normal leading-tight text-[#340817] sm:text-[48px]">
                            {section.label}
                          </h2>
                          <p className="mx-auto mt-2.5 max-w-xl text-[14px] leading-relaxed text-[#6B4350]">
                            {section.note}
                          </p>
                          <p className="mt-3 text-[10px] font-semibold tracking-[0.24em] text-[#8C1D40]/80 uppercase tabular-nums">
                            ◆ {items.length} {items.length === 1 ? 'Creation' : 'Creations'} ◆
                          </p>
                        </div>

                        {/* Editorial Model Spotlight Banner for Single Stems */}
                        {section.id === 'single-stems' && (
                          <div className="mb-14 overflow-hidden rounded-3xl border border-[#C89D7C]/38 bg-gradient-to-r from-[#24050F] via-[#470E21] to-[#651530] p-5 text-[#FBF6F3] shadow-[0_26px_54px_-24px_rgba(36,5,15,0.6)] sm:p-7">
                            <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
                              <div className="flex items-center justify-center gap-3 lg:col-span-5">
                                {[
                                  {
                                    src: '/src/assets/images/sunflora_muse_closeup.jpg',
                                    alt: 'Editorial close-up holding a golden sunflower',
                                    pos: 'object-[50%_28%]',
                                  },
                                  {
                                    src: '/src/assets/images/sunflora_muse_hero.jpg',
                                    alt: 'Smiling model portrait holding a wrapped sunflower',
                                    pos: 'object-[54%_18%]',
                                  },
                                  {
                                    src: '/src/assets/images/sunflora_muse_joy.jpg',
                                    alt: 'Candid joyful moment holding a golden sunflower',
                                    pos: 'object-[46%_20%]',
                                  },
                                ].map((img, i) => (
                                  <div
                                    key={img.src}
                                    className={`overflow-hidden rounded-t-[999px] rounded-b-lg bg-[#FBF6F3] p-1 shadow-lg ring-1 ring-[#E9CEB7]/50 ${
                                      i === 1 ? 'w-28 sm:w-32 -translate-y-1.5' : 'w-24 sm:w-28 translate-y-1'
                                    }`}
                                  >
                                    <div className="aspect-[3/3.6] overflow-hidden rounded-t-[999px] rounded-b-md bg-[#2D141C]">
                                      <img
                                        src={img.src}
                                        alt={img.alt}
                                        style={{
                                          filter:
                                            'contrast(1.04) saturate(0.92) sepia(0.06) brightness(1.02)',
                                        }}
                                        className={`h-full w-full object-cover ${img.pos}`}
                                      />
                                    </div>
                                  </div>
                                ))}
                              </div>

                              <div className="text-center lg:col-span-7 lg:text-left">
                                <p className="text-[10px] font-semibold tracking-[0.26em] text-[#F6D68B] uppercase">
                                  ◆ Featured Lookbook · Real Moments
                                </p>
                                <h3 className="font-editorial mt-2 text-[28px] font-normal leading-tight text-white sm:text-[34px]">
                                  One stem,{' '}
                                  <span className="italic text-[#F2CFD9]">endless warmth.</span>
                                </h3>
                                <p className="mx-auto mt-2 max-w-xl text-[13px] leading-relaxed text-[#FBF6F3]/80 lg:mx-0">
                                  Inspired by real smiles and sunlit simplicity — our Single
                                  Golden Sunflower Stem is wrapped fresh every morning for
                                  effortless gifting.
                                </p>
                                {(() => {
                                  const sf = products.find((p) => p.id === 'single-golden-sunflower');
                                  if (!sf) return null;
                                  return (
                                    <button
                                      type="button"
                                      onClick={() => onSelectProduct(sf)}
                                      className="mt-4 inline-flex h-10 items-center gap-2 rounded-full bg-[#FBF6F3] px-5 text-[10.5px] font-semibold tracking-[0.12em] text-[#3A0A1A] uppercase transition-colors hover:bg-[#F7E5B8]"
                                    >
                                      <span>Shop Single Sunflower · ₹{sf.price}</span>
                                      <ArrowRight className="h-3.5 w-3.5" />
                                    </button>
                                  );
                                })()}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Single Luxury Interstitial Banner before Signature Bouquets */}
                        {section.id === 'signature-bouquets' && (
                          <div className="mb-14 flex flex-col items-start justify-between gap-5 rounded-3xl border border-[#C89D7C]/40 bg-gradient-to-r from-[#2D0613] via-[#4E0F24] to-[#6E1734] px-7 py-7 text-white shadow-[0_24px_54px_-24px_rgba(42,16,25,0.52)] sm:flex-row sm:items-center sm:px-9">
                            <div>
                              <p className="text-[10px] font-semibold tracking-[0.24em] text-[#F6D68B] uppercase">
                                ◆ Bespoke Studio
                              </p>
                              <h3 className="font-editorial mt-1.5 text-[28px] leading-tight text-white">
                                Compose your bouquet, <span className="italic text-[#F6D68B]">stem by stem.</span>
                              </h3>
                              <p className="mt-1 text-[13px] text-[#FBF6F3]/80">
                                Choose flowers, linen wrap, satin ribbon, chocolates &amp; a handwritten cotton card.
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onOpenBuilder();
                              }}
                              className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[#FBF6F3] px-6 text-[11px] font-semibold tracking-[0.14em] text-[#3A0A1A] uppercase transition-all hover:bg-[#F7E5B8]"
                            >
                              <Sparkles className="h-3.5 w-3.5 text-[#9E6B4F]" />
                              <span>Design Your Bunch</span>
                            </button>
                          </div>
                        )}

                        {/* Spacious 3-Column Cathedral Arch Gallery */}
                        <div className="grid grid-cols-1 gap-x-9 gap-y-16 md:grid-cols-2 lg:grid-cols-3 xl:gap-x-12">
                          {items.map((product, cardIdx) => {
                            const qty = cartQtyByProduct[product.id] ?? 0;
                            const wishlisted = wishlistIds.includes(product.id);
                            const burstId = burstMap[product.id] ?? 0;
                            const cityAvail = product.cityAvailability[activeCity.id];
                            const delivery = resolveDeliveryLabel(
                              activeCity,
                              selectedPinZone,
                              cityAvail?.sameDayEligible ?? false
                            );
                            const isDarkFrame = product.id === 'fresh-daisy-posie';
                            const useArch =
                              product.stemType === 'single' || product.stemType === 'double';
                            const useContain = STUDIO_ARCH_CONTAIN_IDS.has(product.id);
                            const isJustAdded = recentAddedId === product.id;

                            return (
                              <motion.article
                                key={product.id}
                                initial={{ opacity: 0, y: 22 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.08 }}
                                transition={{
                                  duration: 0.52,
                                  delay: Math.min(cardIdx * 0.04, 0.2),
                                  ease: [0.22, 1, 0.36, 1],
                                }}
                                className="group flex flex-col"
                              >
                                {/* Subtle Editorial Index */}
                                <div className="mb-2 flex items-center justify-between px-1">
                                  <span className="font-editorial text-[12.5px] italic text-[#9E6B4F] tabular-nums">
                                    No. {String(cardIdx + 1).padStart(2, '0')}
                                  </span>
                                  {delivery.isSameDay && (
                                    <span className="text-[9.5px] font-semibold tracking-[0.14em] text-[#6E1734]/80 uppercase">
                                      Same-day
                                    </span>
                                  )}
                                </div>

                                {/* Outer Wrapper holds unclipped floating Wishlist Heart */}
                                <div className="relative">
                                  <motion.button
                                    type="button"
                                    whileTap={{ scale: 0.82 }}
                                    onClick={() => onToggleWishlist(product.id)}
                                    aria-label={
                                      wishlisted ? 'Remove from wishlist' : 'Save to wishlist'
                                    }
                                    className={`absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/94 shadow-sm backdrop-blur-md transition-all hover:scale-105 ${
                                      wishlisted
                                        ? 'text-[#8C1D40]'
                                        : 'text-[#450D20] hover:text-[#8C1D40]'
                                    }`}
                                  >
                                    <Heart
                                      className={`h-4 w-4 transition-transform ${
                                        wishlisted ? 'scale-110 fill-[#8C1D40] text-[#8C1D40]' : ''
                                      }`}
                                    />
                                  </motion.button>

                                  {/* Double-Bordered Cathedral Arch / Portrait Frame */}
                                  <div
                                    className={`bg-gradient-to-b from-[#FFFFFF] via-[#FBF7F4] to-[#F3E9E4] p-2.5 shadow-[0_26px_54px_-28px_rgba(42,16,25,0.42)] ring-1 ring-[#C89D7C]/40 transition-all duration-500 group-hover:-translate-y-1.5 group-hover:shadow-[0_36px_64px_-26px_rgba(58,10,26,0.48)] group-hover:ring-[#B47D5C]/75 ${
                                      useArch
                                        ? 'rounded-t-[999px] rounded-b-[20px]'
                                        : 'rounded-[20px]'
                                    }`}
                                  >
                                    <div
                                      className={`relative overflow-hidden ${
                                        useArch
                                          ? useContain
                                            ? 'aspect-[4/4.25] rounded-t-[999px] rounded-b-[12px]'
                                            : 'aspect-[4/4.55] rounded-t-[999px] rounded-b-[12px]'
                                          : 'aspect-[4/4.15] rounded-[12px]'
                                      } ${
                                        isDarkFrame
                                          ? 'bg-[#25282C]'
                                          : useContain
                                            ? 'bg-gradient-to-b from-[#F4EEEC] via-[#EEE5DF] to-[#E5DBD4]'
                                            : 'bg-[#FBF6F3]'
                                      }`}
                                    >
                                      <button
                                        type="button"
                                        onClick={() => onSelectProduct(product)}
                                        aria-label={`View details for ${product.name}`}
                                        className="h-full w-full"
                                      >
                                        <AtelierProductImage
                                          product={product}
                                          useContain={useContain}
                                        />
                                      </button>
                                      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center bg-gradient-to-t from-[#24050F]/60 via-[#24050F]/14 to-transparent pb-4 pt-12 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                                        <span className="rounded-full border border-[#E9CEB7]/55 bg-white/15 px-4 py-1 text-[10px] font-semibold tracking-[0.18em] text-white uppercase backdrop-blur-sm">
                                          View Arrangement
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                </div>

                                {/* Refined Editorial Typography */}
                                <div className="flex flex-1 flex-col px-2 pt-5 text-center">
                                  <p className="text-[10px] font-semibold tracking-[0.18em] text-[#9E6B4F] uppercase">
                                    {product.flowerName}
                                  </p>

                                  <div className="my-2 flex items-center justify-center gap-2 text-[#C89D7C]/65">
                                    <span className="h-px w-6 bg-current" />
                                    <span className="text-[7px]">◆</span>
                                    <span className="h-px w-6 bg-current" />
                                  </div>

                                  <h3 className="font-editorial text-[23px] font-normal leading-snug text-[#2A1019]">
                                    <button
                                      type="button"
                                      onClick={() => onSelectProduct(product)}
                                      className="transition-colors hover:text-[#701633]"
                                    >
                                      {product.name}
                                    </button>
                                  </h3>

                                  <p className="mx-auto mt-1.5 line-clamp-2 max-w-sm text-[12.5px] leading-relaxed text-[#6B4350]">
                                    {product.description}
                                  </p>

                                  <div className="mt-2.5 flex items-center justify-center gap-2 text-[11px] italic text-[#7B4D5C]">
                                    <span>{product.sizeLabel}</span>
                                    {product.vaseLife && (
                                      <>
                                        <span className="not-italic opacity-45">·</span>
                                        <span>{product.vaseLife}</span>
                                      </>
                                    )}
                                    <span className="not-italic opacity-45">·</span>
                                    <span className="not-italic inline-flex items-center gap-0.5 text-[#450D20]">
                                      <Star className="h-2.5 w-2.5 fill-[#D69E2E] text-[#D69E2E]" />
                                      {product.rating.toFixed(1)}
                                    </span>
                                  </div>

                                  {/* Hairline Footer: Price + Clean Add Pill */}
                                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#C89D7C]/26 pt-4 mt-4">
                                    <div className="flex items-baseline gap-2 text-left">
                                      <span className="font-editorial text-[24px] font-medium tabular-nums text-[#2A1019]">
                                        ₹{product.price}
                                      </span>
                                      {product.mrp && (
                                        <span className="text-[11.5px] tabular-nums text-[#6B4350]/55 line-through">
                                          ₹{product.mrp}
                                        </span>
                                      )}
                                    </div>

                                    <div className="relative shrink-0">
                                      {burstId > 0 && <AddPetalBurst burstId={burstId} />}
                                      {qty > 0 ? (
                                        <motion.div
                                          initial={{ scale: 0.92 }}
                                          animate={{ scale: 1 }}
                                          className="inline-flex h-10 items-center rounded-full bg-gradient-to-r from-[#2D0613] to-[#5E122C] px-1.5 text-white shadow-sm"
                                        >
                                          <button
                                            type="button"
                                            onClick={() => onUpdateProductQty(product.id, -1)}
                                            aria-label={`Remove one ${product.name}`}
                                            className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-white/15"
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
                                            className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-white/15"
                                          >
                                            <Plus className="h-3 w-3" />
                                          </button>
                                        </motion.div>
                                      ) : (
                                        <motion.button
                                          type="button"
                                          whileTap={{ scale: 0.94 }}
                                          onClick={() => handleAddWithPetals(product)}
                                          className={`inline-flex h-10 items-center gap-1.5 rounded-full border px-5 text-[10.5px] font-semibold tracking-[0.14em] uppercase shadow-[0_8px_18px_-12px_rgba(42,16,25,0.45)] transition-all ${
                                            isJustAdded
                                              ? 'border-[#2E6A4E] bg-[#2E6A4E] text-white'
                                              : 'border-[#450D20]/30 bg-white text-[#3A0A1A] hover:border-[#3A0A1A] hover:bg-[#3A0A1A] hover:text-white'
                                          }`}
                                        >
                                          {isJustAdded ? (
                                            <>
                                              <Check className="h-3 w-3" /> Added
                                            </>
                                          ) : (
                                            <>
                                              <Plus className="h-3 w-3" /> Add
                                            </>
                                          )}
                                        </motion.button>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </motion.article>
                            );
                          })}
                        </div>
                      </div>
                    </section>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Luxury Atelier Shop Footer */}
          <footer className="border-t border-[#C89D7C]/30 bg-[#23050F] px-5 py-14 text-white sm:px-8 lg:px-14">
            <div className="mx-auto max-w-[1480px]">
              <div className="grid grid-cols-1 gap-8 pb-10 border-b border-white/12 md:grid-cols-3">
                {[
                  {
                    icon: Flower2,
                    title: '5 AM Stem Conditioning',
                    desc: 'Every single stem, duo and bouquet is trimmed and hydrated fresh each morning.',
                  },
                  {
                    icon: Truck,
                    title: `Honest ${activeCity.name} Dispatch`,
                    desc: `Same-day in eligible zones before cutoff · free delivery above ₹${selectedPinZone?.freeAbove ?? 999}.`,
                  },
                  {
                    icon: Gift,
                    title: 'Plastic-Free Linen & Note Card',
                    desc: 'Breathable cotton-linen wraps, satin bows & complimentary handwritten cards included.',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="flex items-start gap-4">
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E9CEB7]/35 bg-white/6 text-[#F6D68B]">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="font-editorial text-[19px] text-white">{item.title}</p>
                        <p className="mt-1 text-[12.5px] leading-relaxed text-[#E9CEB7]/80">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold tracking-[0.12em] uppercase">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenBuilder();
                    }}
                    className="rounded-full bg-[#FBF6F3] px-5 py-2.5 text-[#3A0A1A] hover:bg-[#F7E5B8]"
                  >
                    Make Your Bunch
                  </button>
                  {onOpenGiftFinder && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenGiftFinder();
                      }}
                      className="rounded-full border border-[#E9CEB7]/40 px-5 py-2.5 text-white hover:bg-white/10"
                    >
                      Gift Finder
                    </button>
                  )}
                  {onOpenInfo && (
                    <button
                      type="button"
                      onClick={() => onOpenInfo('policies')}
                      className="text-[#E9CEB7] underline underline-offset-4 hover:text-white"
                    >
                      Delivery &amp; Policies
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E9CEB7]/35 px-4 py-2 text-[11px] font-semibold tracking-[0.12em] text-[#E9CEB7] uppercase hover:border-[#F6D68B] hover:text-white"
                >
                  <span>Top of Shop</span>
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </footer>
        </main>
      </div>

      {/* Floating Minimal Pill Bag Bar */}
      <AnimatePresence>
        {totalCount > 0 && (() => {
          const freeThreshold = selectedPinZone?.freeAbove ?? 999;
          const remaining = Math.max(0, freeThreshold - totalAmount);
          return (
            <motion.div
              initial={{ y: 80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 80, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              className="pointer-events-none fixed inset-x-0 bottom-5 z-30 flex justify-center px-4"
            >
              <div className="pointer-events-auto flex w-full max-w-lg items-center justify-between gap-4 rounded-full border border-[#E9CEB7]/35 bg-[#2A0612]/96 px-5 py-2.5 text-[#FBF6F3] shadow-[0_18px_40px_-14px_rgba(24,3,10,0.72)] backdrop-blur-md">
                <div className="min-w-0 pl-1">
                  <p className="truncate text-xs font-semibold tabular-nums">
                    {totalCount} {totalCount === 1 ? 'item' : 'items'} · ₹
                    {totalAmount.toLocaleString('en-IN')}
                  </p>
                  <p className="truncate text-[10.5px] text-[#E9CEB7]/85">
                    {remaining === 0
                      ? 'Free delivery unlocked'
                      : `₹${remaining.toLocaleString('en-IN')} away from free delivery`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenBag}
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#FBF6F3] px-5 text-[10.5px] font-semibold tracking-[0.12em] text-[#3A0A1A] uppercase transition-colors hover:bg-[#F7E5B8]"
                >
                  <span>View Bag</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </motion.div>
  );
}
