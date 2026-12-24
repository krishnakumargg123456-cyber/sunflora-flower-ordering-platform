import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  ArrowUp,
  Check,
  ChevronDown,
  Flower2,
  Heart,
  MapPin,
  Plus,
  ShoppingBag,
  Sparkles,
  Store,
} from 'lucide-react';
import {
  getSellerById,
  lookupPinAcrossCities,
  resolveDeliveryLabel,
} from '../../data/cities';
import {
  APPROVED_LOGO_SRC,
  BLOG_ARTICLES,
  FAQS_LIST,
  HOW_IT_WORKS_STEPS,
  OCCASIONS_LIST,
  WHY_CHOOSE_ITEMS,
  type BlogArticle,
  type CityConfig,
  type PinZoneInfo,
  type StoreProduct,
} from '../../data/storeData';
import type { InfoModalTab } from './ExtraModals';

interface StorefrontSectionsProps {
  activeCity: CityConfig;
  cities: CityConfig[];
  products: StoreProduct[];
  wishlistIds: string[];
  selectedPinZone: PinZoneInfo | null;
  orderCount: number;
  cartCount: number;
  onSelectCity: (cityId: string) => void;
  onSelectPinZone: (zone: PinZoneInfo) => void;
  onOpenMenu: () => void;
  onOpenMenuOccasion: (occasionLabel: string) => void;
  onOpenBuilder: () => void;
  onOpenGiftFinder: () => void;
  onOpenTracker: () => void;
  onOpenLocation: () => void;
  onOpenBag: () => void;
  onOpenAdmin: () => void;
  onOpenInfo: (tab: Exclude<InfoModalTab, null>) => void;
  onOpenArticle: (article: BlogArticle) => void;
  onSelectProduct: (product: StoreProduct) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (product: StoreProduct) => void;
  onScrollToWebGLTop: () => void;
}

type DirectoryTab = 'occasions' | 'delivery' | 'how' | 'journal';

const BESTSELLER_IDS = [
  'heirloom-rose-bunch',
  'sunshine-sunflower',
  'chocolate-celebration-box',
  'elegant-gift-hamper',
];

