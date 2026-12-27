import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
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
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import {
  getSellerById,
  lookupPinAcrossCities,
  resolveDeliveryLabel,
} from '../../data/cities';
import type {
  BlogArticle,
  CartItem,
  CityConfig,
  PinZoneInfo,
  StoreProduct,
} from '../../data/storeData';
import { BespokeBouquetAtelier } from '../atelier/BespokeBouquetAtelier';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const WRAP_STYLES = [
  { id: 'ivory-linen', label: 'Ivory Linen & Burgundy Bow', swatch: '#F5EFE9', ribbon: '#6E1734' },
  { id: 'kraft-gold', label: 'Raw Kraft & Champagne Silk', swatch: '#C9A882', ribbon: '#E6C5AC' },
  { id: 'blush-korean', label: 'Blush Korean Pleated Paper', swatch: '#F6DCE4', ribbon: '#8C1D40' },
  { id: 'pearl-organza', label: 'Pearl White Organza', swatch: '#FFFFFF', ribbon: '#D8B294' },
] as const;

interface SearchModalProps {
  open: boolean;
  query: string;
  products?: StoreProduct[];
  onChange: (q: string) => void;
  onSubmit: (q: string) => void;
  onSelectProduct?: (product: StoreProduct) => void;
  onClose: () => void;
}

