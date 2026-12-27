import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { sunfloraApi } from '../../lib/api';
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock,
  Flower2,
  Gift,
  Headphones,
  Heart,
  Lock,
  PackageCheck,
  PenTool,
  ShieldCheck,
  Sparkles,
  Star,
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
  PERSONALISED_ITEMS,
  SAMPLE_REVIEWS,
  WHY_CHOOSE_ITEMS,
  type BlogArticle,
  type CityConfig,
  type MenuSectionId,
  type PinZoneInfo,
  type StoreProduct,
} from '../../data/storeData';

const DELIVERY_PREP_IMAGE = '/src/assets/images/sunflora_delivery_prep_1798115304839.jpg';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface EditorialLowerSectionsProps {
  activeCity: CityConfig;
  cities: CityConfig[];
  selectedPinZone: PinZoneInfo | null;
  orderCount: number;
  onSelectCity: (cityId: string) => void;
  onSelectPinZone: (zone: PinZoneInfo | null) => void;
  onOpenMenu: (opts?: { section?: MenuSectionId | 'all'; query?: string; occasion?: string | null }) => void;
  onOpenBuilder: () => void;
  onOpenGiftFinder: () => void;
  onOpenTracker: () => void;
  onOpenAdmin: () => void;
  onOpenInfo: (tab: 'about' | 'contact' | 'policies') => void;
  onOpenArticle: (article: BlogArticle) => void;
  onOpenShowcase: () => void;
  onOpenBag: () => void;
  onOpenAuth?: () => void;
  onOpenCustomEvent?: () => void;
  sectionsConfig?: Array<{ key: string; visible: boolean }>;
}