export function StorefrontSections({
  activeCity,
  cities,
  products,
  wishlistIds,
  selectedPinZone,
  orderCount,
  cartCount,
  onSelectCity,
  onSelectPinZone,
  onOpenMenu,
  onOpenMenuOccasion,
  onOpenBuilder,
  onOpenGiftFinder,
  onOpenTracker,
  onOpenLocation,
  onOpenBag,
  onOpenAdmin,
  onOpenInfo,
  onOpenArticle,
  onSelectProduct,
  onToggleWishlist,
  onQuickAdd,
  onScrollToWebGLTop,
}: StorefrontSectionsProps) {
  const [activeTab, setActiveTab] = useState<DirectoryTab>('occasions');
  const [pinInput, setPinInput] = useState(selectedPinZone?.pincode ?? activeCity.defaultPincode);
  const [pinFeedback, setPinFeedback] = useState<{
    kind: 'ok' | 'nextday' | 'err';
    text: string;
  } | null>(null);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<'idle' | 'ok' | 'err'>('idle');

  const bestsellers = useMemo(() => {
    const picked = BESTSELLER_IDS.map((id) => products.find((p) => p.id === id)).filter(
      (p): p is StoreProduct => Boolean(p)
    );
    return picked.length >= 4 ? picked : products.slice(0, 4);
  }, [products]);

  // Dynamically compute starting price for each occasion from actual available products
  const occasionsWithPrices = useMemo(() => {
    return OCCASIONS_LIST.map((occ) => {
      const matching = products.filter((p) => p.occasions.includes(occ.label));
      const minPrice =
        matching.length > 0 ? Math.min(...matching.map((p) => p.price)) : null;
      return {
        ...occ,
        startingDisplay: minPrice ? `₹${minPrice.toLocaleString('en-IN')}` : occ.starting,
        matchCount: matching.length,
      };
    });
  }, [products]);

  const handlePinCheck = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = pinInput.trim().replace(/\D/g, '');
    if (cleaned.length !== 6) {
      setPinFeedback({ kind: 'err', text: 'Enter a valid 6-digit Indian PIN code.' });
      return;
    }
    const found = lookupPinAcrossCities(cleaned, cities);
    if (!found) {
      setPinFeedback({
        kind: 'err',
        text: `PIN ${cleaned} is outside our current ${activeCity.name} demo launch zones.`,
      });
      return;
    }
    onSelectCity(found.city.id);
    onSelectPinZone(found.zone);
    setPinFeedback(
      found.zone.sameDay
        ? {
            kind: 'ok',
            text: `Preview: Same-day eligible in ${found.zone.area.split('/')[0].trim()} · ${found.zone.eta.split('(')[0].trim()} (cut-off ${found.zone.cutoff}).`,
          }
        : {
            kind: 'nextday',
            text: `Preview: Scheduled next-day slot in ${found.zone.area.split('/')[0].trim()} · ${found.zone.eta}.`,
          }
    );
  };

  const handleNewsletter = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newsletterEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setNewsletterStatus('err');
      return;
    }
    setNewsletterStatus('ok');
    setNewsletterEmail('');
  };

  return (
    <div
      id="storefront"
      className="relative z-20 border-t border-[#24452B]/12 bg-[#FFF9EC] text-[#252A24]"
    >
      {/* 1. Mathura Location Banner & Quiet Editorial Promise */}
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        {activeCity.announcements[0] && (
          <p className="mb-6 border-b border-[#24452B]/12 pb-3 text-[11px] font-medium tracking-[0.14em] text-[#24452B] uppercase">
            {activeCity.announcements[0]}
          </p>
        )}

        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <p className="inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.2em] text-[#7568a2] uppercase">
              <MapPin className="h-3.5 w-3.5 stroke-[1.7] text-[#D99B48]" />
              <span>
                {activeCity.name}, {activeCity.state} · Demo Preview
              </span>
            </p>
            <h2 className="font-editorial mt-3 text-4xl font-normal leading-[1.03] tracking-[-0.02em] text-[#24452B] sm:text-5xl">
              A Little Gift,{' '}
              <span className="italic text-[#7568a2]">a Lot of Happiness.</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#252A24]/72 sm:text-[15px]">
              Flowers, Gifts &amp; Happiness — bringing smiles, one gift at a time.
              Browse our fresh-cut studio menu, design your own bunch, or send a
              same-day surprise across eligible {activeCity.name} zones.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenMenu}
              className="inline-flex h-11 items-center gap-2 bg-[#24452B] px-6 text-xs font-semibold tracking-[0.06em] text-[#FFF9EC] uppercase transition-colors hover:bg-[#1a3320]"
            >
              <Flower2 className="h-4 w-4 stroke-[1.7]" />
              <span>Open Flower Menu ({products.length})</span>
            </button>

            <button
              type="button"
              onClick={onOpenBuilder}
              className="inline-flex h-11 items-center border border-[#24452B]/35 px-5 text-xs font-semibold tracking-[0.04em] text-[#24452B] transition-colors hover:border-[#24452B] hover:bg-[#f3e6cf]/60"
            >
              Build a Bouquet
            </button>

            <button
              type="button"
              onClick={onOpenGiftFinder}
              className="inline-flex h-11 items-center gap-1.5 border border-[#7568a2]/40 px-5 text-xs font-semibold text-[#7568a2] transition-colors hover:border-[#7568a2] hover:bg-[#7568a2]/5"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Gift Finder</span>
            </button>
          </div>
        </div>

        {/* Minimal demo status bar */}
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#24452B]/12 pt-5 text-xs text-[#252A24]/68">
          <button
            type="button"
            onClick={onOpenLocation}
            className="inline-flex items-center gap-1.5 transition-colors hover:text-[#24452B]"
          >
            <MapPin className="h-3.5 w-3.5 text-[#D99B48]" />
            <span>
              {selectedPinZone
                ? `${selectedPinZone.area.split('/')[0].trim()} (${selectedPinZone.pincode}) · ${
                    selectedPinZone.sameDay ? 'Same-day eligible (demo)' : 'Scheduled next-day (demo)'
                  }`
                : `Select ${activeCity.name} PIN zone`}
            </span>
          </button>
          <span>•</span>
          <span>
            First-order promotional code:{' '}
            <strong className="font-semibold text-[#24452B]">SUNFLORA10</strong>
          </span>
          <span>•</span>
          <button
            type="button"
            onClick={onOpenTracker}
            className="transition-colors hover:text-[#24452B]"
          >
            Track Demo Order{orderCount > 0 ? ` (${orderCount})` : ''}
          </button>
          {cartCount > 0 && (
            <>
              <span>•</span>
              <button
                type="button"
                onClick={onOpenBag}
                className="inline-flex items-center gap-1 font-semibold text-[#24452B]"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>{cartCount} in bag</span>
              </button>
            </>
          )}
        </div>
      </section>

      {/* 2. Studio Bestsellers (Editorial Minimalist 4-Column Showcase) */}
      <section className="border-t border-[#24452B]/12 bg-[#f3e6cf]/40">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-medium tracking-[0.2em] text-[#24452B] uppercase">
                Picked for today · Demo Catalogue
              </p>
              <h3 className="font-editorial mt-1.5 text-3xl font-normal text-[#24452B] sm:text-4xl">
                Studio <span className="italic text-[#7568a2]">bestsellers.</span>
              </h3>
            </div>
            <button
              type="button"
              onClick={onOpenMenu}
              className="inline-flex items-center gap-1.5 border-b border-[#24452B]/50 pb-0.5 text-xs font-semibold tracking-[0.06em] text-[#24452B] uppercase transition-colors hover:border-[#7568a2] hover:text-[#7568a2]"
            >
              <span>Browse all {products.length} in Flower Menu</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {bestsellers.map((product) => {
              const cityAvail = product.cityAvailability[activeCity.id];
              const seller = cityAvail
                ? getSellerById(activeCity, cityAvail.sellerId)
                : undefined;
              const delivery = resolveDeliveryLabel(
                activeCity,
                selectedPinZone,
                cityAvail?.sameDayEligible ?? false
              );
              const wishlisted = wishlistIds.includes(product.id);

              return (
                <article
                  key={product.id}
                  className="group flex flex-col border-b border-[#24452B]/15 pb-5"
                >
                  <div className="relative aspect-[4/4.3] overflow-hidden bg-[#f3e6cf]/70">
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      aria-label={`View ${product.name}`}
                      className="h-full w-full"
                    >
                      <img
                        src={product.image}
                        alt={product.imageAlt}
                        loading="lazy"
                        className={`h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.04] ${
                          product.blendMultiply
                            ? 'object-contain p-4 mix-blend-multiply'
                            : 'object-cover'
                        }`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleWishlist(product.id)}
                      aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                      className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center bg-[#FFF9EC]/90 text-[#24452B] transition-colors hover:text-[#7568a2]"
                    >
                      <Heart
                        className={`h-3.5 w-3.5 ${
                          wishlisted ? 'fill-[#7568a2] text-[#7568a2]' : ''
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col pt-3.5">
                    <p className="truncate text-[10px] tracking-[0.14em] text-[#252A24]/55 uppercase">
                      {seller ? seller.name : product.sourceLabel}
                    </p>
                    <h4 className="font-editorial mt-1 text-xl font-normal leading-snug text-[#24452B]">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="text-left transition-colors hover:text-[#7568a2]"
                      >
                        {product.name}
                      </button>
                    </h4>
                    <p
                      className={`mt-1 text-[11px] ${
                        delivery.isSameDay ? 'text-[#24452B]' : 'text-[#252A24]/58'
                      }`}
                    >
                      {delivery.text}
                    </p>

                    <div className="mt-auto flex items-center justify-between pt-4">
                      <div className="flex items-baseline gap-2">
                        <span className="text-sm font-semibold tabular-nums text-[#252A24]">
                          ₹{product.price}
                        </span>
                        {product.mrp && (
                          <span className="text-[11px] text-[#252A24]/40 line-through tabular-nums">
                            ₹{product.mrp}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onQuickAdd(product)}
                        className="inline-flex h-8 items-center gap-1 border border-[#24452B] px-3.5 text-[10px] font-semibold tracking-[0.08em] text-[#24452B] uppercase transition-colors hover:bg-[#24452B] hover:text-[#FFF9EC]"
                      >
                        <Plus className="h-3 w-3" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Compact 4-Tab Editorial Directory */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div
          role="tablist"
          aria-label="Explore SUNFLORA"
          className="flex gap-7 overflow-x-auto border-b border-[#24452B]/14 pb-px"
        >
          {(
            [
              ['occasions', `Occasions (${OCCASIONS_LIST.length})`],
              ['delivery', 'Delivery & Sellers'],
              ['how', 'How It Works'],
              ['journal', 'Journal & FAQs'],
            ] as const
          ).map(([key, label]) => {
            const active = activeTab === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(key)}
                className={`shrink-0 border-b-2 pb-3 text-xs font-semibold tracking-[0.1em] uppercase transition-colors ${
                  active
                    ? 'border-[#24452B] text-[#24452B]'
                    : 'border-transparent text-[#252A24]/55 hover:text-[#24452B]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="mt-9">
          {/* Tab: 12 Occasions with dynamically calculated minimum prices */}
          {activeTab === 'occasions' && (
            <div className="grid grid-cols-2 gap-x-8 gap-y-5 sm:grid-cols-3 lg:grid-cols-4">
              {occasionsWithPrices.map((occ) => (
                <button
                  key={occ.id}
                  type="button"
                  onClick={() => onOpenMenuOccasion(occ.label)}
                  className="group flex flex-col border-b border-[#24452B]/12 pb-3.5 text-left transition-colors hover:border-[#7568a2]"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-editorial text-xl font-normal text-[#24452B] transition-colors group-hover:text-[#7568a2]">
                      {occ.label}
                    </span>
                    <span className="text-[11px] tabular-nums text-[#252A24]/55">
                      {occ.startingDisplay}
                    </span>
                  </div>
                  <span className="mt-0.5 text-xs text-[#252A24]/62">{occ.note}</span>
                </button>
              ))}
            </div>
          )}

          {/* Tab: Delivery & Local Mathura Sellers */}
          {activeTab === 'delivery' && (
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <p className="text-xs font-semibold tracking-[0.14em] text-[#24452B] uppercase">
                  Check {activeCity.name} PIN Availability (Demo Preview)
                </p>
                <form onSubmit={handlePinCheck} className="mt-3 flex max-w-sm gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    placeholder="e.g. 281001"
                    className="h-10 flex-1 border border-[#24452B]/25 bg-white/75 px-4 text-xs tabular-nums text-[#252A24] focus:border-[#24452B] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="h-10 bg-[#24452B] px-5 text-xs font-semibold tracking-[0.06em] text-[#FFF9EC] uppercase hover:bg-[#1a3320]"
                  >
                    Check
                  </button>
                </form>

                {pinFeedback && (
                  <p
                    className={`mt-2.5 text-xs ${
                      pinFeedback.kind === 'ok'
                        ? 'text-[#24452B]'
                        : pinFeedback.kind === 'nextday'
                        ? 'text-[#252A24]/80'
                        : 'text-[#7568a2]'
                    }`}
                  >
                    {pinFeedback.text}
                  </p>
                )}

                <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {activeCity.deliveryZones.map((zone) => {
                    const selected = selectedPinZone?.pincode === zone.pincode;
                    return (
                      <button
                        key={zone.pincode}
                        type="button"
                        onClick={() => {
                          setPinInput(zone.pincode);
                          onSelectPinZone(zone);
                          setPinFeedback(
                            zone.sameDay
                              ? {
                                  kind: 'ok',
                                  text: `Preview: Same-day eligible in ${zone.area.split('/')[0].trim()} · ${zone.eta.split('(')[0].trim()}.`,
                                }
                              : {
                                  kind: 'nextday',
                                  text: `Preview: Scheduled next-day slot in ${zone.area.split('/')[0].trim()}.`,
                                }
                          );
                        }}
                        className={`border px-3 py-2 text-left text-[11px] transition-colors ${
                          selected
                            ? 'border-[#24452B] bg-[#24452B] text-[#FFF9EC]'
                            : 'border-[#24452B]/15 bg-white/60 text-[#252A24] hover:border-[#24452B]'
                        }`}
                      >
                        <span className="block font-semibold tabular-nums">{zone.pincode}</span>
                        <span
                          className={`block truncate text-[10px] ${
                            selected ? 'text-[#FFF9EC]/78' : 'text-[#252A24]/60'
                          }`}
                        >
                          {zone.area.split('/')[0].trim()}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-3 text-[11px] text-[#252A24]/55">
                  Demo availability only — confirmed live slots, courier dispatch, and additional
                  Indian cities connect via backend and Admin Console.
                </p>
              </div>

              <div className="lg:col-span-6">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.14em] text-[#24452B] uppercase">
                  <Store className="h-3.5 w-3.5 text-[#D99B48]" />
                  <span>Local {activeCity.name} Partners (Sample Profiles)</span>
                </p>
                <div className="mt-3 divide-y divide-[#24452B]/10 border-y border-[#24452B]/10">
                  {activeCity.sellers.map((seller) => (
                    <div
                      key={seller.id}
                      className="flex items-start justify-between gap-4 py-3 text-xs"
                    >
                      <div>
                        <p className="font-editorial text-lg font-normal text-[#24452B]">
                          {seller.name}
                        </p>
                        <p className="text-[11px] text-[#252A24]/62">{seller.specialty}</p>
                      </div>
                      <div className="shrink-0 text-right text-[11px]">
                        <span className="block font-medium text-[#24452B]">
                          {seller.area} · {seller.pincode}
                        </span>
                        <span className="block text-[#252A24]/55">Sample local partner</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tab: How It Works & Why Sunflora */}
          {activeTab === 'how' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {HOW_IT_WORKS_STEPS.map((step) => (
                  <div key={step.num} className="border-t border-[#24452B]/20 pt-4">
                    <span className="font-editorial text-xl italic text-[#7568a2]">
                      {step.num}
                    </span>
                    <h4 className="font-editorial mt-1 text-2xl font-normal text-[#24452B]">
                      {step.title}
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#252A24]/70">
                      {step.desc}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-x-8 gap-y-4 border-t border-[#24452B]/12 pt-6 sm:grid-cols-2 lg:grid-cols-3">
                {WHY_CHOOSE_ITEMS.map((item) => (
                  <div key={item.title} className="flex items-start gap-2.5 text-xs">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#24452B]" />
                    <div>
                      <p className="font-semibold text-[#24452B]">{item.title}</p>
                      <p className="mt-0.5 text-[#252A24]/65">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab: Journal (6 Guides) & FAQs */}
          {activeTab === 'journal' && (
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="text-xs font-semibold tracking-[0.14em] text-[#24452B] uppercase">
                  Editorial Journal (6 Guides)
                </p>
                <div className="mt-3 divide-y divide-[#24452B]/10 border-y border-[#24452B]/10">
                  {BLOG_ARTICLES.map((art) => (
                    <button
                      key={art.id}
                      type="button"
                      onClick={() => onOpenArticle(art)}
                      className="group flex w-full items-center gap-4 py-3.5 text-left"
                    >
                      <img
                        src={art.image}
                        alt={art.title}
                        loading="lazy"
                        className="h-14 w-16 shrink-0 bg-[#f3e6cf] object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] tracking-[0.1em] text-[#7568a2] uppercase">
                          {art.category} · {art.readTime}
                        </p>
                        <h4 className="font-editorial truncate text-lg font-normal text-[#24452B] transition-colors group-hover:text-[#7568a2]">
                          {art.title}
                        </h4>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5">
                <p className="text-xs font-semibold tracking-[0.14em] text-[#24452B] uppercase">
                  Frequently Asked Questions
                </p>
                <div className="mt-3 divide-y divide-[#24452B]/10 border-y border-[#24452B]/10">
                  {FAQS_LIST.map((faq, idx) => {
                    const isOpen = openFaqIdx === idx;
                    return (
                      <div key={faq.q} className="py-3.5">
                        <button
                          type="button"
                          onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                          aria-expanded={isOpen}
                          className="flex w-full items-center justify-between gap-4 text-left text-xs font-semibold text-[#24452B]"
                        >
                          <span>{faq.q}</span>
                          <ChevronDown
                            className={`h-4 w-4 shrink-0 text-[#7568a2] transition-transform ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <p className="mt-2 pr-4 text-xs leading-relaxed text-[#252A24]/72">
                            {faq.a}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4. Minimal Editorial Footer & Newsletter */}
      <footer className="border-t border-[#24452B]/14 bg-[#f3e6cf]/60">
        <div className="mx-auto max-w-6xl px-6 py-12">
          <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
            <div className="max-w-sm">
              <img
                src={APPROVED_LOGO_SRC}
                alt="SUNFLORA — Flowers, Gifts & Happiness"
                className="h-14 w-auto object-contain mix-blend-multiply"
              />
              <p className="mt-3 text-xs leading-relaxed text-[#252A24]/72">
                Fresh blooms, thoughtful keepsake gifts and curated hampers crafted
                with local florists in {activeCity.name}, {activeCity.state}.
              </p>
            </div>

            <div className="max-w-sm flex-1">
              <p className="font-editorial text-2xl font-normal text-[#24452B]">
                Stay Close to <span className="italic text-[#7568a2]">Beautiful Moments.</span>
              </p>
              <form onSubmit={handleNewsletter} className="mt-3 flex gap-2">
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => {
                    setNewsletterEmail(e.target.value);
                    if (newsletterStatus !== 'idle') setNewsletterStatus('idle');
                  }}
                  placeholder="Your email for seasonal drops"
                  className="h-10 flex-1 border border-[#24452B]/25 bg-[#FFF9EC] px-4 text-xs text-[#252A24] placeholder:text-[#252A24]/45 focus:border-[#24452B] focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-10 shrink-0 bg-[#24452B] px-5 text-xs font-semibold tracking-[0.06em] text-[#FFF9EC] uppercase hover:bg-[#1a3320]"
                >
                  Join
                </button>
              </form>
              {newsletterStatus === 'ok' && (
                <p className="mt-1.5 text-[11px] text-[#24452B]">
                  Saved locally for this preview — thank you for joining.
                </p>
              )}
              {newsletterStatus === 'err' && (
                <p className="mt-1.5 text-[11px] text-[#7568a2]">
                  Please enter a valid email address.
                </p>
              )}
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#24452B]/14 pt-6 text-xs text-[#252A24]/70">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <button type="button" onClick={onOpenMenu} className="hover:text-[#24452B]">
                Flower Menu
              </button>
              <button type="button" onClick={onOpenBuilder} className="hover:text-[#24452B]">
                Build a Bouquet
              </button>
              <button type="button" onClick={onOpenTracker} className="hover:text-[#24452B]">
                Track Order
              </button>
              <button type="button" onClick={() => onOpenInfo('about')} className="hover:text-[#24452B]">
                About
              </button>
              <button type="button" onClick={() => onOpenInfo('contact')} className="hover:text-[#24452B]">
                Contact
              </button>
              <button type="button" onClick={() => onOpenInfo('policies')} className="hover:text-[#24452B]">
                Policies
              </button>
              <button type="button" onClick={onOpenAdmin} className="text-[#7568a2] hover:text-[#24452B]">
                Admin Preview
              </button>
            </div>

            <button
              type="button"
              onClick={onScrollToWebGLTop}
              className="inline-flex items-center gap-1.5 font-medium text-[#24452B] transition-colors hover:text-[#7568a2]"
            >
              <ArrowUp className="h-3.5 w-3.5" />
              <span>Back to Top</span>
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#252A24]/55">
            <span>© 2026 SUNFLORA · {activeCity.name}, {activeCity.state}, India</span>
            <span>Demo Mode — Live UPI / Card / Razorpay payments activate at production launch</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