export function SearchModal({
  open,
  query,
  products = [],
  onChange,
  onSubmit,
  onSelectProduct,
  onClose,
}: SearchModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const instantMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter((p) => {
        const hay = `${p.name} ${p.flowerName} ${p.description} ${p.category} ${p.occasions.join(' ')} ${p.tags.join(' ')}`.toLowerCase();
        return hay.includes(q);
      })
      .slice(0, 6);
  }, [products, query]);

  if (!open) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="dialog"
      aria-modal="true"
      aria-label="Search flowers and gifts"
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#23050F]/55 px-4 pt-20 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: -16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
        className="w-full max-w-2xl overflow-hidden rounded-3xl border border-[#C89D7C]/45 bg-[#FBF6F3] shadow-[0_32px_70px_-24px_rgba(35,5,15,0.6)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 sm:p-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSubmit(query);
            }}
            className="flex items-center gap-3 rounded-full border border-[#C89D7C]/50 bg-white px-5 py-3 shadow-xs focus-within:border-[#6E1734]"
          >
            <Search className="h-4.5 w-4.5 shrink-0 text-[#9E6B4F]" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => onChange(e.target.value)}
              placeholder="Search crimson roses, sunflowers, lotus, truffles, birthday..."
              className="w-full bg-transparent text-sm text-[#2A1019] placeholder:text-[#6B4350]/65 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => onChange('')}
                aria-label="Clear search text"
                className="rounded-full p-1 text-[#6B4350] hover:bg-[#F6E9ED]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="submit"
              className="hidden shrink-0 rounded-full bg-[#450D20] px-4 py-1.5 text-[11px] font-semibold tracking-[0.1em] text-white uppercase hover:bg-[#6E1734] sm:inline-flex"
            >
              Search
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close search"
              className="rounded-full p-1 text-[#450D20] hover:bg-[#F6E9ED]"
            >
              <X className="h-4 w-4" />
            </button>
          </form>

          {/* Popular Quick Terms */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-[10px] font-semibold tracking-[0.16em] text-[#9E6B4F] uppercase">
              Trending:
            </span>
            {['Roses', 'Sunflowers', 'Peonies', 'Lotus', 'Chocolate', 'Teddy', 'Lavender', 'Birthday'].map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => onSubmit(term)}
                className="rounded-full border border-[#C89D7C]/40 bg-white px-3.5 py-1 text-[11.5px] font-medium text-[#450D20] transition-colors hover:border-[#450D20] hover:bg-[#450D20] hover:text-white"
              >
                {term}
              </button>
            ))}
          </div>
        </div>

        {/* Instant Live Results */}
        {query.trim().length > 0 && (
          <div className="border-t border-[#C89D7C]/25 bg-white/85 px-5 py-4 sm:px-6">
            {instantMatches.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#6B4350]">
                No exact match for “{query}”. Press Enter to browse the full Flower Shop.
              </p>
            ) : (
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-[10.5px] font-semibold tracking-[0.16em] text-[#9E6B4F] uppercase">
                    Instant Matches ({instantMatches.length})
                  </p>
                  <button
                    type="button"
                    onClick={() => onSubmit(query)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6E1734] hover:underline"
                  >
                    <span>See all in Flower Shop</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {instantMatches.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        if (onSelectProduct) {
                          onSelectProduct(item);
                        } else {
                          onSubmit(item.name);
                        }
                      }}
                      className="flex items-center gap-3 rounded-2xl border border-[#C89D7C]/28 bg-[#FBF6F3] p-2.5 text-left transition-all hover:border-[#6E1734]/50 hover:bg-white"
                    >
                      <div className="h-14 w-12 shrink-0 overflow-hidden rounded-t-full rounded-b-md bg-white p-0.5">
                        <img
                          src={item.image}
                          alt=""
                          className={`h-full w-full ${
                            item.blendMultiply ? 'object-contain mix-blend-multiply' : 'object-cover'
                          }`}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-editorial text-[15px] text-[#2A1019]">
                          {item.name}
                        </p>
                        <p className="truncate text-[10.5px] text-[#6B4350]">
                          {item.flowerName}
                        </p>
                        <p className="mt-0.5 text-[12px] font-semibold tabular-nums text-[#6E1734]">
                          ₹{item.price}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

interface ProductModalProps {
  product: StoreProduct | null;
  allProducts?: StoreProduct[];
  activeCity: CityConfig;
  selectedPinZone: PinZoneInfo | null;
  isWishlisted: boolean;
  onClose: () => void;
  onSelectProduct?: (product: StoreProduct) => void;
  onToggleWishlist: (id: string) => void;
  onAddToCart: (item: CartItem) => void;
}

export function ProductDetailModal({
  product,
  allProducts = [],
  activeCity,
  selectedPinZone,
  isWishlisted,
  onClose,
  onSelectProduct,
  onToggleWishlist,
  onAddToCart,
}: ProductModalProps) {
  const [note, setNote] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [wrapId, setWrapId] = useState<string>(WRAP_STYLES[0].id);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);
  const [activeImage, setActiveImage] = useState<string>('');
  const [pinCheck, setPinCheck] = useState(selectedPinZone?.pincode ?? activeCity.defaultPincode);
  const [pinStatus, setPinStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [pairAddedId, setPairAddedId] = useState<string | null>(null);

  useEffect(() => {
    setNote('');
    setQuantity(1);
    setWrapId(WRAP_STYLES[0].id);
    setSelectedVariantId(product?.variants?.[0]?.id ?? null);
    setActiveImage(product?.image ?? '');
    setPinStatus(null);
    setPinCheck(selectedPinZone?.pincode ?? activeCity.defaultPincode);
  }, [product?.id, product?.image, product?.variants, selectedPinZone?.pincode, activeCity.defaultPincode]);

  useEffect(() => {
    if (!product) return;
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
  }, [product, onClose]);

  if (!product) return null;

  const cityAvail = product.cityAvailability[activeCity.id];
  const seller = cityAvail ? getSellerById(activeCity, cityAvail.sellerId) : undefined;
  const sellerLabel = seller
    ? `${seller.name} · ${seller.area}, ${activeCity.name}`
    : product.sourceLabel;
  const deliveryInfo = resolveDeliveryLabel(
    activeCity,
    selectedPinZone,
    cityAvail?.sameDayEligible ?? false
  );
  const isArch = product.stemType === 'single' || product.stemType === 'double';
  const showWrapPicker =
    product.category === 'flowers' || product.category === 'combos';
  const selectedWrap = WRAP_STYLES.find((w) => w.id === wrapId) ?? WRAP_STYLES[0];
  const variants = product.variants ?? [];
  const activeVariant = variants.length > 0
    ? variants.find((v) => v.id === selectedVariantId) ?? variants[0]
    : null;
  const effectivePrice = activeVariant ? activeVariant.price : product.price;
  const effectiveMrp = activeVariant
    ? (activeVariant.mrp ?? (product.mrp && product.mrp > effectivePrice ? product.mrp : undefined))
    : product.mrp;
  const discountPct =
    effectiveMrp && effectiveMrp > effectivePrice
      ? Math.round(((effectiveMrp - effectivePrice) / effectiveMrp) * 100)
      : 0;
  const lineTotal = effectivePrice * quantity;
  const galleryList = [
    product.image,
    ...(product.galleryImages ?? []).filter((g) => g && g !== product.image),
  ];
  const displayedImage = activeImage || product.image;

  const pairSuggestions = allProducts
    .filter(
      (p) =>
        p.id !== product.id &&
        (p.category === 'gifts' || p.id === 'chocolate-celebration-box' || p.id === 'damask-rose-soy-candle')
    )
    .slice(0, 3);

  const related = allProducts
    .filter((p) => p.id !== product.id && p.menuSection === product.menuSection)
    .slice(0, 3);

  const handleCheckPin = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = pinCheck.trim().replace(/\D/g, '');
    if (cleaned.length !== 6) {
      setPinStatus({ ok: false, text: 'Please enter a valid 6-digit Indian PIN code.' });
      return;
    }
    const found = lookupPinAcrossCities(cleaned);
    if (!found) {
      setPinStatus({
        ok: false,
        text: `PIN ${cleaned} is not active yet (active zones: ${activeCity.deliveryZones.map((z) => z.pincode).join(', ')}).`,
      });
      return;
    }
    const res = resolveDeliveryLabel(
      found.city,
      found.zone,
      cityAvail?.sameDayEligible ?? false
    );
    setPinStatus({ ok: res.isSameDay, text: `${found.zone.pincode} · ${found.zone.area.split('/')[0].trim()} — ${res.text}` });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      className="atelier-scroll fixed inset-0 z-[60] flex h-screen w-screen flex-col overflow-y-auto bg-[#FBF6F3] text-[#2A1019]"
    >
      <header className="sticky top-0 z-20 border-b border-[#C89D7C]/28 bg-[#FBF6F3]/96 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <button
            type="button"
            onClick={onClose}
            className="group inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-[#450D20] uppercase hover:text-[#8C1D40]"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            <span>Back to Shop</span>
          </button>
          <span className="font-editorial text-[24px] tracking-[-0.02em] text-[#450D20]">
            sunflora<span className="text-[#C89D7C]">.</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#C89D7C]/40 bg-white text-[#450D20] hover:border-[#450D20]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 sm:px-8 lg:py-14">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left Grand Museum Frame */}
          <div className="lg:col-span-6">
            <div className="relative">
              {discountPct > 0 && (
                <span className="absolute left-5 top-5 z-10 rounded-full bg-[#450D20] px-3 py-1 text-[10px] font-semibold tracking-[0.1em] text-[#F6D68B] uppercase tabular-nums shadow-md">
                  Save {discountPct}%
                </span>
              )}
              <div
                className={`bg-gradient-to-b from-white via-[#FBF7F4] to-[#F2E7E1] p-3 shadow-[0_34px_68px_-28px_rgba(42,16,25,0.44)] ring-1 ring-[#C89D7C]/48 sm:p-4 ${
                  isArch ? 'rounded-t-[999px] rounded-b-3xl' : 'rounded-3xl'
                }`}
              >
                <div
                  className={`aspect-[4/4.4] overflow-hidden ${
                    isArch ? 'rounded-t-[999px] rounded-b-2xl' : 'rounded-2xl'
                  } ${
                    product.blendMultiply
                      ? 'bg-[#FBF6F3]'
                      : isArch
                        ? 'bg-gradient-to-b from-[#F4EEEC] to-[#E6DCD6]'
                        : 'bg-[#F6E9ED]/65'
                  }`}
                >
                  <img
                    src={displayedImage}
                    alt={product.imageAlt}
                    className={`h-full w-full transition-opacity duration-300 ${
                      product.blendMultiply
                        ? 'object-contain p-8 mix-blend-multiply'
                        : isArch
                          ? 'object-contain p-3'
                          : 'object-cover'
                    }`}
                  />
                </div>
              </div>
              {galleryList.length > 1 && (
                <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                  {galleryList.map((imgUrl, idx) => {
                    const active = displayedImage === imgUrl;
                    return (
                      <button
                        key={`${imgUrl}-${idx}`}
                        type="button"
                        onClick={() => setActiveImage(imgUrl)}
                        aria-label={`View photo ${idx + 1} of ${product.name}`}
                        className={`h-16 w-16 overflow-hidden rounded-xl border-2 bg-white p-0.5 transition-all ${
                          active
                            ? 'border-[#450D20] ring-2 ring-[#C89D7C]/45'
                            : 'border-[#E2D6CE] opacity-75 hover:opacity-100'
                        }`}
                      >
                        <img src={imgUrl} alt="" className="h-full w-full rounded-lg object-cover" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Quiet Craft Standards Strip under Photo */}
            <div className="mt-5 grid grid-cols-3 gap-2.5 text-center">
              {[
                { icon: Flower2, label: '5 AM Fresh' },
                { icon: Truck, label: 'Upright Care' },
                { icon: Gift, label: 'Free Card' },
              ].map((badge) => {
                const Icon = badge.icon;
                return (
                  <div
                    key={badge.label}
                    className="flex flex-col items-center gap-1 rounded-2xl border border-[#C89D7C]/30 bg-white/85 px-3 py-3 text-[#450D20]"
                  >
                    <Icon className="h-4 w-4 text-[#9E6B4F]" strokeWidth={1.7} />
                    <span className="text-[10.5px] font-semibold tracking-[0.06em]">
                      {badge.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Rich Editorial Product Details */}
          <div className="flex flex-col lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[10.5px] font-semibold tracking-[0.2em] text-[#9E6B4F] uppercase">
                {product.flowerName}
              </p>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#C89D7C]/40 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#450D20] tabular-nums">
                <Star className="h-3 w-3 fill-[#D69E2E] text-[#D69E2E]" />
                {product.rating.toFixed(1)} · {product.reviewCount} ratings
              </span>
            </div>

            <p className="mt-1 text-[11.5px] text-[#6B4350]">{sellerLabel}</p>

            <h1 className="font-editorial mt-2.5 text-[38px] font-normal leading-[1.05] text-[#2A1019] sm:text-[48px]">
              {product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <span className="font-editorial text-[34px] font-medium text-[#450D20] tabular-nums">
                ₹{effectivePrice.toLocaleString('en-IN')}
              </span>
              {effectiveMrp && effectiveMrp > effectivePrice && (
                <>
                  <span className="text-sm text-[#6B4350]/65 line-through tabular-nums">
                    ₹{effectiveMrp.toLocaleString('en-IN')}
                  </span>
                  <span className="rounded-full bg-[#E6F4EC] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#22543D] tabular-nums">
                    You save ₹{(effectiveMrp - effectivePrice).toLocaleString('en-IN')}
                  </span>
                </>
              )}
              <span className="text-[11px] text-[#6B4350]">Inclusive of linen wrap &amp; note card</span>
            </div>

            {variants.length > 0 && (
              <div className="mt-5">
                <p className="text-[11px] font-semibold tracking-[0.12em] text-[#450D20] uppercase">
                  Select Size / Stems
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {variants.map((v) => {
                    const active = activeVariant?.id === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedVariantId(v.id)}
                        className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[12px] font-medium transition-all ${
                          active
                            ? 'border-[#450D20] bg-[#450D20] text-white shadow-xs'
                            : 'border-[#C89D7C]/45 bg-white text-[#2A1019] hover:border-[#450D20]/60'
                        }`}
                      >
                        <span>{v.label}</span>
                        <span className={`tabular-nums font-semibold ${active ? 'text-[#F6D68B]' : 'text-[#6E1734]'}`}>
                          ₹{v.price.toLocaleString('en-IN')}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {product.isSeasonal && (
              <p className="mt-3 rounded-2xl border border-[#C89D7C]/45 bg-[#F6E9ED]/80 px-4 py-2.5 text-xs text-[#450D20]">
                {product.seasonalNote ??
                  'Seasonal bloom — availability depends on daily seller inventory.'}
              </p>
            )}

            <p className="mt-4 text-[14.5px] leading-[1.72] text-[#5C3A45]">
              {product.description}
            </p>

            {/* Specifications Grid */}
            <dl className="mt-5 grid grid-cols-2 gap-3 rounded-2xl border border-[#C89D7C]/30 bg-white/85 p-4 text-xs">
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9E6B4F]">
                  Size / Count
                </dt>
                <dd className="mt-0.5 font-semibold text-[#2A1019]">{product.sizeLabel}</dd>
              </div>
              {product.vaseLife && (
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9E6B4F]">
                    Expected Freshness
                  </dt>
                  <dd className="mt-0.5 font-semibold text-[#2A1019]">{product.vaseLife}</dd>
                </div>
              )}
              {product.fragrance && (
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9E6B4F]">
                    Scent Notes
                  </dt>
                  <dd className="mt-0.5 font-semibold text-[#2A1019]">{product.fragrance}</dd>
                </div>
              )}
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9E6B4F]">
                  Care Guidance
                </dt>
                <dd className="mt-0.5 font-semibold text-[#2A1019]">
                  {product.category === 'gifts'
                    ? 'Store cool & dry'
                    : 'Trim diagonally, cool water'}
                </dd>
              </div>
            </dl>

            {/* Wrapping Paper & Ribbon Tone Picker */}
            {showWrapPicker && (
              <div className="mt-5">
                <p className="text-[11px] font-semibold tracking-[0.12em] text-[#450D20] uppercase">
                  Wrap &amp; Ribbon Finish — <span className="font-normal normal-case text-[#6B4350]">{selectedWrap.label}</span>
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {WRAP_STYLES.map((wrap) => {
                    const active = wrap.id === wrapId;
                    return (
                      <button
                        key={wrap.id}
                        type="button"
                        onClick={() => setWrapId(wrap.id)}
                        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-medium transition-all ${
                          active
                            ? 'border-[#450D20] bg-[#450D20] text-white'
                            : 'border-[#C89D7C]/40 bg-white text-[#2A1019] hover:border-[#450D20]/60'
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/15"
                          style={{
                            background: `linear-gradient(135deg, ${wrap.swatch} 55%, ${wrap.ribbon} 55%)`,
                          }}
                        />
                        <span>{wrap.label.split('&')[0].trim()}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Complimentary Handwritten Cotton Card with Live Preview */}
            <div className="mt-5">
              <label htmlFor="modal-note" className="flex items-center justify-between text-[11px] font-semibold tracking-[0.12em] text-[#450D20] uppercase">
                <span>
                  {product.supportsPersonalisation
                    ? 'Personalised Card / Name Note'
                    : 'Complimentary Cotton Card Note'}
                </span>
                <span className="font-normal normal-case text-[#9E6B4F]">{note.length}/120</span>
              </label>
              <input
                id="modal-note"
                type="text"
                maxLength={120}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Write a warm message (e.g. Happy Birthday, always proud of you)..."
                className="mt-2 h-11 w-full rounded-full border border-[#C89D7C]/45 bg-white px-4 text-sm text-[#2A1019] placeholder:text-[#6B4350]/60 focus:border-[#6E1734] focus:outline-none"
              />
              {note.trim() && (
                <div className="mt-2.5 rounded-2xl border border-[#C89D7C]/40 bg-[#FFFDF9] px-4 py-3 text-center shadow-xs">
                  <p className="text-[9px] font-semibold tracking-[0.2em] text-[#9E6B4F] uppercase">
                    Cotton Card Preview
                  </p>
                  <p className="font-editorial mt-1 text-[16px] italic text-[#450D20]">
                    “{note.trim()}”
                  </p>
                </div>
              )}
            </div>

            {/* Per-product PIN Delivery Checker */}
            <div className="mt-5 border-y border-[#C89D7C]/26 py-4">
              <div className="flex items-center gap-2 text-xs font-medium text-[#450D20]">
                <MapPin className="h-3.5 w-3.5 text-[#9E6B4F]" />
                <span>{deliveryInfo.text}</span>
              </div>
              <form onSubmit={handleCheckPin} className="mt-3 flex max-w-sm gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={pinCheck}
                  onChange={(e) => setPinCheck(e.target.value.replace(/\D/g, ''))}
                  placeholder="Check PIN e.g. 281001"
                  className="h-9 flex-1 rounded-full border border-[#C89D7C]/45 bg-white px-3.5 text-xs tabular-nums focus:border-[#6E1734] focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-9 rounded-full border border-[#450D20] px-4 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#450D20] hover:bg-[#450D20] hover:text-white"
                >
                  Check
                </button>
              </form>
              {pinStatus && (
                <p className={`mt-2 text-[11px] font-medium ${pinStatus.ok ? 'text-[#22543D]' : 'text-[#6E1734]'}`}>
                  {pinStatus.text}
                </p>
              )}
            </div>

            {/* Quantity + Primary Add to Bag Bar */}
            <div className="mt-6 flex items-center gap-3">
              <div className="inline-flex h-12 items-center rounded-full border border-[#C89D7C]/50 bg-white px-1.5 text-[#450D20]">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#F6E9ED]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-7 text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#F6E9ED]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  const baseLabel = seller ? seller.name : product.sourceLabel;
                  const subParts = [
                    activeVariant ? activeVariant.label : null,
                    showWrapPicker ? selectedWrap.label.split('&')[0].trim() : null,
                    baseLabel,
                  ].filter(Boolean);
                  onAddToCart({
                    id: `${product.id}-${activeVariant?.id ?? 'std'}-${wrapId}-${Date.now()}`,
                    productId: product.id,
                    name: activeVariant ? `${product.name} (${activeVariant.label})` : product.name,
                    subtitle: subParts.join(' · '),
                    image: displayedImage,
                    unitPrice: effectivePrice,
                    quantity,
                    note: note.trim() || undefined,
                    variantId: activeVariant?.id,
                    variantLabel: activeVariant?.label,
                  });
                  onClose();
                }}
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#2D0613] to-[#6E1734] text-[11.5px] font-semibold tracking-[0.12em] text-white uppercase shadow-[0_14px_30px_-14px_rgba(45,6,19,0.75)] transition-all hover:brightness-110"
              >
                <ShoppingBag className="h-4 w-4 text-[#F6D68B]" />
                <span>Add to Bag · ₹{lineTotal.toLocaleString('en-IN')}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label="Toggle wishlist"
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border transition-colors ${
                  isWishlisted
                    ? 'border-[#8C1D40] bg-[#F6E9ED] text-[#8C1D40]'
                    : 'border-[#C89D7C]/50 bg-white text-[#450D20] hover:border-[#8C1D40]'
                }`}
              >
                <Heart
                  className={`h-4 w-4 ${isWishlisted ? 'fill-[#8C1D40] text-[#8C1D40]' : ''}`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Pair It With Upsell Strip */}
        {pairSuggestions.length > 0 && (
          <section className="mt-14 rounded-3xl border border-[#C89D7C]/35 bg-white/85 p-6 sm:p-8">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.2em] text-[#9E6B4F] uppercase">
                  ◆ Complete the Gesture
                </p>
                <h2 className="font-editorial mt-1 text-[26px] text-[#2A1019]">
                  Pair with artisan keepsakes
                </h2>
              </div>
              <span className="text-xs text-[#6B4350]">One-click add to your bag</span>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {pairSuggestions.map((addon) => {
                const isAdded = pairAddedId === addon.id;
                return (
                  <div
                    key={addon.id}
                    className="flex items-center gap-3.5 rounded-2xl border border-[#C89D7C]/30 bg-[#FBF6F3] p-3"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectProduct?.(addon)}
                      className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-white"
                    >
                      <img src={addon.image} alt="" className="h-full w-full object-cover" />
                    </button>
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => onSelectProduct?.(addon)}
                        className="truncate text-left font-editorial text-[16px] text-[#2A1019] hover:text-[#8C1D40]"
                      >
                        {addon.name}
                      </button>
                      <p className="text-xs font-semibold tabular-nums text-[#6E1734]">
                        ₹{addon.price}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPairAddedId(addon.id);
                        onAddToCart({
                          id: `${addon.id}-addon-${Date.now()}`,
                          productId: addon.id,
                          name: addon.name,
                          subtitle: addon.sourceLabel,
                          image: addon.image,
                          unitPrice: addon.price,
                          quantity: 1,
                        });
                        window.setTimeout(() => setPairAddedId((curr) => (curr === addon.id ? null : curr)), 900);
                      }}
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors ${
                        isAdded
                          ? 'bg-[#2E6A4E] text-white'
                          : 'bg-[#450D20] text-white hover:bg-[#6E1734]'
                      }`}
                      aria-label={`Add ${addon.name}`}
                    >
                      {isAdded ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* More from this collection */}
        {related.length > 0 && (
          <section className="mt-14 border-t border-[#C89D7C]/26 pt-10">
            <h2 className="font-editorial text-[28px] font-normal text-[#2A1019]">
              More from this <span className="italic text-[#8C1D40]">collection</span>
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
              {related.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectProduct?.(item)}
                  className="editorial-card-white group flex flex-col overflow-hidden text-left"
                >
                  <div className="aspect-[4/4.2] w-full overflow-hidden bg-[#F6E9ED]/55">
                    <img
                      src={item.image}
                      alt={item.imageAlt}
                      className={`h-full w-full transition-transform duration-500 group-hover:scale-105 ${
                        item.blendMultiply
                          ? 'object-contain p-5 mix-blend-multiply'
                          : 'object-cover'
                      }`}
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-[10px] font-semibold tracking-[0.14em] text-[#9E6B4F] uppercase">
                      {item.flowerName}
                    </p>
                    <p className="font-editorial mt-1 text-[19px] text-[#2A1019] group-hover:text-[#8C1D40]">
                      {item.name}
                    </p>
                    <p className="mt-1 text-xs font-semibold tabular-nums text-[#6E1734]">
                      ₹{item.price}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
      </main>
    </motion.div>
  );
}

interface CartDrawerProps {
  open: boolean;
  activeCity: CityConfig;
  items: CartItem[];
  allProducts?: StoreProduct[];
  selectedPinZone: PinZoneInfo | null;
  onClose: () => void;
  onUpdateQty: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onQuickAddProduct?: (product: StoreProduct) => void;
  onProceedToCheckout: (couponCode: string) => void;
}

export function StoreCartDrawer({
  open,
  activeCity,
  items,
  allProducts = [],
  selectedPinZone,
  onClose,
  onUpdateQty,
  onRemove,
  onQuickAddProduct,
  onProceedToCheckout,
}: CartDrawerProps) {
  const [coupon, setCoupon] = useState('');
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const [couponMsg, setCouponMsg] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const subtotal = items.reduce((s, it) => s + it.unitPrice * it.quantity, 0);
  const discount =
    appliedCode === 'SUNFLORA10'
      ? Math.min(Math.round(subtotal * 0.1), 500)
      : appliedCode === 'BRAJ100' && subtotal >= 1199
        ? 100
        : 0;
  const freeAbove = selectedPinZone?.freeAbove ?? 999;
  const freeRemaining = Math.max(0, freeAbove - subtotal);
  const freePct = Math.min(100, Math.round((subtotal / freeAbove) * 100));
  const delivery = items.length === 0 || subtotal >= freeAbove ? 0 : selectedPinZone?.deliveryFee ?? 49;
  const total = Math.max(0, subtotal - discount + delivery);
  const inBagIds = new Set(items.map((it) => it.productId));

  const upsellItems = allProducts
    .filter(
      (p) =>
        !inBagIds.has(p.id) &&
        ['chocolate-celebration-box', 'damask-rose-soy-candle', 'single-golden-sunflower', 'single-crimson-rose'].includes(
          p.id
        )
    )
    .slice(0, 2);

  const applyCouponCode = (raw: string) => {
    const code = raw.trim().toUpperCase();
    setCoupon(code);
    if (code === 'SUNFLORA10') {
      setAppliedCode('SUNFLORA10');
      setCouponMsg({ tone: 'ok', text: 'SUNFLORA10 applied — 10% saved (up to ₹500).' });
    } else if (code === 'BRAJ100') {
      if (subtotal >= 1199) {
        setAppliedCode('BRAJ100');
        setCouponMsg({ tone: 'ok', text: 'BRAJ100 applied — flat ₹100 saved.' });
      } else {
        setAppliedCode(null);
        setCouponMsg({ tone: 'err', text: 'BRAJ100 requires a minimum subtotal of ₹1,199.' });
      }
    } else if (!code) {
      setAppliedCode(null);
      setCouponMsg({ tone: 'err', text: 'Try SUNFLORA10 (10% off) or BRAJ100 (₹100 off above ₹1,199).' });
    } else {
      setAppliedCode(code);
      setCouponMsg({ tone: 'ok', text: `Code "${code}" will be verified against studio promos at checkout.` });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      className="fixed inset-0 z-50 flex justify-end bg-[#23050F]/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <motion.aside
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
        className="flex h-full w-full max-w-md flex-col bg-[#FBF6F3] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Velvet Wine Bag Header */}
        <div className="flex items-center justify-between border-b border-[#E9CEB7]/25 bg-gradient-to-r from-[#24050F] via-[#450D20] to-[#651530] px-6 py-4.5 text-white">
          <div>
            <h2 className="font-editorial text-[25px] leading-tight text-white">
              Your <span className="italic text-[#F6D68B]">Bag</span>
            </h2>
            <p className="mt-0.5 text-[11px] text-[#E9CEB7]">
              {activeCity.name}
              {selectedPinZone ? ` · ${selectedPinZone.pincode}` : ''} · Free cotton note card included
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 text-white hover:bg-white/15"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Free Delivery Progress */}
        {items.length > 0 && (
          <div className="border-b border-[#E9DFD7] bg-white px-6 py-3">
            <div className="flex items-center justify-between text-[11.5px] font-medium">
              <span className={freeRemaining === 0 ? 'text-[#22543D]' : 'text-[#450D20]'}>
                {freeRemaining === 0
                  ? `Free delivery unlocked in ${activeCity.name}`
                  : `Add ₹${freeRemaining} more for free delivery`}
              </span>
              <span className="tabular-nums text-[10.5px] text-[#9E6B4F]">{freePct}%</span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EFE7E0]">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  freeRemaining === 0 ? 'bg-[#2E6A4E]' : 'bg-gradient-to-r from-[#6E1734] to-[#C89D7C]'
                }`}
                style={{ width: `${freePct}%` }}
              />
            </div>
          </div>
        )}

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#C89D7C]/40 bg-white text-[#8C1D40]">
              <ShoppingBag className="h-7 w-7 stroke-[1.5]" />
            </div>
            <p className="font-editorial mt-4 text-[26px] text-[#2A1019]">Your bag is empty</p>
            <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[#6B4350]">
              Add morning-cut single stems, signature bouquets, or artisan gift hampers from the Flower Shop.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 h-10 rounded-full bg-[#450D20] px-6 text-[11px] font-semibold tracking-[0.12em] text-white uppercase hover:bg-[#6E1734]"
            >
              Browse Blooms
            </button>
          </div>
        ) : (
          <>
            <div className="atelier-scroll flex-1 overflow-y-auto px-6 py-3">
              <div className="divide-y divide-[#C89D7C]/22">
                <AnimatePresence initial={false}>
                  {items.map((item) => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="flex gap-3.5 py-4"
                    >
                      <img
                        src={item.image}
                        alt=""
                        className="h-18 w-16 shrink-0 rounded-xl border border-[#C89D7C]/25 bg-white object-cover"
                      />
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate font-editorial text-[17px] leading-snug text-[#2A1019]">
                              {item.name}
                            </p>
                            <p className="truncate text-[10.5px] text-[#6B4350]">{item.subtitle}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemove(item.id)}
                            aria-label={`Remove ${item.name}`}
                            className="rounded-full p-1 text-[#6B4350]/75 hover:bg-[#F6E9ED] hover:text-[#6E1734]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        {item.note && (
                          <p className="mt-1 font-editorial text-xs italic text-[#6E1734]">
                            “{item.note}”
                          </p>
                        )}
                        <div className="mt-2.5 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-full border border-[#C89D7C]/45 bg-white">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() => onUpdateQty(item.id, -1)}
                              className="px-2.5 py-1 hover:text-[#8C1D40]"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-6 text-center text-xs font-semibold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() => onUpdateQty(item.id, 1)}
                              className="px-2.5 py-1 hover:text-[#8C1D40]"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <span className="font-editorial text-[19px] font-medium tabular-nums text-[#2A1019]">
                            ₹{(item.unitPrice * item.quantity).toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              {/* Complete Your Gift Mini Upsells */}
              {upsellItems.length > 0 && onQuickAddProduct && (
                <div className="mt-4 rounded-2xl border border-[#C89D7C]/35 bg-white p-3.5">
                  <p className="mb-2.5 flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.16em] text-[#9E6B4F] uppercase">
                    <Sparkles className="h-3 w-3" />
                    <span>Complete Your Gift</span>
                  </p>
                  <div className="space-y-2">
                    {upsellItems.map((up) => (
                      <div key={up.id} className="flex items-center gap-2.5">
                        <img
                          src={up.image}
                          alt=""
                          className="h-10 w-10 shrink-0 rounded-lg object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[11.5px] font-semibold text-[#2A1019]">{up.name}</p>
                          <p className="text-[10.5px] tabular-nums text-[#6E1734]">₹{up.price}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onQuickAddProduct(up)}
                          className="inline-flex h-7 shrink-0 items-center gap-1 rounded-full border border-[#450D20]/35 px-2.5 text-[10px] font-semibold text-[#450D20] hover:bg-[#450D20] hover:text-white"
                        >
                          <Plus className="h-2.5 w-2.5" /> Add
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2.5 border-t border-[#C89D7C]/30 bg-white px-6 py-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value)}
                  placeholder="Promo code (SUNFLORA10)"
                  className="h-9 flex-1 rounded-full border border-[#C89D7C]/42 bg-[#FBF6F3] px-3.5 text-xs focus:border-[#6E1734] focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => applyCouponCode(coupon)}
                  className="h-9 rounded-full border border-[#450D20] px-4 text-[11px] font-semibold text-[#450D20] hover:bg-[#450D20] hover:text-white"
                >
                  Apply
                </button>
              </div>

              {!discount && !couponMsg && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => applyCouponCode('SUNFLORA10')}
                    className="inline-flex items-center gap-1 rounded-full border border-[#C89D7C]/40 bg-[#FBF6F3] px-2.5 py-1 text-[10.5px] font-medium text-[#6E1734] hover:border-[#450D20]"
                  >
                    <Sparkles className="h-3 w-3 text-[#C89D7C]" />
                    <strong>SUNFLORA10</strong> · 10% off
                  </button>
                  <button
                    type="button"
                    onClick={() => applyCouponCode('BRAJ100')}
                    className="inline-flex items-center gap-1 rounded-full border border-[#C89D7C]/40 bg-[#FBF6F3] px-2.5 py-1 text-[10.5px] font-medium text-[#6E1734] hover:border-[#450D20]"
                  >
                    <strong>BRAJ100</strong> · ₹100 off
                  </button>
                </div>
              )}

              {couponMsg && (
                <p
                  className={`text-[10.5px] font-medium ${
                    couponMsg.tone === 'ok' ? 'text-[#22543D]' : 'text-[#8C1D40]'
                  }`}
                >
                  {couponMsg.text}
                </p>
              )}

              <dl className="space-y-1 border-t border-[#C89D7C]/20 pt-2 text-xs">
                <div className="flex justify-between text-[#6B4350]">
                  <dt>Subtotal</dt>
                  <dd className="tabular-nums text-[#2A1019]">₹{subtotal.toLocaleString('en-IN')}</dd>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-[#22543D]">
                    <dt>Promo discount ({appliedCode})</dt>
                    <dd className="tabular-nums">−₹{discount.toLocaleString('en-IN')}</dd>
                  </div>
                )}
                <div className="flex justify-between text-[#6B4350]">
                  <dt>Delivery ({activeCity.name})</dt>
                  <dd className="tabular-nums text-[#2A1019]">
                    {delivery === 0 ? (
                      <span className="font-semibold text-[#22543D]">Free</span>
                    ) : (
                      `₹${delivery}`
                    )}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-[#C89D7C]/24 pt-2 text-sm font-semibold text-[#2A1019]">
                  <dt>Estimated Total</dt>
                  <dd className="font-editorial text-[22px] tabular-nums text-[#450D20]">
                    ₹{total.toLocaleString('en-IN')}
                  </dd>
                </div>
              </dl>

              <p className="text-center text-[10.5px] text-[#6B4350]">
                Pay via UPI, Card, Netbanking or Cash on Delivery at the next step.
              </p>

              <button
                type="button"
                onClick={() => onProceedToCheckout(appliedCode ?? coupon.trim().toUpperCase())}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#2D0613] to-[#6E1734] text-[12px] font-semibold tracking-[0.12em] text-white uppercase shadow-md transition-all hover:brightness-110"
              >
                <span>Proceed to Checkout · ₹{total.toLocaleString('en-IN')}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </>
        )}
      </motion.aside>
    </motion.div>
  );
}

interface BuilderModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (item: CartItem) => void;
}

export function BouquetBuilderModal({ open, onClose, onAdd }: BuilderModalProps) {
  return <BespokeBouquetAtelier open={open} onClose={onClose} onAdd={onAdd} />;
}

interface AccountModalProps {
  open: boolean;
  activeCity: CityConfig;
  cities: CityConfig[];
  selectedPinZone: PinZoneInfo | null;
  wishlistCount: number;
  wishlistProducts?: StoreProduct[];
  onSelectCity: (cityId: string) => void;
  onSelectZone: (z: PinZoneInfo) => void;
  onSelectProduct?: (p: StoreProduct) => void;
  onToggleWishlist?: (id: string) => void;
  onClose: () => void;
}

export function AccountInfoModal({
  open,
  activeCity,
  cities,
  selectedPinZone,
  wishlistCount,
  wishlistProducts = [],
  onSelectCity,
  onSelectZone,
  onSelectProduct,
  onToggleWishlist,
  onClose,
}: AccountModalProps) {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#4E0F24]/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="max-h-[88vh] w-full max-w-md overflow-y-auto rounded-2xl bg-[#FFF5F7] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-2xl text-[#4E0F24]">
            Delivery City &amp; Zones
          </h2>
          <button type="button" onClick={onClose} aria-label="Close modal">
            <X className="h-5 w-5 text-[#4E0F24]" />
          </button>
        </div>

        <p className="mt-2 text-xs text-[#6B4350]">
          Current launch city:{' '}
          <strong className="text-[#4E0F24]">
            {activeCity.name}, {activeCity.state}
          </strong>
          . Saved wishlist items:{' '}
          <strong className="tabular-nums text-[#4E0F24]">{wishlistCount}</strong>.
        </p>

        {/* Scalable City Selector */}
        <div className="mt-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6B4350]">
            Select City
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {cities.map((city) => {
              const selected = city.id === activeCity.id;
              return (
                <button
                  key={city.id}
                  type="button"
                  onClick={() => onSelectCity(city.id)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                    selected
                      ? 'bg-[#4E0F24] text-[#FFFFFF]'
                      : 'border border-[#4E0F24]/20 text-[#4E0F24] hover:border-[#4E0F24]'
                  }`}
                >
                  {city.name}, {city.state}
                  {city.isDefault ? ' (Launch)' : ''}
                </button>
              );
            })}
          </div>
          <p className="mt-1.5 text-[11px] text-[#6B4350]">
            Additional cities across India can be enabled from the admin dashboard.
          </p>
        </div>

        <div className="mt-4 space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6B4350]">
            {activeCity.name} Delivery Zones
          </p>
          {activeCity.deliveryZones.map((zone) => {
            const active = selectedPinZone?.pincode === zone.pincode;
            return (
              <button
                key={zone.pincode}
                type="button"
                onClick={() => {
                  onSelectZone(zone);
                  onClose();
                }}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-left text-xs ${
                  active
                    ? 'border-[#4E0F24] bg-[#4E0F24] text-[#FFFFFF]'
                    : 'border-[#4E0F24]/15 text-[#4E0F24] hover:bg-[#FCE4EA]/60'
                }`}
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold">{zone.area}</p>
                  <p className={`mt-0.5 text-[11px] ${active ? 'text-[#FFFFFF]/80' : 'text-[#6B4350]'}`}>
                    {zone.sameDay ? `Same-day · ${zone.eta.split('(')[0].trim()}` : 'Scheduled next-day only'}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <span className="block tabular-nums font-semibold">{zone.pincode}</span>
                  <span className={`block text-[10px] ${active ? 'text-[#FCE4EA]' : 'text-[#6B4350]'}`}>
                    {zone.zoneCode}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {wishlistProducts.length > 0 && (
          <div className="mt-5 border-t border-[#4E0F24]/10 pt-4">
            <p className="text-xs font-semibold text-[#4E0F24]">Saved Wishlist</p>
            <div className="mt-2 space-y-2">
              {wishlistProducts.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#4E0F24]/10 bg-[#FCE4EA]/40 p-2"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectProduct?.(item);
                    }}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                  >
                    <img
                      src={item.image}
                      alt={item.imageAlt}
                      className="h-10 w-10 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[#2D141C]">{item.name}</p>
                      <p className="text-[11px] tabular-nums text-[#6B4350]">₹{item.price}</p>
                    </div>
                  </button>
                  {onToggleWishlist && (
                    <button
                      type="button"
                      onClick={() => onToggleWishlist(item.id)}
                      aria-label={`Remove ${item.name} from wishlist`}
                      className="shrink-0 p-1.5 text-[#6B4350] hover:text-[#8C1D40]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="mt-4 text-[11px] text-[#6B4350]">
          Select a Mathura delivery zone above to check same-day cutoffs and free delivery thresholds.
        </p>
      </div>
    </div>
  );
}

interface ArticleModalProps {
  article: BlogArticle | null;
  allArticles?: BlogArticle[];
  onSelectArticle?: (article: BlogArticle) => void;
  onOpenShop?: () => void;
  onClose: () => void;
}

export function ArticleReaderModal({
  article,
  allArticles = [],
  onSelectArticle,
  onOpenShop,
  onClose,
}: ArticleModalProps) {
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setCheckedSteps({});
  }, [article?.id]);

  useEffect(() => {
    if (!article) return;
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
  }, [article, onClose]);

  if (!article) return null;

  const currentIndex = allArticles.findIndex((a) => a.id === article.id);
  const prevArticle = currentIndex > 0 ? allArticles[currentIndex - 1] : null;
  const nextArticle =
    currentIndex >= 0 && currentIndex < allArticles.length - 1
      ? allArticles[currentIndex + 1]
      : null;

  const totalSteps = article.steps?.length ?? 0;
  const completedSteps = article.steps
    ? article.steps.filter((s) => checkedSteps[s.num]).length
    : 0;
  const stepProgress = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      role="dialog"
      aria-modal="true"
      aria-label={article.title}
      className="fixed inset-0 z-[65] flex items-center justify-center bg-[#1F040D]/62 p-3 backdrop-blur-xs sm:p-6"
      onClick={onClose}
    >
      <motion.article
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
        className="atelier-scroll max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#C89D7C]/45 bg-[#FBF6F3] text-[#2A1019] shadow-[0_36px_90px_-24px_rgba(20,3,8,0.68)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Full-Bleed Editorial Hero Cover */}
        <div className="relative aspect-[16/8.8] w-full overflow-hidden bg-[#2A0612]">
          <img
            src={article.image}
            alt={article.title}
            className={`h-full w-full ${
              article.id === 'rose-colour-guide'
                ? 'bg-[#FBF6F3] object-contain p-8'
                : 'object-cover'
            }`}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1F040D]/88 via-[#1F040D]/32 to-[#1F040D]/12" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close journal guide"
            className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-[#1F040D]/60 text-white backdrop-blur-md transition-colors hover:bg-[#450D20]"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 text-white">
            <div className="flex flex-wrap items-center gap-2.5 text-[10.5px] font-semibold tracking-[0.2em] text-[#F6D68B] uppercase">
              <span className="rounded-full border border-[#F6D68B]/45 bg-[#2A0612]/60 px-3 py-0.5 backdrop-blur-xs">
                {article.category}
              </span>
              <span className="text-[#E9CEB7]">{article.readTime}</span>
            </div>
            <h2 className="font-editorial mt-3 text-[28px] font-normal leading-[1.08] text-white sm:text-[40px]">
              {article.title}
            </h2>
            {article.subtitle && (
              <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-[#FBF6F3]/86">
                {article.subtitle}
              </p>
            )}
          </div>
        </div>

        {/* Highlights Strip */}
        {article.highlights && article.highlights.length > 0 && (
          <div className="grid grid-cols-3 divide-x divide-[#E5D8D0] border-b border-[#E5D8D0] bg-white">
            {article.highlights.map((h) => (
              <div key={h.label} className="px-4 py-4 text-center">
                <p className="text-[9.5px] font-semibold tracking-[0.16em] text-[#9E6B4F] uppercase">
                  {h.label}
                </p>
                <p className="font-editorial mt-1 text-[17px] text-[#450D20] sm:text-[20px]">
                  {h.value}
                </p>
              </div>
            ))}
          </div>
        )}

        <div className="space-y-8 p-6 sm:p-9">
          {/* Intro Editorial Copy */}
          <div className="space-y-3.5 text-[15px] leading-[1.8] text-[#472731]">
            {article.content.map((para, i) => (
              <p key={i} className={i === 0 ? 'font-editorial text-[19px] leading-[1.6] text-[#2A1019]' : ''}>
                {para}
              </p>
            ))}
          </div>

          {/* Interactive Step-by-Step Care Checklist */}
          {article.steps && article.steps.length > 0 && (
            <section className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#E5D8D0] pb-3">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.22em] text-[#9E6B4F] uppercase">
                    ◆ Step-by-Step Ritual
                  </p>
                  <h3 className="font-editorial mt-1 text-[26px] text-[#2A1019]">
                    The 5-Minute Arrival Routine
                  </h3>
                </div>
                <span className="text-[11px] font-semibold tabular-nums text-[#6E1734]">
                  {completedSteps}/{totalSteps} done
                </span>
              </div>

              {/* Subtle Interactive Progress Bar */}
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EAE0D8]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#6E1734] to-[#C89D7C] transition-all duration-300"
                  style={{ width: `${stepProgress}%` }}
                />
              </div>

              <div className="space-y-3">
                {article.steps.map((step) => {
                  const done = Boolean(checkedSteps[step.num]);
                  return (
                    <button
                      key={step.num}
                      type="button"
                      onClick={() =>
                        setCheckedSteps((prev) => ({ ...prev, [step.num]: !prev[step.num] }))
                      }
                      className={`flex w-full items-start gap-4 rounded-2xl border p-4.5 text-left transition-all ${
                        done
                          ? 'border-[#2E6A4E]/35 bg-[#F2F8F5]'
                          : 'border-[#C89D7C]/35 bg-white hover:border-[#6E1734]/50'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold tabular-nums transition-colors ${
                          done
                            ? 'bg-[#2E6A4E] text-white'
                            : 'bg-gradient-to-br from-[#2D0613] to-[#6E1734] text-[#F6D68B]'
                        }`}
                      >
                        {done ? <Check className="h-4 w-4" /> : step.num}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h4
                          className={`font-editorial text-[20px] leading-snug ${
                            done ? 'text-[#22543D] line-through opacity-80' : 'text-[#2A1019]'
                          }`}
                        >
                          {step.title}
                        </h4>
                        <p className="mt-1 text-[13.5px] leading-relaxed text-[#5C3A45]">
                          {step.detail}
                        </p>
                        {step.tip && (
                          <p className="mt-2 border-l-2 border-[#C89D7C] pl-3 text-[12px] italic text-[#7B4D5C]">
                            Studio Tip: {step.tip}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Flower-by-Flower Quick Guide */}
          {article.flowerTips && article.flowerTips.length > 0 && (
            <section className="space-y-4">
              <div className="border-b border-[#E5D8D0] pb-2.5">
                <p className="text-[10px] font-semibold tracking-[0.22em] text-[#9E6B4F] uppercase">
                  ◆ Variety Care Matrix
                </p>
                <h3 className="font-editorial mt-1 text-[26px] text-[#2A1019]">
                  Flower-by-Flower Guide
                </h3>
              </div>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {article.flowerTips.map((item) => (
                  <div
                    key={item.name}
                    className="rounded-2xl border border-[#C89D7C]/35 bg-white p-4.5"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <h4 className="font-editorial text-[19px] text-[#450D20]">{item.name}</h4>
                      <span className="shrink-0 rounded-full bg-[#F6E9ED] px-2.5 py-0.5 text-[10px] font-semibold text-[#6E1734] tabular-nums">
                        {item.life}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#6B4350]">
                      {item.tip}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Natural Kitchen Flower Food Recipe */}
          {article.proRecipe && (
            <section className="rounded-3xl border border-[#C89D7C]/45 bg-gradient-to-br from-[#2A0612] via-[#450D20] to-[#631530] p-6 text-white sm:p-7">
              <p className="text-[10px] font-semibold tracking-[0.24em] text-[#F6D68B] uppercase">
                ◆ Studio Secret · DIY Recipe
              </p>
              <h3 className="font-editorial mt-1.5 text-[26px] text-white">
                {article.proRecipe.title}
              </h3>
              <ul className="mt-4 space-y-2 text-[13.5px] text-[#FBF6F3]/90">
                {article.proRecipe.ingredients.map((ing) => (
                  <li key={ing} className="flex items-center gap-2.5">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#F6D68B]" />
                    <span>{ing}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 border-t border-white/15 pt-3.5 text-[12px] italic text-[#E9CEB7]">
                {article.proRecipe.note}
              </p>
            </section>
          )}

          {/* Common Mistakes: Avoid vs Instead */}
          {article.mistakes && article.mistakes.length > 0 && (
            <section className="space-y-4">
              <div className="border-b border-[#E5D8D0] pb-2.5">
                <p className="text-[10px] font-semibold tracking-[0.22em] text-[#9E6B4F] uppercase">
                  ◆ Quick Save
                </p>
                <h3 className="font-editorial mt-1 text-[26px] text-[#2A1019]">
                  Avoid These — Do This Instead
                </h3>
              </div>
              <div className="divide-y divide-[#E9DFD7] rounded-2xl border border-[#C89D7C]/35 bg-white">
                {article.mistakes.map((m) => (
                  <div
                    key={m.avoid}
                    className="grid grid-cols-1 gap-2 p-4 text-[12.5px] sm:grid-cols-2 sm:gap-5"
                  >
                    <div className="flex items-start gap-2 text-[#8C1D40]">
                      <span className="mt-0.5 font-bold">✕</span>
                      <span>{m.avoid}</span>
                    </div>
                    <div className="flex items-start gap-2 font-medium text-[#22543D]">
                      <span className="mt-0.5 font-bold">✓</span>
                      <span>{m.instead}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Closing Editorial Quote */}
          {article.closingQuote && (
            <blockquote className="border-y border-[#C89D7C]/35 py-5 text-center font-editorial text-[21px] italic leading-relaxed text-[#450D20]">
              “{article.closingQuote}”
            </blockquote>
          )}

          {/* Footer Navigation & Shop CTA */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              {prevArticle && onSelectArticle && (
                <button
                  type="button"
                  onClick={() => onSelectArticle(prevArticle)}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#C89D7C]/45 bg-white px-4 text-[11px] font-semibold text-[#450D20] hover:border-[#450D20]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Prev Guide</span>
                </button>
              )}
              {nextArticle && onSelectArticle && (
                <button
                  type="button"
                  onClick={() => onSelectArticle(nextArticle)}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#C89D7C]/45 bg-white px-4 text-[11px] font-semibold text-[#450D20] hover:border-[#450D20]"
                >
                  <span>Next Guide</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex h-10 items-center rounded-full border border-[#C89D7C]/45 bg-white px-4 text-[11px] font-semibold text-[#450D20] hover:bg-[#F6E9ED]"
              >
                Print Guide
              </button>
              {onOpenShop && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenShop();
                  }}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-gradient-to-r from-[#2D0613] to-[#6E1734] px-5 text-[11px] font-semibold tracking-[0.1em] text-white uppercase hover:brightness-110"
                >
                  <span>Shop Fresh Blooms</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </motion.article>
    </motion.div>
  );
}