export function EditorialLowerSections({
  activeCity,
  cities,
  selectedPinZone,
  orderCount,
  onSelectCity,
  onSelectPinZone,
  onOpenMenu,
  onOpenBuilder,
  onOpenGiftFinder,
  onOpenTracker,
  onOpenAdmin,
  onOpenInfo,
  onOpenArticle,
  onOpenShowcase,
  onOpenBag,
  onOpenAuth,
  onOpenCustomEvent,
  sectionsConfig,
}: EditorialLowerSectionsProps) {
  const isSectionVisible = (key: string): boolean => {
    if (!sectionsConfig || sectionsConfig.length === 0) return true;
    const found = sectionsConfig.find((s) => s.key === key);
    return found ? found.visible : true;
  };
  const deliveryRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: deliveryRef,
    offset: ['start end', 'end start'],
  });
  const deliveryParallaxY = useTransform(scrollYProgress, [0, 1], [-18, 18]);

  const [pinInput, setPinInput] = useState(selectedPinZone?.pincode ?? activeCity.defaultPincode);
  const [pinStatus, setPinStatus] = useState<{
    tone: 'ok' | 'next' | 'miss';
    message: string;
    detail?: string;
  } | null>(null);

  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [newsletterError, setNewsletterError] = useState('');
  const [newsletterJoined, setNewsletterJoined] = useState(false);
  const [newsletterMsg, setNewsletterMsg] = useState('');
  const [showAllArticles, setShowAllArticles] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Live persisted guest reviews & FAQs from backend
  const [reviews, setReviews] = useState<
    Array<{
      id: string;
      name: string;
      area: string;
      product: string;
      rating: number;
      text: string;
      date: string;
      verified?: boolean;
      adminReply?: string | null;
    }>
  >(() => SAMPLE_REVIEWS.map((r) => ({ ...r, verified: false, adminReply: null })));
  const [faqs, setFaqs] = useState<Array<{ q: string; a: string }>>(() => FAQS_LIST);
  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [revName, setRevName] = useState('');
  const [revArea, setRevArea] = useState(activeCity.name);
  const [revProduct, setRevProduct] = useState('Heirloom Ruby Rose Bunch');
  const [revRating, setRevRating] = useState(5);
  const [revText, setRevText] = useState('');
  const [revBusy, setRevBusy] = useState(false);
  const [revError, setRevError] = useState('');

  useEffect(() => {
    let cancelled = false;
    void sunfloraApi.getReviews().then((res) => {
      if (!cancelled && res.ok && res.data?.reviews && res.data.reviews.length > 0) {
        setReviews(res.data.reviews);
      }
    });
    void sunfloraApi.getFaqs().then((res) => {
      if (!cancelled && res.ok && res.data?.faqs && res.data.faqs.length > 0) {
        setFaqs(res.data.faqs);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRevError('');
    setRevBusy(true);
    const res = await sunfloraApi.submitReview({
      name: revName.trim(),
      area: revArea.trim(),
      product: revProduct.trim(),
      rating: revRating,
      text: revText.trim(),
    });
    setRevBusy(false);
    if (!res.ok || !res.data?.review) {
      setRevError(res.error ?? 'Could not save review right now.');
      return;
    }
    const saved = res.data.review;
    setReviews((prev) => [
      {
        id: saved.id,
        name: saved.name,
        area: saved.area,
        product: saved.product,
        rating: saved.rating,
        text: saved.text,
        date: 'Just now',
        verified: false,
      },
      ...prev,
    ]);
    setRevName('');
    setRevText('');
    setReviewFormOpen(false);
  };

  const WHY_ICONS = [Flower2, PackageCheck, ShieldCheck, Clock, PenTool, Headphones];

  const handleCheckPin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pinInput.trim().replace(/\D/g, '');
    if (cleaned.length !== 6) {
      setPinStatus({
        tone: 'miss',
        message: 'Enter a valid 6-digit Indian PIN code.',
        detail: `Try preview zones in ${activeCity.name}: ${activeCity.deliveryZones.map((z) => z.pincode).join(', ')}.`,
      });
      return;
    }

    // Check live backend API first, fall back cleanly to local city registry
    const apiRes = await sunfloraApi.checkPincode(cleaned);
    const localMatch = lookupPinAcrossCities(cleaned, cities);
    const match =
      apiRes.ok && apiRes.data?.serviceable && apiRes.data.zone
        ? {
            city: cities.find((c) => c.id === apiRes.data?.city?.id) ?? localMatch?.city ?? activeCity,
            zone: {
              ...(localMatch?.zone ?? activeCity.deliveryZones[0]),
              ...apiRes.data.zone,
            },
          }
        : localMatch;

    if (!match) {
      setPinStatus({
        tone: 'miss',
        message: `Delivery is not active for ${cleaned} yet.`,
        detail: `Currently available in ${activeCity.name} zones: ${activeCity.deliveryZones.map((z) => z.pincode).join(', ')}.`,
      });
      return;
    }

    if (match.city.id !== activeCity.id) {
      onSelectCity(match.city.id);
    }
    onSelectPinZone(match.zone);

    if (match.zone.sameDay) {
      setPinStatus({
        tone: 'ok',
        message: `Same-day available — ${match.zone.area}`,
        detail: `ETA ${match.zone.eta} · Cutoff ${match.zone.cutoff} · Fee ₹${match.zone.deliveryFee} (free above ₹${match.zone.freeAbove}).`,
      });
    } else {
      setPinStatus({
        tone: 'next',
        message: `Scheduled next-day slot — ${match.zone.area}`,
        detail: `${match.zone.eta} · Fee ₹${match.zone.deliveryFee} (free above ₹${match.zone.freeAbove}).`,
      });
    }
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewsletterError('');
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setNewsletterError('Please enter a valid email address.');
      return;
    }
    if (!consent) {
      setNewsletterError('Please tick the box to receive seasonal studio updates.');
      return;
    }
    const res = await sunfloraApi.subscribeNewsletter(trimmed);
    if (!res.ok && res.status === 400) {
      setNewsletterError(res.error ?? 'Could not subscribe right now.');
      return;
    }
    setNewsletterMsg(
      res.data?.message || 'Welcome to Studio Dispatches — you are subscribed!'
    );
    setNewsletterJoined(true);
    setEmail('');
  };

  return (
    <>
      {/* 09 · Local Delivery — Silk Blush Band */}
      {isSectionVisible('delivery') && (
      <section
        ref={deliveryRef}
        id="delivery-mathura"
        className="editorial-wash-champagne border-b border-[#C89D7C]/26 py-20 sm:py-24"
      >
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-12 px-4 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-10">
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-[#C89D7C]/42 bg-gradient-to-b from-white to-[#F2E7E2] p-3 shadow-[0_32px_62px_-28px_rgba(42,16,25,0.38)] sm:p-4">
              <div className="overflow-hidden rounded-2xl">
                <motion.img
                  style={{ y: deliveryParallaxY }}
                  src={DELIVERY_PREP_IMAGE}
                  alt="Hand-tied bouquet prepared beside an ivory gift box and cotton note card for Mathura delivery"
                  referrerPolicy="no-referrer"
                  className="aspect-[4/3] w-full scale-[1.06] object-cover"
                />
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-[11.5px] text-[#6B4350]">
                <span>Upright hydration wraps &amp; handwritten cotton note card</span>
                <span className="font-semibold text-[#6E1734]">Free above ₹999</span>
              </div>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
            className="rounded-3xl border border-[#C89D7C]/38 bg-white/96 p-7 shadow-[0_26px_54px_-30px_rgba(42,16,25,0.32)] sm:p-10 lg:col-span-6"
          >
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#C89D7C]" />
              <p className="text-[10.5px] font-semibold tracking-[0.24em] text-[#9E6B4F] uppercase">
                09 · Local Delivery · {activeCity.name}
              </p>
            </div>
            <h2 className="font-editorial mt-3 text-[34px] leading-[1.06] tracking-[-0.02em] text-[#2A1019] sm:text-[46px]">
              Delivered right on{' '}
              <span className="italic text-[#8C1D40]">time.</span>
            </h2>
            <p className="mt-4 max-w-xl text-[14.5px] leading-[1.7] text-[#6B4350]">
              Every bouquet is prepared close to dispatch by our studio and local {activeCity.name} partner florists. Enter your PIN code to check live slot eligibility, cutoffs, and delivery fees.
            </p>

            {/* PIN Code Checker */}
            <form onSubmit={handleCheckPin} className="mt-7 max-w-lg">
              <label
                htmlFor="mathura-pin-checker"
                className="block text-[11px] font-semibold tracking-[0.14em] text-[#450D20] uppercase"
              >
                Check {activeCity.name} PIN Availability
              </label>
              <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row">
                <input
                  id="mathura-pin-checker"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter 6-digit PIN (e.g. 281001)"
                  className="h-12 flex-1 rounded-full border border-[#C89D7C]/48 bg-[#FBF6F3] px-5 text-[14px] tabular-nums text-[#2A1019] placeholder:text-[#6B4350]/65 focus:border-[#6E1734] focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-[#2D0613] to-[#6E1734] px-7 text-[11px] font-semibold tracking-[0.14em] text-white uppercase shadow-md transition-all hover:brightness-110"
                >
                  <span>Check Slot</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>

            {pinStatus ? (
              <div
                className={`mt-4 max-w-lg rounded-2xl border px-4 py-3 text-[13px] ${
                  pinStatus.tone === 'ok'
                    ? 'border-[#2E6A4E]/28 bg-[#F2F8F5] text-[#22543D]'
                    : pinStatus.tone === 'next'
                      ? 'border-[#C89D7C]/45 bg-[#FBF6F3] text-[#450D20]'
                      : 'border-[#8C1D40]/35 bg-[#FCE4EA] text-[#4E0F24]'
                }`}
              >
                <p className="font-semibold">{pinStatus.message}</p>
                {pinStatus.detail && (
                  <p className="mt-0.5 text-[12px] opacity-85">{pinStatus.detail}</p>
                )}
              </div>
            ) : selectedPinZone ? (
              <div className="mt-4 max-w-lg rounded-2xl border border-[#C89D7C]/35 bg-[#FBF6F3] px-4 py-3 text-[13px] text-[#2A1019]">
                <p className="font-semibold text-[#6E1734]">
                  Active zone: {selectedPinZone.area} · {selectedPinZone.pincode}
                </p>
                <p className="mt-0.5 text-[12px] text-[#6B4350]">
                  {selectedPinZone.sameDay ? 'Same-day eligible (cutoff ' + selectedPinZone.cutoff + ')' : 'Scheduled next-day slot'} · Delivery fee ₹{selectedPinZone.deliveryFee} (free above ₹{selectedPinZone.freeAbove})
                </p>
              </div>
            ) : null}

            {/* Minimal Zone Chips */}
            <div className="mt-6 flex flex-wrap gap-2 border-t border-[#E9DFD7] pt-5">
              {activeCity.deliveryZones.map((zone) => {
                const active = selectedPinZone?.pincode === zone.pincode;
                return (
                  <button
                    key={zone.pincode}
                    type="button"
                    onClick={() => {
                      setPinInput(zone.pincode);
                      onSelectPinZone(zone);
                      setPinStatus({
                        tone: zone.sameDay ? 'ok' : 'next',
                        message: `${zone.sameDay ? 'Same-day preview' : 'Next-day slot'} — ${zone.area}`,
                        detail: `${zone.eta} · Cutoff ${zone.cutoff} · Fee ₹${zone.deliveryFee}.`,
                      });
                    }}
                    className={`rounded-full px-3.5 py-1.5 text-[11.5px] tabular-nums transition-colors ${
                      active
                        ? 'bg-[#450D20] font-semibold text-white'
                        : 'border border-[#E2D6CE] bg-white text-[#4A2230] hover:border-[#450D20]'
                    }`}
                  >
                    {zone.pincode} · {zone.area.split('/')[0].trim()}
                  </button>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>
      )}

      {/* 10 · How It Works — Elevated Editorial Steps */}
      <section className="editorial-wash-ivory border-b border-[#C89D7C]/24 py-20 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-4 border-b border-[#C89D7C]/26 pb-7 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-[#C89D7C]" />
                <p className="text-[10.5px] font-semibold tracking-[0.24em] text-[#9E6B4F] uppercase">
                  10 · How It Works
                </p>
              </div>
              <h2 className="font-editorial mt-3 text-[34px] leading-[1.06] tracking-[-0.02em] text-[#2A1019] sm:text-[46px]">
                Thoughtful gifting,{' '}
                <span className="italic text-[#8C1D40]">simplified.</span>
              </h2>
            </div>
            <button
              type="button"
              onClick={onOpenTracker}
              className="editorial-link whitespace-nowrap text-[11.5px] font-semibold tracking-[0.14em] text-[#450D20] uppercase hover:text-[#8C1D40]"
            >
              <span>Track Order{orderCount > 0 ? ` (${orderCount})` : ''}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="relative mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[12%] right-[12%] top-11 hidden h-px bg-gradient-to-r from-transparent via-[#C89D7C]/65 to-transparent lg:block"
            />
            {[
              { num: '01', title: 'Discover', desc: `Explore fresh hand-tied flowers, hampers, plants and seasonal pairings for ${activeCity.name}.` },
              { num: '02', title: 'Personalise', desc: 'Choose your bouquet wrap, satin ribbon, or add a handwritten cotton card note.' },
              { num: '03', title: 'We Prepare', desc: 'Morning stems are conditioned, arranged by hand and packed upright with hydration care.' },
              { num: '04', title: 'Delivered', desc: `Dispatched inside your chosen ${activeCity.name} window with real-time order status.` },
            ].map((step, idx) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: idx * 0.08, ease: EDITORIAL_EASE }}
                className="editorial-card-white relative p-6"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#2D0613] to-[#6E1734] tabular-nums text-[12px] font-semibold text-[#F6D68B] ring-4 ring-[#FBF6F3] shadow-sm">
                  {step.num}
                </span>
                <h3 className="font-editorial mt-5 text-[24px] text-[#2A1019]">{step.title}</h3>
                <p className="mt-2 text-[13.5px] leading-[1.68] text-[#6B4350]">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 11 · Why Sunflora — Silk Blush Band */}
      <section className="editorial-wash-champagne border-b border-[#C89D7C]/26 py-20 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-[#C89D7C]" />
                <p className="text-[10.5px] font-semibold tracking-[0.24em] text-[#9E6B4F] uppercase">
                  11 · Why Sunflora
                </p>
              </div>
              <h2 className="font-editorial mt-3 text-[34px] leading-[1.06] tracking-[-0.02em] text-[#2A1019] sm:text-[46px]">
                The thought is what{' '}
                <span className="italic text-[#8C1D40]">matters.</span>
              </h2>
              <p className="mt-4 text-[14.5px] leading-[1.72] text-[#6B4350]">
                We focus on honest stem freshness, natural materials, and transparent local delivery rather than loud discounts or plastic packaging.
              </p>
              <button
                type="button"
                onClick={() => onOpenInfo('about')}
                className="editorial-link mt-7 whitespace-nowrap text-[11.5px] font-semibold tracking-[0.14em] text-[#450D20] uppercase hover:text-[#8C1D40]"
              >
                <span>Read Our Standards</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-8">
              {WHY_CHOOSE_ITEMS.map((item, idx) => {
                const Icon = WHY_ICONS[idx] ?? Sparkles;
                return (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.5, delay: idx * 0.05, ease: EDITORIAL_EASE }}
                    className="editorial-card-white p-6"
                  >
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#C89D7C]/40 bg-[#FBF6F3] text-[#6E1734]">
                      <Icon className="h-4 w-4" strokeWidth={1.7} />
                    </span>
                    <h3 className="font-editorial mt-4 text-[21px] text-[#2A1019]">{item.title}</h3>
                    <p className="mt-1.5 text-[13.5px] leading-[1.65] text-[#6B4350]">{item.desc}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 12 · The Journal — All 6 Guides Toggle */}
      {isSectionVisible('journal') && (
      <section className="editorial-wash-ivory border-b border-[#C89D7C]/24 py-20 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-4 border-b border-[#C89D7C]/26 pb-7 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-[#C89D7C]" />
                <p className="text-[10.5px] font-semibold tracking-[0.24em] text-[#9E6B4F] uppercase">
                  12 · The Journal
                </p>
              </div>
              <h2 className="font-editorial mt-3 text-[34px] leading-[1.06] tracking-[-0.02em] text-[#2A1019] sm:text-[46px]">
                Notes from the{' '}
                <span className="italic text-[#8C1D40]">studio.</span>
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowAllArticles((v) => !v)}
              className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full border border-[#C89D7C]/50 bg-white px-5 text-[11px] font-semibold tracking-[0.12em] text-[#450D20] uppercase transition-colors hover:border-[#450D20] hover:bg-[#450D20] hover:text-white"
            >
              <span>
                {showAllArticles ? 'Show Featured 3' : `Read All ${BLOG_ARTICLES.length} Guides`}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {(showAllArticles ? BLOG_ARTICLES : BLOG_ARTICLES.slice(0, 3)).map((article, idx) => (
              <motion.article
                key={article.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.16 }}
                transition={{ duration: 0.55, delay: Math.min(idx * 0.06, 0.24), ease: EDITORIAL_EASE }}
                className="editorial-card-white group flex cursor-pointer flex-col overflow-hidden"
                onClick={() => onOpenArticle(article)}
              >
                <div className="aspect-[4/3] w-full overflow-hidden border-b border-[#C89D7C]/20 bg-[#F6E9ED]/60">
                  <img
                    src={article.image}
                    alt={article.title}
                    referrerPolicy="no-referrer"
                    className={`h-full w-full transition-transform duration-700 group-hover:scale-[1.05] ${
                      article.id === 'rose-colour-guide'
                        ? 'bg-[#FBF6F3] object-contain p-4 mix-blend-multiply'
                        : 'object-cover'
                    }`}
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <p className="text-[10.5px] font-semibold tracking-[0.14em] text-[#9E6B4F] uppercase">
                    {article.category} · {article.readTime}
                  </p>
                  <h3 className="font-editorial mt-2 text-[22px] leading-[1.24] text-[#2A1019] transition-colors group-hover:text-[#8C1D40]">
                    {article.title}
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-[1.6] text-[#6B4350]">
                    {article.excerpt}
                  </p>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-[11px] font-semibold tracking-[0.14em] text-[#6E1734] uppercase">
                    <span>Read Note</span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* 13 · Guest Notes — Live Reviews + Write a Note */}
      {isSectionVisible('reviews') && (
      <section className="editorial-wash-champagne border-b border-[#C89D7C]/26 py-20 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-[#C89D7C]" />
                <p className="text-[10.5px] font-semibold tracking-[0.24em] text-[#9E6B4F] uppercase">
                  13 · Guest Notes
                </p>
              </div>
              <h2 className="font-editorial mt-3 text-[34px] leading-[1.06] tracking-[-0.02em] text-[#2A1019] sm:text-[44px]">
                Kind words, shared{' '}
                <span className="italic text-[#8C1D40]">moments.</span>
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setReviewFormOpen((v) => !v)}
              className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full border border-[#C89D7C]/55 bg-white px-5 text-[11px] font-semibold tracking-[0.12em] text-[#450D20] uppercase shadow-xs transition-colors hover:border-[#450D20] hover:bg-[#450D20] hover:text-white"
            >
              <span>{reviewFormOpen ? 'Close Form' : 'Share a Note'}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <AnimatePresence initial={false}>
            {reviewFormOpen && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                onSubmit={(e) => void handleReviewSubmit(e)}
                className="mt-6 overflow-hidden rounded-3xl border border-[#C89D7C]/40 bg-white p-6 shadow-sm"
              >
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                  <input
                    type="text"
                    required
                    value={revName}
                    onChange={(e) => setRevName(e.target.value)}
                    placeholder="Your name *"
                    className="h-10 rounded-xl border border-[#E2D6CE] bg-[#FBF6F3] px-3.5 text-xs focus:border-[#450D20] focus:bg-white focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    value={revArea}
                    onChange={(e) => setRevArea(e.target.value)}
                    placeholder="Area / City *"
                    className="h-10 rounded-xl border border-[#E2D6CE] bg-[#FBF6F3] px-3.5 text-xs focus:border-[#450D20] focus:bg-white focus:outline-none"
                  />
                  <input
                    type="text"
                    value={revProduct}
                    onChange={(e) => setRevProduct(e.target.value)}
                    placeholder="Bouquet or gift received"
                    className="h-10 rounded-xl border border-[#E2D6CE] bg-[#FBF6F3] px-3.5 text-xs focus:border-[#450D20] focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-medium text-[#6B4350]">Rating:</span>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRevRating(star)}
                      aria-label={`Rate ${star} stars`}
                      className="p-0.5"
                    >
                      <Star
                        className={`h-4 w-4 ${
                          star <= revRating ? 'fill-[#D69E2E] text-[#D69E2E]' : 'text-[#D7C8BE]'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <textarea
                  rows={2}
                  required
                  value={revText}
                  onChange={(e) => setRevText(e.target.value)}
                  placeholder="Share how your flowers arrived..."
                  className="mt-3 w-full rounded-xl border border-[#E2D6CE] bg-[#FBF6F3] p-3 text-xs focus:border-[#450D20] focus:bg-white focus:outline-none"
                />
                {revError && <p className="mt-2 text-xs font-medium text-[#8C1D40]">{revError}</p>}
                <button
                  type="submit"
                  disabled={revBusy}
                  className="mt-3 inline-flex h-10 items-center gap-2 rounded-full bg-[#450D20] px-6 text-[11px] font-semibold uppercase tracking-[0.12em] text-white hover:bg-[#6E1734] disabled:opacity-60"
                >
                  <span>{revBusy ? 'Publishing…' : 'Publish Review'}</span>
                </button>
              </motion.form>
            )}
          </AnimatePresence>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {reviews.slice(0, 6).map((rev, idx) => (
              <motion.figure
                key={rev.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: Math.min(idx * 0.06, 0.25), ease: EDITORIAL_EASE }}
                className="editorial-card-white flex flex-col justify-between p-7 transition-transform duration-300 hover:-translate-y-1"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-0.5 text-[#D69E2E]" aria-label={`${rev.rating} out of 5 stars`}>
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                    <span className="text-[10px] font-medium text-[#9E6B4F]">
                      {rev.product}
                    </span>
                  </div>
                  <blockquote className="font-editorial text-[20px] leading-[1.48] italic text-[#2A1019]">
                    “{rev.text}”
                  </blockquote>
                  {rev.adminReply && rev.adminReply.trim().length > 0 && (
                    <div className="mt-4 rounded-xl border border-[#C89D7C]/30 bg-[#FBF6F3] px-3.5 py-2.5">
                      <p className="text-[9.5px] font-semibold tracking-[0.16em] text-[#8C1D40] uppercase">
                        SUNFLORA Studio Reply
                      </p>
                      <p className="mt-1 text-[12px] leading-[1.55] text-[#450D20]/90">
                        {rev.adminReply}
                      </p>
                    </div>
                  )}
                </div>
                <figcaption className="mt-6 border-t border-[#C89D7C]/24 pt-4 text-[12px] text-[#6B4350]">
                  <span className="font-semibold text-[#450D20]">{rev.name}</span> · {rev.area}
                  <div className="mt-0.5 text-[10.5px] text-[#9E6B4F]">{rev.date}</div>
                </figcaption>
              </motion.figure>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* 14 · Frequently Asked Questions Accordion */}
      {isSectionVisible('faqs') && (
      <section className="editorial-wash-ivory border-b border-[#C89D7C]/24 py-20 sm:py-24">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 px-4 sm:px-8 lg:grid-cols-12 lg:px-10">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#C89D7C]" />
              <p className="text-[10.5px] font-semibold tracking-[0.24em] text-[#9E6B4F] uppercase">
                14 · Common Questions
              </p>
            </div>
            <h2 className="font-editorial mt-3 text-[34px] leading-[1.06] tracking-[-0.02em] text-[#2A1019] sm:text-[44px]">
              Before you{' '}
              <span className="italic text-[#8C1D40]">order.</span>
            </h2>
            <p className="mt-4 text-[14px] leading-[1.7] text-[#6B4350]">
              Everything about ordering, payments (UPI, Card &amp; COD), same-day Mathura slots, custom bouquets, and seasonal freshness.
            </p>
            <button
              type="button"
              onClick={() => onOpenInfo('contact')}
              className="mt-6 inline-flex h-10 items-center gap-2 rounded-full border border-[#C89D7C]/50 bg-white px-5 text-[11px] font-semibold tracking-[0.12em] text-[#450D20] uppercase transition-colors hover:border-[#450D20] hover:bg-[#450D20] hover:text-white"
            >
              <span>Contact Studio</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="divide-y divide-[#E9DFD7] border-y border-[#E9DFD7] lg:col-span-8">
            {faqs.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={faq.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left"
                  >
                    <span className="font-editorial text-[21px] leading-snug text-[#2A1019]">
                      {faq.q}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#9E6B4F] transition-transform duration-300 ${
                        isOpen ? 'rotate-180 text-[#6E1734]' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                        className="overflow-hidden"
                      >
                        <p className="pb-5 pr-8 text-[14.5px] leading-[1.72] text-[#6B4350]">
                          {faq.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      )}

      {/* Newsletter — Velvet Wine-Noir Accent Band */}
      <section className="editorial-rose-accent relative overflow-hidden border-b border-[#E9CEB7]/20 py-20 text-white sm:py-24">
        <div className="pointer-events-none absolute -left-20 top-0 h-72 w-72 rounded-full bg-[#C89D7C]/14 blur-3xl" />
        <div className="relative mx-auto max-w-2xl px-4 text-center sm:px-8">
          <p className="text-[10.5px] font-semibold tracking-[0.26em] text-[#E9CEB7] uppercase">
            Studio Dispatches
          </p>
          <h2 className="font-editorial mt-3 text-[36px] leading-[1.08] tracking-[-0.02em] text-white sm:text-[48px]">
            A little beauty in your{' '}
            <span className="italic text-[#F6D68B]">inbox.</span>
          </h2>
          <p className="mt-4 text-[15px] leading-[1.68] text-[#FBF6F3]/85">
            Seasonal flower arrivals, festive gifting previews, and quiet care notes from our {activeCity.name} studio. No spam, ever.
          </p>

          {newsletterJoined ? (
            <div className="mt-8 inline-flex items-center gap-2.5 rounded-full border border-[#E9CEB7]/40 bg-white px-7 py-3.5 text-[13.5px] font-semibold text-[#450D20]">
              <Check className="h-4 w-4 text-[#2E6A4E]" />
              <span>{newsletterMsg || 'You’re subscribed to SUNFLORA Studio Dispatches.'}</span>
            </div>
          ) : (
            <form onSubmit={handleNewsletterSubmit} className="mt-8 text-left">
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  aria-label="Email address for SUNFLORA newsletter"
                  className="h-12 flex-1 rounded-full border border-white/40 bg-white px-5 text-[14px] text-[#2A1019] placeholder:text-[#6B4350]/70 focus:border-[#F6D68B] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#FBF6F3] px-7 text-[11.5px] font-semibold tracking-[0.14em] text-[#3A0A1A] uppercase shadow-lg transition-all hover:bg-[#F7E5B8]"
                >
                  <span>Join the List</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <label className="mt-4 flex cursor-pointer items-start justify-center gap-2.5 text-[12px] text-[#E9CEB7]">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 h-3.5 w-3.5 accent-[#F6D68B]"
                />
                <span>I agree to receive occasional seasonal flower notes and gifting updates from SUNFLORA.</span>
              </label>
              {newsletterError && (
                <p className="mt-2.5 text-center text-[12.5px] font-medium text-[#FFD9E3]">
                  {newsletterError}
                </p>
              )}
            </form>
          )}
        </div>
      </section>

      {/* Deep Velvet Wine-Noir Footer */}
      <footer className="bg-[#23050F] text-white">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 sm:py-20 lg:px-10">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Brand Column */}
            <div className="lg:col-span-4">
              <div className="inline-flex items-center rounded-xl bg-white px-4 py-2.5 shadow-sm">
                <img
                  src={APPROVED_LOGO_SRC}
                  alt="SUNFLORA — Flowers, Gifts & Happiness"
                  className="h-9 w-auto object-contain mix-blend-multiply"
                />
              </div>
              <p className="font-editorial mt-5 max-w-xs text-[23px] leading-[1.35] italic text-[#F6D68B]">
                Every Bloom Has a Story. Every Gift Has a Feeling.
              </p>
              <p className="mt-4 max-w-sm text-[13.5px] leading-[1.68] text-[#FBF6F3]/78">
                Hand-tied flowers, thoughtful hampers, indoor plants and bespoke bouquets launching in {activeCity.name}, {activeCity.state}, India.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3 text-[12px] text-[#E9CEB7]">
                <span>{activeCity.supportEmail}</span>
                <span className="opacity-45">·</span>
                <span>{activeCity.supportHours}</span>
              </div>
              <p className="mt-2 text-[11.5px] text-[#FBF6F3]/55">
                Launch Hub: Krishna Nagar, {activeCity.name} · {activeCity.defaultPincode}
              </p>
            </div>

            {/* Shop Column */}
            <div className="lg:col-span-2">
              <p className="text-[10.5px] font-semibold tracking-[0.22em] text-[#E9CEB7] uppercase">
                Shop
              </p>
              <ul className="mt-5 space-y-3 text-[13.5px] text-white/82">
                <li>
                  <button type="button" onClick={() => onOpenMenu({ section: 'all' })} className="hover:text-[#F6D68B]">
                    All Flowers
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onOpenMenu({ section: 'single-stems' })} className="hover:text-[#F6D68B]">
                    Single Stems
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onOpenMenu({ section: 'roses-romance' })} className="hover:text-[#F6D68B]">
                    Roses &amp; Peonies
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onOpenMenu({ section: 'sunflowers-brights' })} className="hover:text-[#F6D68B]">
                    Sunflowers
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onOpenMenu({ section: 'gifts-hampers' })} className="hover:text-[#F6D68B]">
                    Gift Hampers
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onOpenMenu({ section: 'combos' })} className="hover:text-[#F6D68B]">
                    Flower + Gift Combos
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onOpenMenu({ section: 'plants-vases' })} className="hover:text-[#F6D68B]">
                    Plants &amp; Vases
                  </button>
                </li>
              </ul>
            </div>

            {/* Explore Column */}
            <div className="lg:col-span-3">
              <p className="text-[10.5px] font-semibold tracking-[0.22em] text-[#E9CEB7] uppercase">
                Explore
              </p>
              <ul className="mt-5 space-y-3 text-[13.5px] text-white/82">
                <li>
                  <button type="button" onClick={onOpenBuilder} className="hover:text-[#F6D68B]">
                    Make Your Own Bunch
                  </button>
                </li>
                {onOpenCustomEvent && (
                  <li>
                    <button type="button" onClick={onOpenCustomEvent} className="hover:text-[#F6D68B]">
                      Weddings &amp; Custom Events
                    </button>
                  </li>
                )}
                <li>
                  <button type="button" onClick={onOpenGiftFinder} className="hover:text-[#F6D68B]">
                    Gift Finder Studio
                  </button>
                </li>
                <li>
                  <button type="button" onClick={onOpenShowcase} className="hover:text-[#F6D68B]">
                    6-Bloom Animation ↑
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onOpenInfo('about')} className="hover:text-[#F6D68B]">
                    Our Story &amp; Studio
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onOpenArticle(BLOG_ARTICLES[0])} className="hover:text-[#F6D68B]">
                    Flower Care Journal
                  </button>
                </li>
              </ul>
            </div>

            {/* Help Column */}
            <div className="lg:col-span-3">
              <p className="text-[10.5px] font-semibold tracking-[0.22em] text-[#E9CEB7] uppercase">
                Help &amp; Studio
              </p>
              <ul className="mt-5 space-y-3 text-[13.5px] text-white/82">
                <li>
                  <button type="button" onClick={onOpenTracker} className="hover:text-[#F6D68B]">
                    Track Order
                  </button>
                </li>
                <li>
                  <button type="button" onClick={onOpenBag} className="hover:text-[#F6D68B]">
                    Shopping Bag
                  </button>
                </li>
                {onOpenAuth && (
                  <li>
                    <button type="button" onClick={onOpenAuth} className="hover:text-[#F6D68B]">
                      Sign In / My Account
                    </button>
                  </li>
                )}
                <li>
                  <button type="button" onClick={() => onOpenInfo('contact')} className="hover:text-[#F6D68B]">
                    Contact &amp; Support
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onOpenInfo('policies')} className="hover:text-[#F6D68B]">
                    Delivery, Cancellation &amp; Policies
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/14 pt-8 text-[12px] text-[#E9CEB7]/75 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-3">
              <p>© 2026 SUNFLORA · {activeCity.name}, {activeCity.state}, India</p>
              <span className="hidden opacity-35 sm:inline">·</span>
              <p className="font-medium text-[#F6D68B]">
                Created by Krishna Kumar
              </p>
              <span className="hidden opacity-35 sm:inline">·</span>
              <span className="rounded-full border border-white/18 px-2.5 py-0.5 text-[10.5px]">
                UPI · Card · Netbanking · Cash on Delivery
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onOpenShowcase}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E9CEB7]/30 px-4 py-1.5 text-[11px] font-semibold tracking-[0.12em] text-[#E9CEB7] uppercase transition-colors hover:border-[#F6D68B] hover:bg-white/10 hover:text-white"
              >
                <span>Back to Top</span>
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onOpenAdmin}
                aria-label="Private Admin Login"
                title="Private Admin Login"
                className="group flex h-8 w-8 items-center justify-center rounded-full border border-[#E9CEB7]/28 bg-white/5 text-[#E9CEB7]/75 transition-all hover:scale-105 hover:border-[#F6D68B] hover:bg-[#450D20] hover:text-[#F6D68B]"
              >
                <Lock className="h-3.5 w-3.5 transition-transform group-hover:scale-110" strokeWidth={1.9} />
              </button>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}

export { getSellerById, resolveDeliveryLabel, HOW_IT_WORKS_STEPS, PERSONALISED_ITEMS, Gift, Heart, Sparkles };
export type { StoreProduct };
